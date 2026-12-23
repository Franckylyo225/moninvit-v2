#!/usr/bin/env node
/**
 * Maquettes « T-Ouverture-NN-*.dc.html » (Claude Design, page 2 des thèmes)
 * → modules de pages d'ouverture : src/components/public/opening/dc/models/oNN.ts
 *
 * Usage : node scripts/convert-dc-opening.mjs <dossier des maquettes>
 *
 * Chaque maquette montre une couverture animée (.cv) posée sur un écran de
 * démonstration « Vous êtes invités ». Dans l'application, l'invitation
 * elle-même est déjà sous la couverture : seule la couverture est gardée.
 *
 * Le module produit contient :
 * - css : les styles de la maquette, limités à [data-op="oNN"], classes,
 *   animations et identifiants SVG préfixés (aucune collision entre modèles
 *   ni avec Tailwind, ex. .ring) ;
 * - html : la couverture, avec {{d.clé}} pour les textes, data-s pour les
 *   éléments animés et data-act pour les boutons d'ouverture ;
 * - sty : les styles « fermé » et « ouvert » de la maquette ;
 * - sample / sampleISO : les données d'exemple et la date qu'elles décrivent,
 *   pour réécrire chaque date dans le format choisi par la maquette ;
 * - photos : les images d'exemple, montrées seulement dans les aperçus.
 */
import fs from "node:fs";
import path from "node:path";

const SRC = process.argv[2];
if (!SRC) {
  console.error("Usage : node scripts/convert-dc-opening.mjs <dossier des maquettes>");
  process.exit(1);
}
const OUT = path.resolve("src/components/public/opening/dc/models");
fs.mkdirSync(OUT, { recursive: true });

const LABELS = {
  "01": "Arche aquarelle",
  "02": "Alliances",
  "03": "Fenêtre olive",
  "04": "Noir et blanc",
  "05": "Enveloppe perle",
  "06": "Grand format",
  "07": "Cœur doré",
  "08": "Ruban de satin",
  "09": "Bouquet indigo",
  "10": "Ovale lin",
  "11": "Confettis",
  "13": "Voile et bougie",
  "15": "Cadre olive",
  "16": "Dôme olive",
  "17": "Atelier",
  "18": "Bronze",
  "19": "Champagne",
  "20": "Orientale",
  "21": "Tulipes bordeaux",
  "22": "Carte velours",
  "23": "Date verticale",
  "24": "Sceau pastel",
  "25": "Ciel étoilé",
  "26": "Arche aquarelle",
  "28": "Arche gravée",
  "29": "Typo verticale",
  "30": "Noir et or",
  "31": "Arche terracotta",
  "32": "Art déco",
  "33": "Monogramme gaufré",
  "34": "Skyline dorée",
  "35": "Ruban inaugural",
  "36": "Arche de verre",
  "37": "Aquarelle florale",
  "38": "Géométrie corail",
  "39": "Grande typo",
  "40": "Mosaïque douce",
  "41": "Monogramme éditorial",
  "42": "Flamme du souvenir",
  "43": "Ovale doré",
  "44": "Portrait noir et blanc",
  "45": "Lys doré",
  "46": "Plaque de marbre",
};

/** Photos de personnes : remplacées par la photo de l'événement. */
const PHOTO_BLOBS = {
  c35b422493f2bf16acc637842f9307b6: 1,
  "97d5ca42925a2653711dd36dd0f7c3cf": 2,
  c5618927e5ec771847898ec1347f605d: 3,
};
/** Image d'exemple avec une marque tierce : jamais montrée, même en aperçu. */
const REPLACE_SAMPLE = { "2244d70c37bd8e8e4b2cdfbf4c826d48": "c5618927e5ec771847898ec1347f605d" };

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** Les enfants directs d'un fragment HTML (div, svg, button, a, span, section). */
function children(html) {
  const re = /<(\/?)(div|svg|button|a|span|section)\b[^>]*?(\/?)>/g;
  let depth = 0;
  let start = -1;
  const out = [];
  let m;
  while ((m = re.exec(html))) {
    if (m[1]) {
      depth--;
      if (depth === 0 && start >= 0) {
        out.push({ start, end: re.lastIndex, html: html.slice(start, re.lastIndex) });
        start = -1;
      }
      if (depth < 0) break;
    } else if (!m[3]) {
      if (depth === 0) start = m.index;
      depth++;
    }
  }
  return out;
}

/** Retire le plus petit élément <div> qui contient `needle`. */
function removeEnclosing(html, needle) {
  const at = html.indexOf(needle);
  if (at < 0) return html;
  let best = null;
  const re = /<(\/?)div\b[^>]*>/g;
  const stack = [];
  let m;
  while ((m = re.exec(html))) {
    if (m[1]) {
      const open = stack.pop();
      if (open != null && open < at && re.lastIndex > at) {
        if (!best || open > best.start) best = { start: open, end: re.lastIndex };
      }
    } else stack.push(m.index);
  }
  return best ? html.slice(0, best.start) + html.slice(best.end) : html;
}

/**
 * Marque data-fit l'élément qui porte directement un texte {{d.clé}} : à
 * l'affichage, il est mesuré avec la valeur d'exemple puis rétréci si la
 * vraie valeur (un prénom plus long) prend plus de place.
 */
function markFit(html) {
  const re = /<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>|[^<]+/g;
  const stack = [];
  const marks = new Set();
  let m;
  while ((m = re.exec(html))) {
    if (m[2]) {
      if (m[1]) {
        const at = stack.map((s) => s.name).lastIndexOf(m[2]);
        if (at >= 0) stack.length = at;
      } else if (!m[3] && !/^(br|img|input|hr|meta|link)$/i.test(m[2])) {
        stack.push({ name: m[2], end: m.index + 1 + m[2].length });
      }
    } else if (m[0].includes("{{d.") && stack.length) {
      marks.add(stack[stack.length - 1].end);
    }
  }
  return [...marks]
    .sort((a, b) => b - a)
    .reduce((s, at) => s.slice(0, at) + " data-fit" + s.slice(at), html);
}

function parseDate(v) {
  if (typeof v !== "string") return null;
  let m = /(\d{1,2})\s*[·./]\s*(\d{1,2})\s*[·./]\s*(\d{2,4})/.exec(v);
  if (m) {
    const y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    return { y, m: Number(m[2]) - 1, d: Number(m[1]) };
  }
  m = /(\d{1,2})(?:er)?\s+([a-zéûô]+)\s+(\d{4})/i.exec(v);
  if (m) {
    const mo = MONTHS.indexOf(m[2].toLowerCase());
    if (mo >= 0) return { y: Number(m[3]), m: mo, d: Number(m[1]) };
  }
  return null;
}

function parseTime(v) {
  if (typeof v !== "string") return null;
  const m = /(\d{1,2})\s*(?:h|H|:)\s*(\d{2})?/.exec(v.replace(/\d{1,2}\s*[·./]\s*\d{1,2}\s*[·./]\s*\d{2,4}/, ""));
  if (!m) return null;
  return { hh: Number(m[1]), mm: Number(m[2] ?? 0) };
}

/** La date et l'heure que décrivent les données d'exemple. */
function sampleWhen(d) {
  let day = null;
  for (const k of ["date", "dateCourte", "court", "dp", "datePt", "dateSl"]) {
    day = parseDate(d[k]);
    if (day) break;
  }
  if (!day && d.jour && d.mois && d.an) {
    const mo = MONTHS.findIndex((x) => x.slice(0, 3) === String(d.mois).toLowerCase().slice(0, 3));
    const y = String(d.an).length === 2 ? 2000 + Number(d.an) : Number(d.an);
    if (mo >= 0 && /^\d+$/.test(d.jour)) day = { y, m: mo, d: Number(d.jour) };
  }
  if (!day) return null;
  let t = null;
  for (const k of ["heure", "date"]) {
    if (k === "date" && !/\|| · \d+ h|\d+h\d\d/.test(String(d.date ?? ""))) continue;
    t = parseTime(d[k]);
    if (t) break;
  }
  const pad = (n) => String(n).padStart(2, "0");
  return `${day.y}-${pad(day.m + 1)}-${pad(day.d)}` + (t ? `T${pad(t.hh)}:${pad(t.mm)}` : "");
}

function scopeCss(css, id, classMap, kfMap) {
  const P = `[data-op="${id}"]`;
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const renameAnim = (decls) =>
    decls.replace(/(animation(?:-name)?\s*:)([^;}]*)/g, (_, k, v) => k + v.replace(/[A-Za-z_][\w-]*/g, (w) => kfMap[w] ?? w));
  const renameClasses = (sel) => sel.replace(/\.([A-Za-z_][\w-]*)/g, (_, c) => `.${classMap[c] ?? c}`);
  const out = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf("{", i);
    if (open < 0) break;
    const head = css.slice(i, open).trim();
    // Fin du bloc (accolades imbriquées pour @media / @keyframes).
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}") depth--;
      j++;
    }
    const body = css.slice(open + 1, j - 1);
    i = j;
    if (head.startsWith("@keyframes")) {
      const name = head.split(/\s+/)[1];
      out.push(`@keyframes ${kfMap[name] ?? name}{${body}}`);
    } else if (head.startsWith("@media") || head.startsWith("@supports")) {
      out.push(`${head}{${scopeCss(body, id, classMap, kfMap)}}`);
    } else if (head.startsWith("@")) {
      out.push(`${head}{${body}}`);
    } else {
      const sels = head
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s && !/^(html|body)\b/.test(s))
        .map((s) => (s === "*" ? `${P} *` : `${P} ${renameClasses(s)}`));
      if (sels.length) out.push(`${sels.join(",")}{${renameAnim(body)}}`);
    }
  }
  return out.join("\n");
}

const catalog = [];
const files = fs.readdirSync(SRC).filter((f) => /^T-Ouverture-\d+-.*\.dc\.html$/.test(f)).sort();
for (const f of files) {
  const num = /^T-Ouverture-(\d+)/.exec(f)[1].padStart(2, "0");
  const id = `o${num}`;
  const src = fs.readFileSync(path.join(SRC, f), "utf8");

  const helmet = /<helmet>([\s\S]*?)<\/helmet>/.exec(src)[1];
  const fonts = [...helmet.matchAll(/<link[^>]+href="([^"]+fonts\.googleapis[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
  let css = [...helmet.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");

  const body = src.split('<div class="scr">')[1].split("</x-dc>")[0];
  const kids = children(body);
  const cover = kids.find((k) => /^<div class="cv"/.test(k.html));
  if (!cover) throw new Error(`${f} : couverture .cv introuvable`);
  let coverHtml = cover.html;

  const script = /<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/.exec(src)[1];
  const data = JSON.parse(/data\(\) \{\s*return (\{[\s\S]*?\n {4}\});/.exec(script)[1]);
  const sty = JSON.parse(/const STY = (\{.*?\});/.exec(script)[1]);
  const variantKeys = data.ann ? ["ann", "bap"] : data.ent ? ["ent", "gala"] : ["_"];

  // Interrupteur de fond (08) : la photo, sans le sélecteur de démonstration.
  coverHtml = removeEnclosing(coverHtml, 'class="o8sw"');
  coverHtml = coverHtml
    .replace(/\{\{bg\.photo\}\}/g, "1")
    .replace(/\{\{bg\.(uni|deg)\}\}/g, "0")
    .replace(/\{\{bg\.uniColor\}\}/g, "#3B2F27");

  // Classes, animations et identifiants : préfixés par le modèle.
  // Seuls les sélecteurs comptent : les déclarations (« .55s ») sont retirées.
  let heads = css.replace(/\/\*[\s\S]*?\*\//g, "");
  while (/\{[^{}]*\}/.test(heads)) heads = heads.replace(/\{[^{}]*\}/g, " ");
  const classMap = {};
  for (const m of heads.matchAll(/\.([A-Za-z_][\w-]*)/g)) classMap[m[1]] = `${id}-${m[1]}`;
  const kfMap = {};
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)/g)) kfMap[m[1]] = `${id}-${m[1]}`;

  const ids = new Set([...coverHtml.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const rewriteHtml = (html) => {
    html = html.replace(/\sclass="([^"]*)"/g, (_, cls) => ` class="${cls.split(/\s+/).map((c) => classMap[c] ?? c).join(" ")}"`);
    html = html.replace(/(animation(?:-name)?\s*:)([^;"]*)/g, (_, k, v) => k + v.replace(/[A-Za-z_][\w-]*/g, (w) => kfMap[w] ?? w));
    for (const x of ids) {
      html = html
        .split(`id="${x}"`).join(`id="${id}-${x}"`)
        .split(`url(#${x})`).join(`url(#${id}-${x})`)
        .split(`href="#${x}"`).join(`href="#${id}-${x}"`);
    }
    // Éléments animés : style de base + style de l'état (fermé / ouvert).
    html = html.replace(/\sstyle="([^"]*?)\{\{s\.(\w+)\}\}([^"]*)"/g, (_, a, k, b) => ` data-s="${k}" style="${(a + b).replace(/;+\s*$/, "")}"`);
    html = html.replace(/\sonClick="\{\{(open|toggle)\}\}"/g, ' data-act="open"');
    html = html.replace(/\shref="#"/g, ' href="#" data-act="open"');
    html = html.replace(/\shint-placeholder-val="[^"]*"/g, "");
    return html;
  };

  const photoSamples = {};
  const swapBlob = (html, variantImg) =>
    html
      .replace(/url\(\{\{d\.img\}\}\)/g, () => {
        if (variantImg) photoSamples[1] = variantImg;
        return "var(--op-photo1)";
      })
      .replace(/url\(\/_blob\/([0-9a-f]+)\)/g, (_, b) => {
        const n = PHOTO_BLOBS[b];
        if (n) return `var(--op-photo${n})`;
        return `url(/media/${b}.jpg)`;
      });

  css = swapBlob(css);
  // Le CSS des photos d'exemple sert de valeur par défaut aux aperçus.
  photoSamples[1] ??= "/media/c35b422493f2bf16acc637842f9307b6.jpg";
  photoSamples[2] = "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg";
  photoSamples[3] = "/media/c5618927e5ec771847898ec1347f605d.jpg";
  const scoped = scopeCss(css, id, classMap, kfMap);

  const variants = {};
  for (const v of variantKeys) {
    const d = v === "_" ? data : data[v];
    let html = coverHtml;
    // <sc-if> : la branche de la variante, résolue une fois pour toutes.
    const isA = v === variantKeys[0];
    html = html.replace(/<sc-if value="\{\{(isA|isB)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, (_, w, inner) => ((w === "isA") === isA ? inner : ""));
    let img = typeof d.img === "string" ? d.img.replace(/^\/_blob\/([0-9a-f]+)$/, (_, b) => `/media/${REPLACE_SAMPLE[b] ?? b}.jpg`) : null;
    html = markFit(swapBlob(rewriteHtml(html), img));
    const leftovers = [...html.matchAll(/\{\{(?!d\.)([^}]*)\}\}/g)].map((m) => m[1]);
    if (leftovers.length) throw new Error(`${f} (${v}) : valeurs non traitées ${[...new Set(leftovers)].join(", ")}`);
    const used = [...new Set([...html.matchAll(/\{\{d\.(\w+)\}\}/g)].map((m) => m[1]))];
    const sample = {};
    for (const k of used) sample[k] = typeof d[k] === "string" ? d[k] : String(d[k] ?? "");
    const sampleISO = sampleWhen(d);
    if (!sampleISO) throw new Error(`${f} (${v}) : date d'exemple introuvable`);
    variants[v] = { html: html.replace(/\s+\n/g, "\n"), sample, sampleISO, photo: img ?? photoSamples[1] };
  }

  // Fond des bandes latérales sur grand écran : le premier fond de la couverture.
  const bg = (/background:(#[0-9a-fA-F]{3,8})/.exec(coverHtml) ?? /(#[0-9a-fA-F]{6})/.exec(coverHtml) ?? [, "#111111"])[1];
  // Durée de l'ouverture : la plus longue transition déclarée, délai compris.
  const delays = Object.values(sty.open).map((s) => Number(/transition-delay:\s*([\d.]+)s/.exec(s)?.[1] ?? 0));
  const openMs = Math.round((Math.max(0, ...delays) + 1.2) * 1000);
  const allHtml = Object.values(variants).map((x) => x.html).join("");
  const photoClasses = [...scoped.matchAll(/\.(o\d\d-[\w-]+)[^{}]*\{[^}]*var\(--op-photo/g)].map((m) => m[1]);
  const usesPhoto = /var\(--op-photo/.test(allHtml) || photoClasses.some((c) => new RegExp(`class="[^"]*\\b${c}\\b`).test(allHtml));

  const mod = {
    id,
    css: scoped,
    fonts,
    bg,
    openMs,
    sty,
    photos: { 2: photoSamples[2], 3: photoSamples[3] },
    variants,
  };
  fs.writeFileSync(
    path.join(OUT, `${id}.ts`),
    `// Généré par scripts/convert-dc-opening.mjs depuis ${f}. Ne pas modifier à la main.\nimport type { DcModel } from "../types";\n\nconst model: DcModel = ${JSON.stringify(mod, null, 1)};\n\nexport default model;\n`,
  );
  catalog.push({ id, label: LABELS[num] ?? id, variants: variantKeys, photo: usesPhoto, keys: [...new Set(Object.values(variants).flatMap((x) => Object.keys(x.sample)))] });
  console.log(id, LABELS[num], variantKeys.join("/"), usesPhoto ? "photo" : "", `${openMs}ms`, Object.values(variants).map((x) => x.sampleISO).join(" "));
}

const lines = catalog.map(
  (c) => `  { id: "${c.id}", label: ${JSON.stringify(c.label)}, variants: ${JSON.stringify(c.variants)}, photo: ${c.photo}, keys: ${JSON.stringify(c.keys)}, load: () => import("./models/${c.id}") },`,
);
fs.writeFileSync(
  path.resolve("src/components/public/opening/dc/catalog.gen.ts"),
  `// Généré par scripts/convert-dc-opening.mjs. Ne pas modifier à la main.\nimport type { DcCatalogEntry } from "./types";\n\nexport const DC_CATALOG: DcCatalogEntry[] = [\n${lines.join("\n")}\n];\n`,
);
console.log(`${catalog.length} modèles`);
