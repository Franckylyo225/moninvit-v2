/** Mise en lignes du texte, puis tracé des lettres : l'image ne dépend d'aucune police installée. */
import type { Font, PathCommand } from "opentype.js";
import { isArabic, shapeArabic } from "./arabic";

export type Face = {
  font: Font;
  /** Dans l'ordre, pour les lettres que la police du thème n'a pas (ọ, ɛ, ɔ, arabe). */
  fallbacks: Font[];
  upper?: boolean;
};

/** Sans les émojis ni les caractères de contrôle, que les polices n'ont pas. */
export const printable = (s: string) =>
  s
    .replace(/[\p{Extended_Pictographic}\p{Cc}\p{Cf}\u{FE0F}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

/** Découpe selon la police capable d'écrire chaque lettre. */
function runs(text: string, face: Face): { font: Font; text: string }[] {
  const out: { font: Font; text: string }[] = [];
  for (const ch of text) {
    const has = (f: Font) => f.charToGlyphIndex(ch) > 0;
    const last = out[out.length - 1];
    // L'espace reste avec le mot d'avant : deux mots arabes se lisent ensemble.
    const font =
      ch === " " && last && has(last.font) ? last.font : [face.font, ...face.fallbacks].find(has);
    // Une lettre que personne ne sait écrire est passée, sans carré vide.
    if (!font) continue;
    if (last && last.font === font) last.text += ch;
    else out.push({ font, text: ch });
  }
  return out.map((r) => (isArabic(r.text) ? { ...r, text: shapeArabic(r.text) } : r));
}

const shown = (text: string, face: Face) => (face.upper ? text.toLocaleUpperCase("fr") : text);
const OPTIONS = { kerning: true };

export function widthOf(text: string, face: Face, size: number): number {
  return runs(shown(text, face), face).reduce(
    (w, r) => w + r.font.getAdvanceWidth(r.text, size, OPTIONS),
    0,
  );
}

/**
 * Écrit un tracé. Celui d'opentype.js rend « NaN » pour les nombres minuscules,
 * et le dessin de la ligne s'arrête là.
 */
function trace(commands: PathCommand[]): string {
  const n = (v: number) => String(Math.round(v * 10) / 10);
  return commands
    .map((c) => {
      switch (c.type) {
        case "M":
        case "L":
          return `${c.type}${n(c.x)} ${n(c.y)}`;
        case "Q":
          return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
        case "C":
          return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
        default:
          return "Z";
      }
    })
    .join("");
}

/** Le tracé d'une ligne ; `x` est son bord gauche, ou son milieu si `center`. */
export function linePath(
  text: string,
  face: Face,
  size: number,
  x: number,
  y: number,
  center = false,
): string {
  let at = center ? x - widthOf(text, face, size) / 2 : x;
  let d = "";
  for (const r of runs(shown(text, face), face)) {
    d += trace(r.font.getPath(r.text, at, y, size, OPTIONS).commands);
    at += r.font.getAdvanceWidth(r.text, size, OPTIONS);
  }
  return d;
}

function wrap(text: string, face: Face, size: number, width: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && widthOf(`${last} ${word}`, face, size) <= width)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

function shorten(text: string, face: Face, size: number, width: number): string {
  if (widthOf(text, face, size) <= width) return text;
  const chars = Array.from(text);
  while (chars.length > 1 && widthOf(`${chars.join("").trimEnd()}…`, face, size) > width)
    chars.pop();
  return `${chars.join("").trimEnd()}…`;
}

/** La plus grande taille où tout tient, puis les lignes à cette taille. */
export function fit(
  blocks: string[],
  face: Face,
  box: { max: number; min: number; width: number; lines: number },
): { size: number; lines: string[] } {
  let lines: string[] = [];
  for (let size = box.max; size >= box.min; size -= 2) {
    lines = blocks.flatMap((b) => wrap(b, face, size, box.width));
    // Deux lignes un peu plus petites valent mieux qu'une pile de mots.
    if (lines.length <= box.lines && lines.every((l) => widthOf(l, face, size) <= box.width))
      return { size, lines };
  }
  const kept = lines.slice(0, box.lines);
  if (lines.length > box.lines) kept[box.lines - 1] += "…";
  return { size: box.min, lines: kept.map((l) => shorten(l, face, box.min, box.width)) };
}
