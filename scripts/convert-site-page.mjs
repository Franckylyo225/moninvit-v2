// Convertit une page du site vitrine V3 (maquettes W0x, versions ordinateur et
// mobile) en un composant React adaptatif.
//
// Usage : node scripts/convert-site-page.mjs <desktop.dc.html> <mobile.dc.html> <Nom> <sortie.tsx> [--shell]
//
// - Les deux maquettes ont la même structure : on les parcourt ensemble. Le
//   style de la version ordinateur reste en ligne ; ce que la version mobile
//   change devient une classe générée, appliquée sous 760 px.
// - Là où la structure diffère (blocs réordonnés, moins de cartes sur
//   mobile), les deux versions sont rendues et l'une est masquée selon l'écran.
// - Liens des maquettes → routes du site ; images /_blob → /media ; prix → grille.
// - Sans --shell : seules les sections entre l'en-tête et le pied de page.
//   Avec --shell : l'en-tête et le pied de page seuls (pour le gabarit commun).

import { readFileSync, writeFileSync } from "node:fs";
import { parseDocument } from "htmlparser2";
import * as du from "domutils";

const [, , dPath, mPath, name, out, flag] = process.argv;
const shell = flag === "--shell";
const menu = flag === "--menu";
const load = (p) => {
  const doc = parseDocument(readFileSync(p, "utf8"));
  return du.findOne((n) => n.attribs && /(^|\s)site(\s|$)/.test(n.attribs.class || ""), doc.children);
};
const D = load(dPath);
const M = load(mPath);

const kids = (n) => (n.children || []).filter((c) => c.type === "tag" || (c.type === "text" && c.data.trim()));

// ---------- Liens ----------
const FILE_ROUTES = {
  W00: null,
  W01: "/",
  W02: "/mariages",
  W03: "/evenements",
  W04: "/modeles",
  W05: "/tarifs",
  W06: "/comment-ca-marche",
  W07: "/guide",
  W08: "/blog",
};
function routeFor(href, text) {
  const m = /^(W0\d)-/.exec(href || "");
  if (m) return m[1] in FILE_ROUTES ? FILE_ROUTES[m[1]] : "/";
  const t = text.replace(/\s+/g, " ").trim();
  if (/^(Créer|Commencer|Choisir Premium)/.test(t)) return "/bienvenue";
  if (t === "Connexion") return "/login";
  if (/Mariage$/.test(t) && t.length < 12) return "/mariages";
  if (/Entreprise et gala$/.test(t)) return "/evenements/entreprise";
  if (/(Anniversaire|Baptême|Inauguration|Hommage)$/.test(t) && t.length < 16) return "/evenements";
  const fixed = {
    Blog: "/blog",
    "Centre d'aide": "/guide",
    "Comment ça marche": "/comment-ca-marche",
    Modèles: "/modeles",
    Tarifs: "/tarifs",
    "Guide de l'organisatrice": "/guide",
    Conditions: "/conditions-generales-de-vente",
    Confidentialité: "/politique-de-confidentialite",
    "Mentions légales": "/mentions-legales",
    Contact: "/contact",
    Presse: "/contact",
  };
  if (fixed[t]) return fixed[t];
  if (/WhatsApp/.test(t)) return "WHATSAPP";
  return "/blog"; // cartes d'articles : la liste du blog
}

// ---------- Styles ----------
const parseStyle = (s = "") =>
  Object.fromEntries(
    s
      .split(";")
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => {
        const i = d.indexOf(":");
        return [d.slice(0, i).trim(), d.slice(i + 1).trim()];
      }),
  );
const camel = (p) => (p.startsWith("--") ? p : p.replace(/-([a-z])/g, (_, c) => c.toUpperCase()));
const blob = (v) => v.replace(/\/_blob\/([0-9a-f]+)/g, "/media/$1.jpg");
const mobileRules = [];
let ruleN = 0;
const prefix = name.toLowerCase();

function styleProp(dStyle, mStyle) {
  const d = parseStyle(dStyle);
  const extra = [];
  if (mStyle !== undefined) {
    const m = parseStyle(mStyle);
    const diff = {};
    for (const [k, v] of Object.entries(m)) if (d[k] !== v) diff[k] = v;
    for (const k of Object.keys(d)) if (!(k in m)) diff[k] = "unset";
    if (Object.keys(diff).length) {
      const cls = `s3${prefix}${++ruleN}`;
      mobileRules.push(
        `.site3 .${cls}{${Object.entries(diff)
          .map(([k, v]) => `${k}:${blob(v)} !important`)
          .join(";")}}`,
      );
      extra.push(cls);
    }
  }
  const entries = Object.entries(d);
  const obj = entries.length
    ? `{{${entries.map(([k, v]) => `${JSON.stringify(camel(k))}: ${JSON.stringify(blob(v))}`).join(", ")}}}`
    : null;
  return { obj, extra };
}

// ---------- Attributs ----------
const ATTR = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  autocomplete: "autoComplete",
  colspan: "colSpan",
  rowspan: "rowSpan",
  "xlink:href": "xlinkHref",
};
const SVG_CASE = { viewbox: "viewBox", preserveaspectratio: "preserveAspectRatio", gradientunits: "gradientUnits", gradienttransform: "gradientTransform" };
const svgAttr = (k) => SVG_CASE[k] || (k.includes("-") && !k.startsWith("aria-") && !k.startsWith("data-") ? camel(k) : k);

// ---------- Texte ----------
const PRICES = [
  [/19 500/g, "{P.mariageStandard}"],
  [/29 500/g, "{P.mariagePremium}"],
  [/(?<!\d)4 500/g, "{P.autreStandard}"],
  [/(?<!\d)7 500/g, "{P.autrePremium}"],
];
let usesPrices = false;
function text(t) {
  const collapsed = t.replace(/\s+/g, " ");
  if (!collapsed.trim()) return collapsed.includes(" ") ? " " : "";
  // Les morceaux à afficher tels quels passent par des chaînes JS.
  const parts = [];
  let rest = collapsed;
  const re = /19 500|29 500|(?<!\d)4 500|(?<!\d)7 500/;
  while (rest) {
    const m = re.exec(rest);
    if (!m) {
      parts.push(`{${JSON.stringify(rest)}}`);
      break;
    }
    if (m.index) parts.push(`{${JSON.stringify(rest.slice(0, m.index))}}`);
    const tok = PRICES.find(([r]) => new RegExp(r.source).test(m[0]))[1];
    parts.push(tok);
    usesPrices = true;
    rest = rest.slice(m.index + m[0].length);
  }
  return parts.join("");
}

// ---------- Rendu ----------
let usesLink = false;
let usesWhatsapp = false;
function attrs(dn, mn, addClass = []) {
  const out = [];
  const classes = new Set([...(dn.attribs.class || "").split(/\s+/), ...(mn ? (mn.attribs.class || "").split(/\s+/) : [])]);
  classes.delete("");
  const { obj, extra } = styleProp(dn.attribs.style, mn ? mn.attribs.style || "" : undefined);
  for (const c of [...extra, ...addClass]) classes.add(c);
  if (classes.size) out.push(`className=${JSON.stringify([...classes].join(" "))}`);
  if (obj) out.push(`style=${obj}`);
  for (const [k, v] of Object.entries(dn.attribs)) {
    if (k === "class" || k === "style" || k === "href") continue;
    if (dn.name === "input" && k === "value") out.push(`defaultValue=${JSON.stringify(v)}`);
    else if (dn.name === "input" && k === "checked") out.push("defaultChecked");
    else if (k === "open" && dn.name === "details") out.push("open");
    else if (v === "" && !k.startsWith("aria-")) out.push(svgAttr(ATTR[k] || k));
    else out.push(`${svgAttr(ATTR[k] || k)}=${JSON.stringify(blob(v))}`);
  }
  return out.join(" ");
}

function insideDark(n) {
  for (let p = n; p; p = p.parent) if (p.attribs && /(^|\s)dark(\s|$)/.test(p.attribs.class || "")) return true;
  return false;
}

const VOID = new Set(["img", "input", "br", "hr", "meta", "link", "source", "path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "stop"]);

function render(dn, mn, addClass = []) {
  if (dn.type === "text") return text(dn.data);
  if (dn.type !== "tag") return "";
  // Structure différente : les deux versions, chacune pour son écran.
  if (mn && (mn.type !== "tag" || mn.name !== dn.name || kids(dn).length !== kids(mn).length)) {
    return render(dn, null, [...addClass, "s3d"]) + render(mn, null, [...addClass, "s3m"]);
  }
  const a = attrs(dn, mn, addClass);
  const tag = dn.name;
  const isLink = tag === "a";
  const dk = kids(dn);
  const mk = mn ? kids(mn) : null;
  // Logo de la maquette (cœur dessiné + « MonInvit ») → le vrai logo.
  const isLogo =
    dk.some((c) => c.name === "svg" && /M12 21 4\.7 14C3/.test(du.getOuterHTML(c))) &&
    du.textContent(dn).trim() === "MonInvit";
  const inner = isLogo
    ? `<img src=${JSON.stringify(insideDark(dn) ? "/media/logo-moninvit-blanc.png" : "/media/a53d13c7-logo-moninvit.png")} alt="MonInvit.com" style={{ height: "30px", width: "auto", display: "block" }} />`
    : dk.map((c, i) => render(c, mk ? mk[i] : null)).join("");
  if (isLink) {
    const r = dn.attribs["aria-label"] === "Fermer" ? null : routeFor(dn.attribs.href, du.textContent(dn));
    if (r === "WHATSAPP") {
      usesWhatsapp = true;
      return `<a href={whatsappSupportUrl()} target="_blank" rel="noopener noreferrer" ${a}>${inner}</a>`;
    }
    if (r === null) return `<button type="button" onClick={onMenu} ${a}>${inner}</button>`;
    usesLink = true;
    return `<Link to=${JSON.stringify(r)} ${a}>${inner}</Link>`;
  }
  if (VOID.has(tag) && !inner) return `<${tag} ${a} />`;
  return `<${tag} ${a}>${inner}</${tag}>`;
}
const dTop = kids(D).filter((c) => c.type === "tag");
const mTop = kids(M).filter((c) => c.type === "tag");
let body;
if (menu) {
  body = dTop.map((c, i) => render(c, mTop[i])).join("\n");
} else if (shell) {
  body = {
    header: render(dTop[0], mTop[0]),
    footer: render(dTop[dTop.length - 1], mTop[mTop.length - 1]),
  };
} else {
  body = dTop
    .slice(1, -1)
    .map((c, i) => render(c, mTop[i + 1]))
    .join("\n");
}

const imports = [
  `import * as React from "react";`,
  usesLink ? `import { Link } from "@tanstack/react-router";` : "",
  usesWhatsapp ? `import { whatsappSupportUrl } from "@/lib/support-contact";` : "",
  usesPrices ? `import type { SitePrices } from "@/components/site3/prices";` : "",
]
  .filter(Boolean)
  .join("\n");
const css = mobileRules.length ? `@media (max-width:760px){${mobileRules.join("")}}` : "";

const header = `// Généré par scripts/convert-site-page.mjs depuis les maquettes du site vitrine V3.
// Les retouches à la main sont possibles, mais une nouvelle conversion les écrase.
/* eslint-disable */
${imports}
`;
let src;
if (menu) {
  src = `${header}
export const ${name}Css = ${JSON.stringify(css)};

export function ${name}Menu({ onMenu }: { onMenu: () => void }) {
  return (<>${body}</>);
}
`;
} else if (shell) {
  src = `${header}
export const ${name}Css = ${JSON.stringify(css)};

export function ${name}Header({ onMenu }: { onMenu: () => void }) {
  return (<>${body.header}</>);
}

export function ${name}Footer() {
  return (<>${body.footer}</>);
}
`;
} else {
  src = `${header}
export const ${name}Css = ${JSON.stringify(css)};

export function ${name}Sections(${usesPrices ? "{ P }: { P: SitePrices }" : ""}) {
  return (<>${body}</>);
}
`;
}
writeFileSync(out, src);
console.log(`${name} → ${out} (${mobileRules.length} règles mobiles${usesPrices ? ", prix" : ""})`);
