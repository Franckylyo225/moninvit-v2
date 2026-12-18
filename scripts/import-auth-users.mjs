// Importe les comptes de l'ancien projet Supabase (Lovable) dans le nouveau,
// avec leur identifiant et l'empreinte de leur mot de passe : chacun se
// reconnecte avec son mot de passe habituel, et ses événements sur Neon
// (rattachés par l'identifiant) restent les siens.
//
// Entrée : l'export CSV (ou JSON) de
//   select id, email, encrypted_password, email_confirmed_at, created_at,
//          raw_user_meta_data from auth.users;
//
// Usage :
//   node scripts/import-auth-users.mjs export.csv            → simulation
//   node scripts/import-auth-users.mjs export.csv --apply    → import
//
// Variable : SUPABASE_DB_URL, la chaîne de connexion Postgres du NOUVEAU projet
// (Supabase → Connect → Session pooler). Ré-exécutable : un compte déjà
// présent (même identifiant ou même e-mail) est laissé tel quel.

import { readFileSync } from "node:fs";
import postgres from "postgres";

const file = process.argv[2];
const APPLY = process.argv.includes("--apply");
if (!file) throw new Error("Indiquez le fichier d'export : node scripts/import-auth-users.mjs export.csv");
if (!process.env.SUPABASE_DB_URL) throw new Error("SUPABASE_DB_URL (nouveau projet) manquant");
if (process.env.SUPABASE_DB_URL.includes("gcuftnmkmovsroksojnv")) throw new Error("SUPABASE_DB_URL désigne l'ancien projet");

/** CSV RFC 4180 : guillemets doublés, retours à la ligne dans les champs. */
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [head, ...data] = rows;
  return data.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ""])));
}

const raw = readFileSync(file, "utf8");
const users = (raw.trim().startsWith("[") ? JSON.parse(raw) : parseCsv(raw)).map((u) => ({
  id: u.id,
  email: String(u.email ?? "").trim().toLowerCase(),
  hash: u.encrypted_password || null,
  confirmedAt: u.email_confirmed_at || null,
  createdAt: u.created_at || new Date().toISOString(),
  meta: typeof u.raw_user_meta_data === "string"
    ? (u.raw_user_meta_data ? JSON.parse(u.raw_user_meta_data) : {})
    : (u.raw_user_meta_data ?? {}),
}));

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const bad = users.filter((u) => !UUID.test(u.id) || !u.email.includes("@"));
if (bad.length) throw new Error(`${bad.length} ligne(s) invalides, par ex. ${JSON.stringify(bad[0]).slice(0, 120)}`);
const sansHash = users.filter((u) => !u.hash || !u.hash.startsWith("$2")).length;

const sql = postgres(process.env.SUPABASE_DB_URL, { prepare: false, max: 1 });
let added = 0, skipped = 0;

for (const u of users) {
  const [exists] = await sql`select 1 from auth.users where id = ${u.id} or lower(email) = ${u.email} limit 1`;
  if (exists) { skipped++; continue; }
  added++;
  if (!APPLY) continue;
  await sql.begin(async (tx) => {
    // Les colonnes de jetons doivent valoir '' et non NULL : GoTrue refuse
    // sinon de lire le compte.
    await tx`
      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
        confirmation_token, recovery_token, email_change_token_new, email_change,
        email_change_token_current, reauthentication_token, phone_change, phone_change_token,
        is_sso_user, is_anonymous
      ) values (
        '00000000-0000-0000-0000-000000000000', ${u.id}, 'authenticated', 'authenticated',
        ${u.email}, ${u.hash}, ${u.confirmedAt}, ${u.createdAt}, now(),
        ${sql.json({ provider: "email", providers: ["email"] })}, ${sql.json(u.meta)},
        '', '', '', '', '', '', '', '', false, false
      )`;
    await tx`
      insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at, last_sign_in_at)
      values (${u.id}, ${u.id},
        ${sql.json({ sub: u.id, email: u.email, email_verified: !!u.confirmedAt, phone_verified: false })},
        'email', ${u.createdAt}, now(), null)`;
  });
}

console.log(`${APPLY ? "Import" : "Simulation"} : ${users.length} compte(s) lus, ${added} ${APPLY ? "ajouté(s)" : "à ajouter"}, ${skipped} déjà présent(s).`);
if (sansHash) console.log(`${sansHash} compte(s) sans mot de passe utilisable : ils devront passer par « Mot de passe oublié ».`);
if (!APPLY) console.log("Rien n'a été écrit. Relancez avec --apply pour importer.");
await sql.end();
