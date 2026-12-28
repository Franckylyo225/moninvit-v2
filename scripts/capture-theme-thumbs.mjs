// Vignettes des thèmes V2 : capture du haut de page de chaque thème, rendu par
// la route interne /theme-thumb/:slug, dans public/images/theme-thumbs/<slug>.jpg.
//
// Usage : node scripts/capture-theme-thumbs.mjs [--base http://localhost:8081] [--photos <dossier>] [slug…]
//
// --photos : dossier des photos de démonstration par famille (non versionnées),
// nommées anniversaire.jpg, bapteme.jpg, hommage.jpg, entreprise.jpg,
// soiree.jpg. Sans elles, chaque thème prend une photo de couple.
// Le serveur de développement doit tourner (npm run dev).
// Playwright n'est pas une dépendance du projet : PLAYWRIGHT_MODULE peut
// indiquer le chemin de son index.mjs (par exemple celui d'un cache npx).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  if (i < 0) return def;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const base = opt("--base", "http://localhost:8081");
const photos = opt("--photos", null);
const OUT = "public/images/theme-thumbs";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");

// Familles et thèmes, lus dans le catalogue (themes-v2.ts, puis les thèmes rénovés).
const src = readFileSync("src/lib/themes-v2.ts", "utf8");
const all = [
  ...src.matchAll(/"([a-z0-9-]+)": \{\s*slug: "\1",[\s\S]*?eventFamilies: \["([a-z]+)"\]/g),
].map((m) => ({ slug: m[1], family: m[2] }));
const renewed = readFileSync("src/lib/themes-renewed.ts", "utf8");
for (const m of renewed.matchAll(/: def\(\s*"([a-z0-9-]+)"/g))
  all.push({ slug: m[1], family: "mariage" });
// Thèmes hors mariage dessinés à la main : la route a déjà un exemple et une photo par type.
const events = readFileSync("src/lib/themes-events.ts", "utf8");
for (const m of events.matchAll(/: def\(\s*"([a-z0-9-]+)"/g))
  all.push({ slug: m[1], family: "événement", own: true });
const wanted = args.length ? all.filter((t) => args.includes(t.slug)) : all;

// Soirées d'entreprise (photo de gala) ; les autres thèmes entreprise prennent la photo de réception.
const SOIREE = new Set([
  "brunch-terracotta",
  "cocktail-mangue",
  "cocktails-olive",
  "cuvee-sable",
  "table-emeraude",
  "prune-velours",
]);
const photoFor = ({ slug, family, own }) => {
  if (own) return null;
  // Mariage : la photo des mariés de la V2 (page Bienvenue, tuile du wizard).
  if (family === "mariage") return "/images/wizard/mariage.jpg";
  if (!photos) return null;
  const name = family === "entreprise" && SOIREE.has(slug) ? "soiree" : family;
  const file = join(photos, `${name}.jpg`);
  return existsSync(file) ? `/__demo/${name}.jpg` : null;
};

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1.5,
});
if (photos) {
  await ctx.route("**/__demo/*.jpg", (route) => {
    const name = new URL(route.request().url()).pathname.split("/").pop();
    return route.fulfill({ path: join(photos, name), contentType: "image/jpeg" });
  });
}
const queue = [...wanted];
const capture = async (t) => {
  const page = await ctx.newPage();
  const photo = photoFor(t);
  const url = `${base}/theme-thumb/${t.slug}${photo ? `?photo=${encodeURIComponent(photo)}` : ""}`;
  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  // Laisse finir les animations d'entrée du haut de page.
  await page.waitForTimeout(2800);
  await page.screenshot({
    path: join(OUT, `${t.slug}.jpg`),
    type: "jpeg",
    quality: 78,
    clip: { x: 0, y: 0, width: 390, height: 844 },
  });
  // Le site sert la version WebP, deux fois plus légère ; le JPEG reste la source.
  execFileSync("cwebp", [
    "-quiet",
    "-q",
    "74",
    "-m",
    "6",
    join(OUT, `${t.slug}.jpg`),
    "-o",
    join(OUT, `${t.slug}.webp`),
  ]);
  console.log(`${t.slug} (${t.family})${photo ? " · " + photo.split("/").pop() : ""}`);
  await page.close();
};
// Trois pages à la fois.
await Promise.all(
  [1, 2, 3].map(async () => {
    while (queue.length) await capture(queue.shift());
  }),
);
await browser.close();
