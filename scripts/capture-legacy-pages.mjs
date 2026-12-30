// Copie, telles qu'elles sont en ligne sur la V1, les invitations publiées.
// Chacune garde ainsi son design d'origine sur la V2 tant que son organisateur
// n'a pas choisi le nouveau (table `legacy_pages`, migration 0016).
//
// Usage :
//   node scripts/capture-legacy-pages.mjs            → simulation
//   node scripts/capture-legacy-pages.mjs --apply    → enregistre les copies
//
// Variables :
//   V1_SUPABASE_URL, V1_SUPABASE_KEY   projet de la V1, clé PUBLIQUE (lecture seule)
//   DATABASE_URL                       base de la V2, jamais Neon
//
// Ré-exécutable : une copie est rafraîchie tant que le choix n'est pas fait,
// puis elle ne bouge plus. Seules les pages publiques sont lues.

import postgres from "postgres";

const APPLY = process.argv.includes("--apply");
const { V1_SUPABASE_URL, V1_SUPABASE_KEY, DATABASE_URL } = process.env;
if (!V1_SUPABASE_URL || !V1_SUPABASE_KEY)
  throw new Error("V1_SUPABASE_URL et V1_SUPABASE_KEY requis");
if (!DATABASE_URL) throw new Error("DATABASE_URL (V2) manquant");
if (/neon/i.test(DATABASE_URL)) throw new Error("DATABASE_URL désigne Neon : arrêt.");

const read = async (path) => {
  const res = await fetch(`${V1_SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/${path}`, {
    headers: { apikey: V1_SUPABASE_KEY },
  });
  if (!res.ok) throw new Error(`Lecture de la V1 : ${res.status} (${path.split("?")[0]})`);
  return res.json();
};

const sql = postgres(DATABASE_URL, { prepare: false, max: 1 });
try {
  const pages = await read("weddings?select=*&is_published=eq.true&order=wedding_date");
  const known = new Set((await sql`select id from events`).map((r) => r.id));
  const missing = [];
  let saved = 0;
  for (const wedding of pages) {
    const [ceremonies, storySteps] = await Promise.all([
      read(`ceremonies?select=*&wedding_id=eq.${wedding.id}&order=sort_order`),
      read(`wedding_story_steps?select=*&wedding_id=eq.${wedding.id}&order=sort_order`),
    ]);
    const line = `${wedding.slug} · ${wedding.wedding_date} · ${wedding.theme}`;
    if (!known.has(wedding.id)) {
      missing.push(line);
      continue;
    }
    console.log(`  ${APPLY ? "copiée" : "à copier"} : ${line}`);
    if (!APPLY) continue;
    const rows = await sql`
      insert into legacy_pages (event_id, snapshot)
      values (${wedding.id}, ${sql.json({ wedding, ceremonies, storySteps })})
      on conflict (event_id) do update
        set snapshot = excluded.snapshot, captured_at = now()
        where legacy_pages.decided_at is null
      returning event_id`;
    saved += rows.length;
  }
  console.log(`${pages.length} pages en ligne sur la V1, ${APPLY ? saved : 0} enregistrée(s).`);
  if (missing.length) {
    console.log("Absentes de la V2, à reprendre d'abord :");
    for (const m of missing) console.log(`  ${m}`);
  }
} finally {
  await sql.end();
}
