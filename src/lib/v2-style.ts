/**
 * Réglages de couleur et de police appliqués aux thèmes V2.
 *
 * Chaque thème V2 déclare ses couleurs et ses polices sur `.k-body` (--acc,
 * --on, --disp, --body…). On ne touche qu'à ce qui reste sûr sur un thème
 * dessiné à la main : l'accent (avec un texte lisible posé dessus) et les deux
 * polices. Le fond et les autres teintes restent ceux du thème.
 */
import { findBodyFont, findTitleFont } from "@/lib/fonts";
import { contrastRatio, isHex } from "@/lib/wedding-palette";

const DARK_ON = "#16110F";

/** Texte à poser sur l'accent : blanc ou encre, selon le meilleur contraste. */
export function readableOn(accent: string): string {
  return contrastRatio("#FFFFFF", accent) >= contrastRatio(DARK_ON, accent) ? "#FFFFFF" : DARK_ON;
}

type Fonts = { title: string | null; body: string | null; href: string | null };

/** Polices choisies par l'organisateur, et l'URL Google Fonts qui les charge. */
export function v2Fonts(titleId?: string | null, bodyId?: string | null): Fonts {
  const t = findTitleFont(titleId);
  const b = findBodyFont(bodyId);
  const spec = (f: { label: string; googleFont?: string }) =>
    "family=" + (f.googleFont ?? `${f.label.replace(/ /g, "+")}:wght@400;500;600`);
  const families = [t, b].filter(Boolean).map((f) => spec(f!));
  return {
    title: t?.family ?? null,
    body: b?.family ?? null,
    href: families.length
      ? `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`
      : null,
  };
}

/** CSS à ajouter après celui du thème (`scope` : classe du thème, ex. mi-hibiscus). */
export function v2OverrideCss(scope: string, opts: { accent?: string | null }): string {
  const vars: string[] = [];
  if (isHex(opts.accent)) vars.push(`--on:${readableOn(opts.accent)}`);
  if (!vars.length) return "";
  // Trois classes : plus précis que la règle du thème (`.mi-x .k-body`).
  return `\n.mi-v2.${scope} .k-body{${vars.join(";")}}\n`;
}

const escapeRe = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Première police d'une déclaration (`'Yeseva One',serif` → `Yeseva One`). */
function firstFamily(decl: string): string | null {
  const m = decl.trim().match(/^['"]?([^'",]+)['"]?/);
  return m ? m[1].trim() : null;
}

/**
 * Remplace les polices du thème par celles de l'organisateur. Les thèmes
 * citent leur police de titre à plusieurs endroits (--disp, --digf, l'en-tête
 * en dur…) : on remplace le nom de la police, avec sa famille de secours,
 * partout où il apparaît comme valeur. Les URL Google Fonts (« Yeseva+One »)
 * ne sont pas touchées.
 */
export function swapThemeFonts(css: string, titleFont: string | null, bodyFont: string | null) {
  if (!titleFont && !bodyFont) return css;
  const nameOf = (v: string) => {
    const decl = css.match(new RegExp(`--${v}:([^;}]+)`))?.[1];
    return decl ? firstFamily(decl) : null;
  };
  const dispName = nameOf("disp");
  const bodyName = nameOf("body");
  const valueRe = (name: string) =>
    new RegExp(
      `([:,]\\s*)(['"]?)${escapeRe(name)}\\2(\\s*,\\s*(?:serif|sans-serif|cursive|monospace|system-ui))?`,
      "g",
    );
  let out = css;
  if (dispName && bodyName && dispName === bodyName) {
    // Même police pour les titres et le texte : seules les variables de titre
    // (--disp, --digf) prennent la police de titre, le reste celle du texte.
    if (titleFont) {
      out = out.replace(
        new RegExp(`(--(?:disp|digf):)[^;}]+`, "g"),
        (_m, prop: string) => `${prop}${titleFont}`,
      );
    }
    if (bodyFont) out = out.replace(valueRe(dispName), (_m, pre: string) => `${pre}${bodyFont}`);
    return out;
  }
  // Noms calculés sur la feuille d'origine : un remplacement ne doit pas en
  // fausser un autre.
  if (titleFont && dispName)
    out = out.replace(valueRe(dispName), (_m, pre: string) => `${pre}${titleFont}`);
  if (bodyFont && bodyName)
    out = out.replace(valueRe(bodyName), (_m, pre: string) => `${pre}${bodyFont}`);
  return out;
}
