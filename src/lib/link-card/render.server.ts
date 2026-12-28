/**
 * Dessine la carte d'un lien d'invitation : un SVG de 1200 × 630, puis un JPEG.
 *
 * Les photos sont recadrées avant d'y entrer, et les lettres y sont tracées :
 * le résultat est le même sur tous les serveurs.
 */
import sharp from "sharp";
import { decor, frame, type Box } from "./decor.server";
import { loadFont } from "./fonts.server";
import { fit, linePath, printable, widthOf, type Face } from "./text.server";
import { isDark, legible, mix } from "./color";
import { cardTheme, type CardTheme } from "./themes";
import type { CardContent } from "./model";
import { contrastRatio, isHex } from "@/lib/wedding-palette";

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

/** Taille des noms : les polices larges ou très encrées en demandent moins. */
const MAX_SIZE: Record<string, number> = {
  pinyon: 130,
  vibes: 124,
  allura: 150,
  brush: 140,
  unbounded: 84,
  syne: 84,
  "cinzel-deco": 88,
  cinzel: 88,
  archivo: 118,
  bebas: 150,
  "jakarta-xb": 88,
  grotesk: 96,
  manrope: 92,
  "fraunces-xb": 96,
  josefin: 88,
  "inter-xb": 110,
};
const SCRIPTS = new Set(["pinyon", "vibes", "allura", "brush"]);

async function face(id: string, more: Partial<Face> = {}): Promise<Face> {
  const [font, ...fallbacks] = await Promise.all([id, "jost", "noto", "arabe"].map(loadFont));
  return { font, fallbacks, ...more };
}

const ink = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;

/** La photo recadrée sur la zone utile, en JPEG prêt à inclure. */
async function crop(photo: Buffer, box: Box, mono = false): Promise<string> {
  const w = Math.round(box.w);
  const h = Math.round(box.h);
  const upright = await sharp(photo, { limitInputPixels: 60_000_000, failOn: "none" })
    .rotate()
    .resize(w * 2, h * 2, { fit: "outside", withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });
  const { width, height } = upright.info;
  let image = sharp(upright.data);
  if (width / height < w / h) {
    // Photo plus haute que le cadre : on coupe surtout en bas, les visages sont en haut.
    const keep = Math.min(height, Math.round((width * h) / w));
    image = image
      .extract({ left: 0, top: Math.round((height - keep) * 0.2), width, height: keep })
      .resize(w, h, { fit: "cover" });
  } else {
    // Photo plus large : toute la hauteur reste, centrée sur ce qui attire l'œil.
    image = image.resize(w, h, { fit: "cover", position: sharp.strategy.attention });
  }
  image = image.flatten({ background: "#EFE9E3" });
  if (mono) image = image.grayscale();
  const jpeg = await image.jpeg({ quality: 88 }).toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

const picture = (uri: string, b: Box, clip: string) =>
  `<image href="${uri}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" preserveAspectRatio="none" clip-path="url(#${clip})"/>`;

/** L'accent choisi par l'organisateur, s'il se voit sur le fond du thème. */
function dressed(theme: CardTheme, accent: string | null): CardTheme {
  const t = { ...theme };
  if (isHex(accent) && contrastRatio(accent, t.bg) >= 2.4) t.accent = accent;
  t.name = legible(t.name, t.bg, 3);
  t.sub = legible(t.sub, t.bg, 3.4);
  return t;
}

async function textColumn(c: CardContent, t: CardTheme, photo: boolean): Promise<string> {
  const names = await face(t.nameFont, { upper: t.upper });
  const script = SCRIPTS.has(t.kickerFont);
  const kick = await face(t.kickerFont);
  const body = await face("jost");
  const thanks = c.kind === "merci";
  // Les tirages penchés de la carte « merci » débordent un peu vers le texte.
  const [x, width] = photo ? [84, thanks ? 480 : t.frame === "fade" ? 520 : 536] : [600, 900];
  const center = !photo;

  const kickText = printable(
    c.kind === "carte" && t.kicker && c.family === "mariage" ? t.kicker : c.kicker,
  );
  const kickMax = thanks ? (script ? 104 : 76) : script ? 64 : 42;
  const kicker = fit([kickText], kick, { max: kickMax, min: 26, width, lines: 1 });
  const one = center && c.names.length > 1 ? [c.names.join(" ")] : c.names;
  const max = (MAX_SIZE[t.nameFont] ?? 108) * (thanks ? 0.74 : 1);
  const titled = (top: number) =>
    fit(one.map(printable), names, { max: top, min: 40, width, lines: thanks ? 2 : 3 });
  let title = titled(max);
  // Trois lignes dans une police étroite sortiraient de la carte par le haut.
  if (title.lines.length > 2 && title.size > 108) title = titled(108);
  const tag = printable(c.tag);
  const lines = c.lines
    .map(printable)
    .flatMap((l) => fit([l], body, { max: 34, min: 26, width, lines: 1 }).lines);

  const lead = title.size * (SCRIPTS.has(t.nameFont) ? 0.94 : 1.02);
  // Les boucles d'Allura descendent très bas : un peu d'air avant la date.
  const tail = t.nameFont === "allura" ? title.size * 0.2 : 0;
  const height =
    kicker.size +
    24 +
    title.lines.length * lead +
    tail +
    (tag ? 86 : 0) +
    (lines.length ? 24 + lines.length * 45 : 0);
  let y = (CARD_HEIGHT - height) / 2;
  let out = "";
  y += kicker.size * 0.8;
  out += ink(
    linePath(kicker.lines[0] ?? "", kick, kicker.size, x, y, center),
    legible(t.accent, t.bg, 3),
  );
  if (kickText) y += kicker.size * 0.2 + 24;
  for (const l of title.lines) {
    out += ink(linePath(l, names, title.size, x, y + title.size * 0.8, center), t.name);
    y += lead;
  }
  y += tail;
  if (tag) {
    const small = await face(
      t.nameFont === "archivo" || t.nameFont === "unbounded" ? t.nameFont : "jakarta",
    );
    const size = fit([tag], small, { max: 34, min: 22, width: width - 56, lines: 1 });
    const w = widthOf(size.lines[0], small, size.size) + 56;
    const left = center ? x - w / 2 : x;
    out += `<rect x="${left}" y="${y + 12}" width="${w}" height="62" rx="31" fill="${t.accent}"/>`;
    out += ink(
      linePath(size.lines[0], small, size.size, left + 28, y + 43 + size.size * 0.35),
      contrastRatio(t.bg, t.accent) >= 4.5 ? t.bg : legible(t.bg, t.accent, 4.5),
    );
    y += 86;
  }
  y += lines.length ? 24 : 0;
  for (const l of lines) {
    out += ink(linePath(l, body, 34, x, y + 32, center), t.sub);
    y += 45;
  }
  return out;
}

async function card(c: CardContent, t: CardTheme, photo: Buffer | null): Promise<string> {
  const layers = decor(t.decor, t, !!photo);
  let middle = "";
  let defs = layers.defs ?? "";
  if (photo) {
    const f = frame(t.frame);
    defs += `<clipPath id="cadre"><path d="${f.d}"/></clipPath>`;
    const uri = await crop(photo, f.box, t.mono);
    const plain = picture(uri, f.box, "cadre");
    if (t.frame === "fade") {
      defs += `<linearGradient id="fondu"><stop offset="0" stop-color="${t.bg}"/><stop offset=".12" stop-color="${t.bg}" stop-opacity=".8"/><stop offset=".36" stop-color="${t.bg}" stop-opacity="0"/></linearGradient>`;
      middle = `${plain}<rect x="519" width="682" height="630" fill="url(#fondu)"/>`;
    } else {
      const thick = t.frame === "tilt" || t.frame === "round" ? 9 : 6;
      const edge = `<path d="${f.d}" fill="none" stroke="${t.accent}" stroke-width="${thick}"/>`;
      const halo =
        t.frame === "tilt" || t.frame === "round" || t.decor === "suns" || t.decor === "laurel"
          ? ""
          : `<path d="${frame(t.frame, 13).d}" fill="none" stroke="${t.accent}" stroke-width="2" opacity=".7"/>`;
      middle = `<g transform="rotate(${f.turn} 890 315)">${halo}${plain}${edge}</g>`;
    }
  }
  return (
    `<defs>${defs}</defs><rect width="1200" height="630" fill="${t.bg}"/>` +
    (layers.back ?? "") +
    middle +
    (layers.front ?? "") +
    (await textColumn(c, t, !!photo))
  );
}

/** Le fond du décor, sans le bouquet que l'enveloppe ou les photos cacheraient. */
const withoutBouquet = (back = "") => back.replace(/<g transform="translate\(600 590\).*$/s, "");

async function envelope(c: CardContent, t: CardTheme): Promise<string> {
  const layers = decor(t.decor === "lily" || t.decor === "palms" ? "none" : t.decor, t, false);
  const dark = isDark(t.bg);
  const table = dark ? t.bg : mix(t.bg, t.accent, 0.2);
  const paper = dark ? mix("#FFFFFF", t.accent, 0.1) : mix(t.bg, "#FFFFFF", 0.82);
  // Le cachet et l'écriture : la couleur forte du thème, sur un papier clair.
  const strong = (c: string) =>
    contrastRatio(c, "#FFFFFF") >= 4 && contrastRatio(c, "#FFFFFF") < 13;
  let wax = dark ? mix(t.bg, "#FFFFFF", 0.06) : ([t.accent, t.name].find(strong) ?? t.bg);
  while (contrastRatio(wax, "#FFFFFF") < 4.5) wax = mix(wax, "#000000", 0.12);
  const flap = mix(paper, wax, 0.1);
  const fold = mix(paper, wax, 0.24);
  const written = legible(dark ? t.bg : isDark(t.name) ? t.name : wax, paper, 6);

  const hand = await face(
    SCRIPTS.has(t.kickerFont)
      ? t.kickerFont
      : SCRIPTS.has(t.nameFont)
        ? t.nameFont
        : t.kickerFont === "jost" || t.kickerFont === "jakarta"
          ? t.nameFont
          : t.kickerFont,
  );
  const body = await face("jost");
  const seal = await face(SCRIPTS.has(t.nameFont) ? "cormorant" : t.nameFont, { upper: true });
  const name = fit([printable(c.names[0])], hand, { max: 92, min: 40, width: 640, lines: 1 });
  const mark = fit([c.initials || "M"], seal, { max: 48, min: 20, width: 92, lines: 1 });

  return (
    `<defs>${layers.defs ?? ""}<radialGradient id="cire" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${mix(wax, "#FFFFFF", 0.26)}"/><stop offset=".8" stop-color="${wax}"/></radialGradient><filter id="ombre" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="20" stdDeviation="18" flood-color="#000" flood-opacity=".26"/></filter></defs>` +
    `<rect width="1200" height="630" fill="${table}"/>${withoutBouquet(layers.back)}` +
    `<g transform="translate(140 56)"><rect width="920" height="526" rx="16" fill="${paper}" filter="url(#ombre)"/>` +
    `<path d="M4 512L386 236M916 512L534 236" stroke="${fold}" stroke-width="3" fill="none"/>` +
    `<path d="M10 2H910Q916 6 910 11L492 262Q460 281 428 262L10 11Q4 6 10 2Z" fill="${flap}" stroke="${fold}" stroke-width="3"/></g>` +
    `<circle cx="600" cy="322" r="72" fill="#000" opacity=".16" transform="translate(0 6)"/><circle cx="600" cy="318" r="70" fill="url(#cire)"/><circle cx="600" cy="318" r="58" fill="none" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="3"/>` +
    ink(linePath(mark.lines[0], seal, mark.size, 600, 318 + mark.size * 0.34, true), "#FFFFFF") +
    ink(linePath("Pour", body, 30, 600, 436, true), legible(mix(written, paper, 0.3), paper, 4.5)) +
    ink(linePath(name.lines[0], hand, name.size, 600, 474 + name.size * 0.52, true), written)
  );
}

async function thanks(c: CardContent, t: CardTheme, photos: Buffer[]): Promise<string> {
  const layers = decor(
    t.decor === "palms" || t.decor === "lily" ? "none" : t.decor,
    t,
    false,
    photos.length > 0,
  );
  const back = withoutBouquet(layers.back);
  const spots: [Box, number][] =
    photos.length > 1
      ? [
          [{ x: 640, y: 186, w: 270, h: 292 }, -9],
          [{ x: 850, y: 72, w: 270, h: 292 }, 6],
        ]
      : [[{ x: 746, y: 96, w: 330, h: 356 }, 5]];
  let pictures = "";
  let defs = "";
  const uris = await Promise.all(photos.slice(0, 2).map((p, i) => crop(p, spots[i][0], t.mono)));
  uris.forEach((uri, i) => {
    const [b, turn] = spots[i];
    defs += `<clipPath id="tirage${i}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}"/></clipPath>`;
    pictures += `<g transform="rotate(${turn} ${b.x + b.w / 2} ${b.y + b.h / 2})"><rect x="${b.x - 15}" y="${b.y - 15}" width="${b.w + 30}" height="${b.h + 66}" rx="3" fill="#FFFFFF" filter="url(#ombre)"/>${picture(uri, b, `tirage${i}`)}</g>`;
  });
  return (
    `<defs>${layers.defs ?? ""}${defs}<filter id="ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#000" flood-opacity=".32"/></filter></defs>` +
    `<rect width="1200" height="630" fill="${t.bg}"/>${photos.length ? back : (layers.back ?? "")}${pictures}` +
    (t.decor === "corners" ? (layers.front ?? "") : "") +
    (await textColumn(c, t, photos.length > 0))
  );
}

/** Le JPEG de la carte. `photos` : dans l'ordre de `content.photos`, sans celles qui manquent. */
export async function renderCard(c: CardContent, photos: Buffer[]): Promise<Buffer> {
  const t = dressed(cardTheme(c.theme, c.family), c.accent);
  const inside =
    c.kind === "enveloppe"
      ? await envelope(c, t)
      : c.kind === "merci"
        ? await thanks(c, { ...t, frame: "square" }, photos)
        : await card(c, t, photos[0] ?? null);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">${inside}</svg>`;
  return sharp(Buffer.from(svg))
    .flatten({ background: t.bg })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
}
