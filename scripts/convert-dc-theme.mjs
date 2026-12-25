// Convertit une maquette de thème (.dc.html, canvas de design) en composant React.
//
// Usage : node scripts/convert-dc-theme.mjs <maquette.dc.html> <slug> [<sortie.tsx>]
//
// Ce que fait la conversion :
// - le balisage devient du JSX ({{expr}} → valeurs calculées, <sc-for>/<sc-if>
//   → map/conditions, attributs HTML/SVG → noms React, style="" → objets) ;
// - la logique de la maquette (classe Component : compte à rebours, onglets,
//   animations) est reprise telle quelle, sauf data(), remplacée par les vraies
//   données de l'événement ;
// - le CSS est confiné au thème (préfixe .mi-<slug>) ;
// - les zones de démonstration sont branchées sur l'application : formulaire de
//   réponse, livre d'or, photos, liens (agenda, itinéraire, liste de cadeaux),
//   et chaque section disparaît quand l'organisateur ne l'a pas remplie.
//
// Les textes d'exemple écrits en dur dans le haut de page (hero) ne sont pas
// des {{variables}} : ils sont remplacés par thème dans v2/hero-fixes.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { parseDocument } from "htmlparser2";
import postcss from "postcss";
import heroFixes from "./dc-hero-fixes.mjs";
import { commonSections } from "./dc-sections.mjs";

const [, , input, slug, outArg] = process.argv;
if (!input || !slug) throw new Error("Usage : convert-dc-theme.mjs <maquette.dc.html> <slug> [sortie]");
const out = outArg ?? `src/components/invitation-templates/v2/themes/${slug}.tsx`;
const scope = `mi-${slug}`;
const fixes = heroFixes[slug] ?? {};
const fixUse = {};
const usedFixes = new Set();
const src = readFileSync(input, "utf8");

// ---------- Logique : la classe Component sans data() ----------
const scriptStart = src.indexOf("data-dc-script");
const script = src.slice(src.indexOf(">", scriptStart) + 1, src.indexOf("</script>", scriptStart));
let logic = script.trim().replace(/^class Component extends DCLogic/, "class Logic extends DCLogic");
// Données d'exemple de la maquette : le moteur en tire les formats de date
// (« MARS », « 06 », « Sam. 20 mars »…) et les clés propres au thème.
let sample = {};
{
  const m = /\n  data\(\)\s*\{\s*return\s*/.exec(logic);
  if (m) {
    let j = m.index + m[0].length;
    const k = j;
    let depth = 0;
    for (; j < logic.length; j++) {
      if (logic[j] === "{") depth++;
      else if (logic[j] === "}" && --depth === 0) break;
    }
    try {
      sample = JSON.parse(logic.slice(k, j + 1));
    } catch {
      console.warn(`  ⚠ ${slug} : données d'exemple illisibles, ignorées`);
    }
  }
}
{
  // Retire la méthode data() { ... } en comptant les accolades.
  const i = logic.search(/\n  data\(\)\s*\{/);
  if (i >= 0) {
    let j = logic.indexOf("{", i);
    let depth = 0;
    for (; j < logic.length; j++) {
      if (logic[j] === "{") depth++;
      else if (logic[j] === "}" && --depth === 0) break;
    }
    logic = logic.slice(0, i) + logic.slice(j + 1);
  }
}
const propsMatch = src.match(/data-props='([^']*)'/);
const props = propsMatch ? JSON.parse(propsMatch[1]) : {};
const defaultAccent = props.accent?.default ?? null;

// ---------- Document ----------
const doc = parseDocument(src, { lowerCaseAttributeNames: false, lowerCaseTags: false, recognizeSelfClosing: true, decodeEntities: false });
const all = (n, out = []) => { for (const c of n.children ?? []) { out.push(c); all(c, out); } return out; };
const nodes = all(doc);
const fonts = nodes.filter((n) => n.name === "link" && n.attribs?.href?.includes("fonts.googleapis")).map((n) => n.attribs.href.replace(/&amp;/g, "&"));
const styles = nodes.filter((n) => n.name === "style").map((n) => (n.children ?? []).map((c) => c.data ?? "").join(""));
const xdc = nodes.find((n) => n.name === "x-dc");
const root = xdc.children.find((c) => c.type === "tag" && c.name !== "helmet" && c.name !== "style");

// ---------- CSS confiné ----------
function scopeCss(css) {
  const ast = postcss.parse(css);
  // Photos d'exemple de la maquette (/_blob/…) : la vraie photo de l'événement
  // est posée en style sur l'élément (v.imgStyle).
  ast.walkDecls((d) => {
    if (/\/_blob\//.test(d.value)) d.remove();
  });
  ast.walkRules((rule) => {
    if (rule.parent?.type === "atrule" && /keyframes$/i.test(rule.parent.name)) return;
    rule.selectors = rule.selectors.map((s) => {
      s = s.trim();
      if (/^(html|body|:root)$/.test(s)) return `.${scope}`;
      if (/^(html|body)\s+/.test(s)) return s.replace(/^(html|body)\s+/, `.${scope} `);
      return `.${scope} ${s}`;
    });
  });
  return ast.toString();
}
const css = styles.map(scopeCss).join("\n");

// ---------- JSX ----------
const ATTR = { class: "className", for: "htmlFor", tabindex: "tabIndex", readonly: "readOnly", maxlength: "maxLength", autocomplete: "autoComplete", colspan: "colSpan", rowspan: "rowSpan", crossorigin: "crossOrigin", srcset: "srcSet", "xlink:href": "xlinkHref", "xml:space": "xmlSpace", "xmlns:xlink": "xmlnsXlink" };
const camel = (s) => s.replace(/[-:]([a-z])/g, (_, c) => c.toUpperCase());
const VOID = new Set(["br", "img", "input", "hr", "meta", "link", "source", "area", "col", "wbr"]);
const KEYWORDS = new Set(["true", "false", "null", "undefined", "this", "typeof", "new", "Math", "String", "Number", "JSON", "Date"]);

function expr(e, scopeVars) {
  // Préfixe v. aux identifiants libres (ni membres, ni variables de boucle).
  return e.trim().replace(/(?<![.\w$'"])([A-Za-z_$][\w$]*)/g, (m) => (KEYWORDS.has(m) || scopeVars.has(m) ? m : `v.${m}`));
}
const hasTpl = (s) => /\{\{.*?\}\}/.test(s);
function tplString(s, scopeVars) {
  // "a {{x}} b" → `a ${v.x} b`
  const parts = s.split(/(\{\{.*?\}\})/);
  return "`" + parts.map((p) => (p.startsWith("{{") ? "${" + expr(p.slice(2, -2), scopeVars) + " ?? ''}" : p.replace(/[`\\]/g, "\\$&").replace(/\$\{/g, "\\${"))).join("") + "`";
}
function decode(s) {
  return s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");
}
function textJsx(s, scopeVars) {
  if (!s.trim()) return /\n/.test(s) ? "" : s ? "{' '}" : "";
  const lit = decode(s).replace(/\s+/g, " ").trim();
  if (!insideBody && !/\{\{/.test(s) && Object.hasOwn(fixes, lit)) {
    const f = fixes[lit];
    const i = (fixUse[lit] = (fixUse[lit] ?? -1) + 1);
    const e = Array.isArray(f) ? f[Math.min(i, f.length - 1)] : f;
    usedFixes.add(lit);
    const lead = /^\s/.test(s) ? "{' '}" : "";
    const trail = /\s$/.test(s) ? "{' '}" : "";
    return `${lead}{${e}}${trail}`;
  }
  const parts = s.split(/(\{\{.*?\}\})/);
  return parts.map((p) => {
    if (p.startsWith("{{")) return "{" + expr(p.slice(2, -2), scopeVars) + "}";
    if (!p) return "";
    const t = decode(p).replace(/\s+/g, " ");
    return /[{}<>]/.test(t) ? `{${JSON.stringify(t)}}` : t;
  }).join("");
}
const textOf = (n) => (n.type === "text" ? n.data : (n.children ?? []).map(textOf).join(""));
const cls = (n) => n.attribs?.class ?? "";
const eyebrow = (sec) => {
  const eb = all(sec).find((c) => c.type === "tag" && /\bk-eb\b/.test(cls(c)));
  return eb ? decode(textOf(eb)).replace(/\s+/g, " ").trim() : "";
};

// Sections → condition d'affichage (v.show.*), selon leur sur-titre.
const SHOW = [
  [/^Le mot/, "mot"], [/^Programme|^Agenda/, "prog"], [/^Le lieu|^Accès/, "lieu"], [/^Dress code|^Tenue/, "dress"],
  [/^Cadeaux/, "gifts"], [/^Livre d'or/, "guestbook"], [/^Contacts?|^Contact|\{\{d\.contact/, "contacts"], [/^Bon à savoir/, "infos"],
  [/^Thème du mariage/, "themeBlock"], [/^Intervenants/, "spk"], [/^Partenaires/, "parts"], [/^Galerie|^Souvenirs/, "gallery"],
  [/^Avis de décès/, "annonce"], [/^Hommage/, "hommage"], [/^Soutien/, "gifts"], [/^Condoléances/, "guestbook"],
  [/\{\{d\.pmTitre/, "pm"], [/^Vos avantages/, "perks"],
];
// Textes tirés d'un seul champ facultatif : l'élément disparaît quand le champ est vide
// (citation, sur-titre, famille…), plutôt que d'afficher « » ou un trait seul.
const HIDE_EMPTY = /^[\s«»“”"'’·,.:–—-]*\{\{\s*(d\.(?:citation|sur|famille|parents|ageBebe|age|annonce|soutien|hashtag|an1|an2|sousInitiale|dates|hero\.[A-Za-z0-9]+))\s*\}\}[\s«»“”"'’·,.:–—-]*$/;
function imgKey(n) {
  const a = n.attribs?.["aria-label"] ?? "";
  if (/image 1/i.test(a)) return "fig1";
  if (/image 2/i.test(a)) return "fig2";
  if (/image 3/i.test(a)) return "fig3";
  if (/cette année|Photo ·/i.test(a)) return "story";
  // Galerie des nouvelles maquettes : trois vignettes « Photo 1 », « Photo 2 », « Photo 3 ».
  const g = /^Photo (\d)$/i.exec(a.trim());
  if (g) return `g${g[1]}`;
  return "hero";
}

let insideBody = false;
function node(n, sv, depth) {
  const pad = "  ".repeat(depth);
  if (n.type === "text") return textJsx(n.data, sv);
  if (n.type === "comment" || n.type === "directive") return "";
  if (n.type !== "tag" && n.type !== "script") return "";
  if (n.name === "style" || n.name === "script" || n.name === "helmet") return "";

  if (n.name === "sc-for") {
    const list = n.attribs.list.slice(2, -2);
    const as = n.attribs.as;
    const inner = new Set([...sv, as]);
    return `{(${expr(list, sv)} || []).map((${as}, __i${depth}) => (<React.Fragment key={__i${depth}}>${kids(n, inner, depth + 1)}</React.Fragment>))}`;
  }
  if (n.name === "sc-if") {
    return `{${expr(n.attribs.value.slice(2, -2), sv)} ? (<>${kids(n, sv, depth + 1)}</>) : null}`;
  }

  const c = cls(n);
  if (/\bk-body\b/.test(c)) insideBody = true;
  // Formulaire de réponse : on garde le titre de la maquette, puis le vrai formulaire.
  if (/\bk-rsvp\b/.test(c)) {
    const pending = n.children.find((x) => x.name === "sc-if" && /k\.pending/.test(x.attribs.value));
    const head = (pending?.children ?? []).filter((x) => x.type === "tag" && (/\bk-eb\b|\bk-h2\b|\bk-p\b/.test(cls(x)) || /^h2$/.test(x.name)));
    return `<div className="k-rsvp">${head.map((h) => node(h, sv, depth + 1)).join("")}<div className="mi-slot">{v.slots.rsvp}</div></div>`;
  }
  // Livre d'or : le vrai composant à la place du faux formulaire.
  if (/\bk-book\b/.test(c)) return `<div className="k-card k-pad k-book">{v.slots.guestbook}</div>`;
  // Programme : un onglet par cérémonie (V2ProgramTabs) au lieu d'une longue liste.
  if (/\bk-tl\b/.test(c)) return `{v.slots.prog}`;

  let attrs = [];
  const a = n.attribs ?? {};
  let key = null;
  if (/\bk-img\b/.test(c) || (a.role === "img" && /photo|portrait/i.test(a["aria-label"] ?? ""))) key = imgKey(n);
  else if (/\bzp-[a-z]\b/.test(c)) key = "hero";
  let style = a.style;
  for (const [k0, val] of Object.entries(a)) {
    if (k0 === "style" || k0.startsWith("hint-")) continue;
    let k = ATTR[k0] ?? (k0.startsWith("aria-") || k0.startsWith("data-") ? k0 : k0.includes("-") || k0.includes(":") ? camel(k0) : k0);
    if (k0 === "href" && val === "#") {
      const t = decode(textOf(n));
      const lab = a["aria-label"] ?? "";
      const link = /agenda/i.test(t) ? "agenda" : /Itinéraire/i.test(t) ? "maps" : /cadeaux/i.test(t) ? "registry" : /Appeler/i.test(lab) ? "tel" : null;
      if (/Copier/i.test(lab)) { attrs.push(`href="#"`, `onClick={v.copyAddress}`); continue; }
      if (link) { attrs.push(`href={v.links.${link} || "#"}`); if (link === "maps" || link === "registry") attrs.push(`target="_blank"`, `rel="noopener noreferrer"`); continue; }
      attrs.push(`href="#"`, `onClick={(e) => e.preventDefault()}`);
      continue;
    }
    if (/^on[A-Z]/.test(k)) { attrs.push(`${k}={${expr(val.slice(2, -2), sv)}}`); continue; }
    if (val === "") { attrs.push(k); continue; }
    if (hasTpl(val)) attrs.push(`${k}={${tplString(val, sv)}}`);
    else attrs.push(`${k}=${JSON.stringify(decode(val))}`);
  }
  if (style !== undefined || key) {
    const st = style === undefined ? "``" : hasTpl(style) ? tplString(style, sv) : JSON.stringify(decode(style));
    attrs.push(key ? `style={{ ...sx(${st}), ...v.imgStyle("${key}") }}` : `style={sx(${st})}`);
  }
  const tag = n.name;
  const open = `<${tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
  let inner;
  if (key) {
    // Avec une vraie photo, l'illustration de remplacement disparaît.
    inner = `{v.img("${key}") ? null : (<>${kids(n, sv, depth + 1)}</>)}`;
  } else inner = VOID.has(tag) ? "" : kids(n, sv, depth + 1);
  if (tag === "figcaption" && !/k-quote/.test(cls(n.parent ?? {}))) {
    // Légendes d'exemple : remplacées par la légende de la photo, s'il y en a une.
    const fig = all(n.parent).find((x) => x.type === "tag" && /\bk-img\b/.test(cls(x)));
    if (fig) return `{v.caption("${imgKey(fig)}") ? (${open}>{v.caption("${imgKey(fig)}")}</${tag}>) : null}`;
  }
  let el = VOID.has(tag) ? `${open} />` : `${open}>${inner}</${tag}>`;
  // Étiquette « Votre photo » posée sur l'emplacement : inutile une fois la photo ajoutée.
  const ownText = (n.children ?? []).filter((x) => x.type === "text").map((x) => x.data).join("");
  if (!key && /^(votre photo|photo du défunt|photo de jeunesse|photo récente)$/i.test(decode(ownText).replace(/\s+/g, " ").trim())) {
    el = `{v.img("hero") ? null : (${el})}`;
  }
  if (tag !== "section" && !key && (n.children ?? []).length && n.children.every((x) => x.type === "text")) {
    const m = HIDE_EMPTY.exec(decode(textOf(n)).trim());
    if (m) el = `{${expr(m[1], sv)} ? (${el}) : null}`;
  }

  if (tag === "section") {
    if (/\bk-fig\b/.test(c)) {
      const fig = all(n).find((x) => x.type === "tag" && /\bk-img\b/.test(cls(x)));
      el = `{v.img("${fig ? imgKey(fig) : "fig1"}") ? (${el}) : null}`;
    } else if (/\bk-band\b/.test(c)) {
      el = `{v.show.countdown ? (${el}) : null}`;
    } else {
      const eb = eyebrow(n);
      const hit = SHOW.find(([re]) => re.test(eb) || re.test(textOf(n).slice(0, 60)));
      if (hit) el = `{v.show.${hit[1]} ? (${el}) : null}`;
    }
  }
  return el;
}
function kids(n, sv, depth) {
  return (n.children ?? []).map((c) => node(c, sv, depth)).join("");
}

// Partenaires : la maquette affiche des pastilles « Logo » ; on y met le nom saisi.
let jsx = node(root, new Set(), 2).replace(
  /<span>Logo<\/span>/g,
  "<span>{(v.d.partenairesLogos || [])[Number(p.n) - 1] ? <img src={v.d.partenairesLogos[Number(p.n) - 1]} alt={(v.d.partenairesNoms || [])[Number(p.n) - 1] || \"\"} loading=\"lazy\" style={{ maxWidth: \"78%\", maxHeight: \"62%\", objectFit: \"contain\" }} /> : ((v.d.partenairesNoms || [])[Number(p.n) - 1] || \"Logo\")}</span>",
);

// Infos pratiques et contact : la maquette les écrit en dur (« Appeler la
// référente »…) ; on y met ceux que l'organisateur a saisis.
const BLOC = (flag) =>
  new RegExp(
    `(\\{v\\.show\\.${flag} \\? \\(<section[^>]*>(?:(?!</section>).)*?</h2>)(?:(?!</section>).)*(</section>\\) : null\\})`,
    "gs",
  );
jsx = jsx
  .replace(BLOC("infos"), "$1{v.slots.infos}$2")
  .replace(BLOC("contacts"), "$1{v.slots.contact}$2")
  // Un lien sans destination ne s'affiche pas.
  .replace(
    /<a href=\{v\.links\.(\w+) \|\| "#"\}((?:(?!<\/a>).)*)<\/a>/gs,
    "{v.links.$1 ? (<a href={v.links.$1}$2</a>) : null}",
  )
  // La date d'une cérémonie n'est pas un compte à rebours.
  .replace(/\{v\.show\.countdown \? \((?=<section className="k-band k-dt")/g, "{v.d.hasDate ? (")
  // Heures écrites en dur (Lagune, Menthe douce).
  .replace("{v.d.ville} · 15:00", '{v.d.ville}{v.d.h.time ? ` · ${v.d.h.time}` : ""}')
  .replace("{v.d.ville} · 9 h 30", '{v.d.ville}{v.d.h.timeH ? ` · ${v.d.h.timeH}` : ""}')
  // Hublot : le tampon portait les prénoms et la date de la maquette.
  .replace("FATOU & HUGO · 23 JANV. 2027 ·", "{v.d.tampon}");
logic = logic.replace(
  /d\.infosPratiques \|\| (?:"[^"]*"|'(?:[^'\\]|\\.)*')/g,
  "d.infosPratiques || ''",
);
logic = logic.replaceAll(
  "d.couple.a[0] + d.couple.b[0]",
  "(d.couple.a?.[0] ?? '') + (d.couple.b?.[0] ?? '')",
);
// Sections communes aux deux familles de thèmes, et repères de l'éditeur.
jsx = commonSections(jsx);
const blocks = ["infos", "contacts"].filter((b) => jsx.includes(`v.show.${b}`));

const header = `// @ts-nocheck
/* eslint-disable */
// Généré par scripts/convert-dc-theme.mjs depuis ${input.split("/").pop()}.
// Ne pas modifier à la main : corriger la maquette ou le convertisseur, puis régénérer.
import * as React from "react";
import { DCLogic, sx } from "../runtime";
`;
const body = `
export const slug = ${JSON.stringify(slug)};
export const scope = ${JSON.stringify(scope)};
export const blocks: string[] = ${JSON.stringify(blocks)};
export const defaultAccent = ${JSON.stringify(defaultAccent)};
export const fonts: string[] = ${JSON.stringify(fonts)};
export const css = ${JSON.stringify(css)};
export const sample = ${JSON.stringify(sample)};

export ${logic}

export function markup(v: any) {
  return (${jsx});
}
`;
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, header + body);
const unused = Object.keys(fixes).filter((k) => !usedFixes.has(k));
if (unused.length) console.warn(`  ⚠ ${slug} : textes à remplacer introuvables : ${unused.join(" | ")}`);
console.log(`${slug} → ${out} (${(header.length + body.length) >> 10} Ko, ${fonts.length} police(s))`);
