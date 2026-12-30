// Copie les photos de l'ancien projet Supabase (Lovable) vers le nouveau.
//
// Les photos sont référencées sur Neon par des liens signés de l'ancien
// projet. Ces liens suffisent pour télécharger chaque fichier : aucun accès à
// l'ancien projet n'est nécessaire. Chaque photo est déposée dans le nouveau
// bucket sous `<propriétaire>/<ancien chemin>` (la règle d'accès exige le
// dossier du propriétaire), puis le lien est remplacé sur Neon.
//
// Usage :
//   node scripts/migrate-photos.mjs            → simulation, rien n'est écrit
//   node scripts/migrate-photos.mjs --apply    → copie et réécrit les liens
//
// Variables : DATABASE_URL (Neon), SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY
// (NOUVEAU projet). Ré-exécutable : une photo déjà copiée est réutilisée.

import postgres from "postgres";

const APPLY = process.argv.includes("--apply");
const OLD_HOST = "gcuftnmkmovsroksojnv.supabase.co";
const NEW_URL = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = "wedding-photos";
const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquant");
if (!NEW_URL || !SERVICE) throw new Error("SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY (nouveau projet) requis");
if (NEW_URL.includes(OLD_HOST)) throw new Error("SUPABASE_URL désigne encore l'ancien projet");

const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 2 });
const OLD_RE = new RegExp(`https://${OLD_HOST.replace(/\./g, "\\.")}/storage/v1/object/sign/${BUCKET}/([^?"\\s]+)\\?token=[^"\\s&]+`, "g");

/** Colonnes qui portent des liens de photos, et comment trouver le propriétaire. */
const TARGETS = [
  ...["hero_image_url", "splash_bg_image_url", "share_image_url", "gallery_images", "story_images",
    "theme_block_images", "dress_code_images", "opening_page_config", "settings", "story_style"]
    .map((col) => ({ table: "events", col, owner: sql`owner_id` })),
  { table: "story_steps", col: "photo_url", owner: sql`(select owner_id from events e where e.id = story_steps.event_id)` },
  // Pages gardées avec leur design de la V1 : leur copie porte aussi des photos.
  { table: "legacy_pages", key: "event_id", col: "snapshot", owner: sql`(select owner_id from events e where e.id = legacy_pages.event_id)` },
];

const headers = { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` };
const done = new Map(); // ancien lien → nouveau lien
let copied = 0, reused = 0, failed = 0;

async function newSignedUrl(path) {
  const res = await fetch(`${NEW_URL}/storage/v1/object/sign/${BUCKET}/${path}`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ expiresIn: TEN_YEARS }),
  });
  if (!res.ok) throw new Error(`signature ${res.status}`);
  const { signedURL } = await res.json();
  return `${NEW_URL}/storage/v1${signedURL}`;
}

async function migrateOne(oldUrl, oldPath, ownerId) {
  if (done.has(oldUrl)) return done.get(oldUrl);
  const path = `${ownerId}/${decodeURIComponent(oldPath)}`;
  if (!APPLY) {
    done.set(oldUrl, `${NEW_URL}/storage/v1/object/sign/${BUCKET}/${path}?token=…`);
    copied++;
    return done.get(oldUrl);
  }
  const src = await fetch(oldUrl);
  if (!src.ok) throw new Error(`téléchargement ${src.status}`);
  const body = new Uint8Array(await src.arrayBuffer());
  const up = await fetch(`${NEW_URL}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: { ...headers, "Content-Type": src.headers.get("content-type") ?? "image/jpeg", "x-upsert": "false" },
    body,
  });
  if (up.ok) copied++;
  else if (up.status === 409 || (await up.text()).includes("already exists")) reused++;
  else throw new Error(`envoi ${up.status}`);
  const url = await newSignedUrl(path);
  done.set(oldUrl, url);
  return url;
}

async function rewrite(text, ownerId) {
  const found = [...new Map([...text.matchAll(OLD_RE)].map((m) => [m[0], m])).values()];
  let out = text;
  await Promise.all(found.map(async (m) => {
    try {
      const url = await migrateOne(m[0], m[1], ownerId);
      out = out.split(m[0]).join(url);
    } catch (e) {
      failed++;
      console.error("  échec", m[1], e.message);
    }
  }));
  return out;
}

for (const { table, col, owner, key = "id" } of TARGETS) {
  const rows = await sql`
    select ${sql(key)} as id, ${owner} as owner_id, ${sql(col)} as v, ${sql(col)}::text as raw, pg_typeof(${sql(col)})::text as kind
    from ${sql(table)} where ${sql(col)}::text like ${"%" + OLD_HOST + "%"}`;
  if (!rows.length) continue;
  console.log(`${table}.${col} : ${rows.length} ligne(s)`);
  for (const r of rows) {
    if (!r.owner_id) { console.error("  sans propriétaire", r.id); failed++; continue; }
    let next;
    if (r.kind === "text[]") next = await Promise.all(r.v.map((x) => (x ? rewrite(x, r.owner_id) : x)));
    else if (r.kind === "jsonb") next = JSON.parse(await rewrite(JSON.stringify(r.v), r.owner_id));
    else next = await rewrite(r.v, r.owner_id);
    if (APPLY) {
      // Rien n'est écrasé si le client a modifié la ligne pendant la copie.
      const value = r.kind === "jsonb" ? sql.json(next) : next;
      const res = await sql`
        update ${sql(table)} set ${sql(col)} = ${value}
        where ${sql(key)} = ${r.id} and ${sql(col)}::text = ${r.raw}`;
      if (res.count !== 1) { failed++; console.error("  modifiée entre-temps, à relancer", table, col, r.id); }
    }
  }
}

console.log(`\n${APPLY ? "Fait" : "Simulation"} : ${copied} copiée(s), ${reused} déjà présente(s), ${failed} échec(s), ${done.size} lien(s) distincts.`);
if (!APPLY) console.log("Rien n'a été écrit. Relancez avec --apply pour copier et réécrire les liens.");
await sql.end();
