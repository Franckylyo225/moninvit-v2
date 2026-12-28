import type { Couple, ThemeId, TemplateId } from "./wedding-store";
import { findBodyFont, findTitleFont } from "./fonts";
import { PALETTES, inkFor, mutedInkFor, isHex, isPaletteId } from "./wedding-palette";
import { themeFamiliesFor } from "./event-family";
import { V2_THEME_DEFS, V2_THEME_IDS } from "./themes-v2";

export type BackgroundSlug = "ivoire" | "creme" | "blanc" | "gris";

export type ThemeFamilyId =
  | "romantique"
  | "jardin"
  | "heritage"
  | "moderne"
  | "papier"
  | "entreprise"
  | "oriental"
  | "anniversaire"
  | "bapteme"
  | "gala"
  | "hommage";

export interface ThemeDef {
  slug: ThemeId;
  name: string;
  family: ThemeFamilyId;
  /** Familles d'événements qui peuvent choisir ce thème ; toutes si absent. */
  eventFamilies?: string[];
  mood: string;
  fontHeading: string;
  fontBody: string;
  defaultAccent: string;
  defaultBg: BackgroundSlug;
  /** Exact background hex (overrides defaultBg when present). */
  defaultBgHex?: string;
  /** Main text colour when the couple has not overridden it. */
  defaultText?: string;
  /** Deep/contrast colour used for bands, overlays and ornaments. */
  deep?: string;
  /** Foreground colour on top of `deep`. */
  onDeep?: string;
  /** Secondary/muted text colour. */
  muted?: string;
  /** Short marketing description. */
  description?: string;
  /** Dress code suggestion shown in the theme picker. */
  dressLabel?: string;
  /** Decorative hero band (CSS background shorthand). */
  bandCss?: string;
}

export const THEMES: Record<ThemeId, ThemeDef> = {
  ...V2_THEME_DEFS,
};

export const THEME_ORDER: readonly ThemeId[] = V2_THEME_IDS;

export interface ThemeFamilyDef {
  id: ThemeFamilyId;
  label: string;
  themes: ThemeId[];
}

const v2In = (f: ThemeFamilyId) => V2_THEME_IDS.filter((id) => V2_THEME_DEFS[id].family === f);

export const THEME_FAMILIES: ThemeFamilyDef[] = [
  { id: "romantique", label: "Romantique", themes: v2In("romantique") },
  { id: "jardin", label: "Jardin", themes: v2In("jardin") },
  { id: "heritage", label: "Héritage africain", themes: v2In("heritage") },
  { id: "moderne", label: "Moderne", themes: v2In("moderne") },
  { id: "oriental", label: "Nikah et oriental", themes: v2In("oriental") },
  { id: "papier", label: "Papier et fête", themes: v2In("papier") },
  { id: "entreprise", label: "Entreprise", themes: v2In("entreprise") },
  { id: "gala", label: "Gala et soirée", themes: v2In("gala") },
  { id: "anniversaire", label: "Anniversaire", themes: v2In("anniversaire") },
  { id: "bapteme", label: "Baptême", themes: v2In("bapteme") },
  { id: "hommage", label: "Hommage", themes: v2In("hommage") },
];

/** Catégorie du catalogue où le thème est rangé. */
export function catalogFamilyOf(id: ThemeId): ThemeFamilyId | null {
  return THEME_FAMILIES.find((f) => f.themes.includes(id))?.id ?? null;
}

/** Le thème peut-il être proposé à un événement de cette famille ? */
export function themeFitsFamily(id: ThemeId, family: string | null | undefined): boolean {
  const fams = THEMES[id]?.eventFamilies;
  if (!fams || !family) return true;
  return themeFamiliesFor(family).some((f) => fams.includes(f));
}

export interface AccentDef {
  name: string;
  hex: string;
}

export const ACCENTS: AccentDef[] = [
  { name: "Bordeaux", hex: "#993556" },
  { name: "Rose poudré", hex: "#C97B93" },
  { name: "Corail", hex: "#E67E5C" },
  { name: "Terracotta", hex: "#B45309" },
  { name: "Or antique", hex: "#A08234" },
  { name: "Vert sauge", hex: "#7A8471" },
  { name: "Vert forêt", hex: "#2D5F3F" },
  { name: "Bleu nuit", hex: "#1E3A5F" },
  { name: "Bleu poudré", hex: "#7DA0BF" },
  { name: "Lavande", hex: "#8B7DAC" },
  { name: "Noir profond", hex: "#1A1A1A" },
  { name: "Prune", hex: "#5C2B4A" },
];

export const ACCENT_HEX_SET = new Set(ACCENTS.map((a) => a.hex.toLowerCase()));

export interface BackgroundDef {
  slug: BackgroundSlug;
  name: string;
  hex: string;
}

export const BACKGROUNDS: BackgroundDef[] = [
  { slug: "ivoire", name: "Ivoire", hex: "#F5EFE7" },
  { slug: "creme", name: "Crème", hex: "#FAF8F3" },
  { slug: "blanc", name: "Blanc", hex: "#FFFFFF" },
  { slug: "gris", name: "Gris doux", hex: "#F3F4F6" },
];

export const BG_SLUGS = new Set<BackgroundSlug>(["ivoire", "creme", "blanc", "gris"]);

const BG_HEX: Record<BackgroundSlug, string> = {
  ivoire: "#F5EFE7",
  creme: "#FAF8F3",
  blanc: "#FFFFFF",
  gris: "#F3F4F6",
};

export interface ResolvedTheme {
  themeSlug: ThemeId;
  bg: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  surface: string;
  fontHeading: string;
  fontBody: string;
  deep: string;
  onDeep: string;
  /** Metal for rules, frames and filigree. Never carries text. */
  ornament: string;
}

export function resolveTheme(
  couple: Pick<
    Couple,
    | "theme"
    | "palette"
    | "accentColor"
    | "backgroundBase"
    | "accent"
    | "secondaryColor"
    | "ornamentColor"
    | "textColor"
    | "customFontTitle"
    | "customFontBody"
  >,
): ResolvedTheme {
  const themeSlug: ThemeId = THEMES[couple.theme] ? couple.theme : "rose-elegance";
  const theme = THEMES[themeSlug];

  // A palette, when chosen, supplies colour; the theme keeps layout, fonts and
  // ornaments. Weddings created before palettes existed have none, and fall
  // back to their theme exactly as before.
  const palette = isPaletteId(couple.palette) ? PALETTES[couple.palette] : null;

  const rawBg = couple.backgroundBase;
  let bg: string;
  if (isHex(rawBg)) {
    bg = rawBg;
  } else if (isValidBgSlug(rawBg)) {
    bg = BG_HEX[rawBg];
  } else {
    bg = palette?.bg ?? theme.defaultBgHex ?? BG_HEX[theme.defaultBg];
  }

  const accent = isHex(couple.accentColor)
    ? couple.accentColor
    : isHex(couple.accent)
      ? couple.accent
      : (palette?.accent ?? theme.defaultAccent);

  const customText = isHex(couple.textColor) ? couple.textColor : null;

  const deep = isHex(couple.secondaryColor)
    ? couple.secondaryColor
    : (palette?.deep ?? theme.deep ?? customText ?? theme.defaultText ?? "#1A1A1A");

  const ornament = isHex(couple.ornamentColor)
    ? couple.ornamentColor
    : (palette?.ornament ?? accent);

  // Under a palette the ink is derived from the background, so the hierarchy
  // between primary and secondary text survives a custom text colour. Without
  // a palette the legacy behaviour is kept so published pages do not shift.
  const textPrimary = customText ?? (palette ? inkFor(bg) : (theme.defaultText ?? "#1A1A1A"));
  const textSecondary = palette ? mutedInkFor(bg) : (customText ?? theme.muted ?? "#6B6B6B");

  return {
    themeSlug,
    bg,
    accent,
    textPrimary,
    textSecondary,
    border: "rgba(0,0,0,0.08)",
    surface: "#FFFFFF",
    fontHeading: findTitleFont(couple.customFontTitle)?.family ?? theme.fontHeading,
    fontBody: findBodyFont(couple.customFontBody)?.family ?? theme.fontBody,
    deep,
    onDeep: palette ? inkFor(deep) : (theme.onDeep ?? "#FFFFFF"),
    ornament,
  };
}

export function themeCssVars(r: ResolvedTheme): Record<string, string> {
  return {
    "--wedding-bg": r.bg,
    "--wedding-accent": r.accent,
    "--wedding-text-primary": r.textPrimary,
    "--wedding-text-secondary": r.textSecondary,
    "--wedding-border": r.border,
    "--wedding-surface": r.surface,
    "--wedding-font-heading": r.fontHeading,
    "--wedding-font-body": r.fontBody,
    "--wedding-deep": r.deep,
    "--wedding-on-deep": r.onDeep,
    "--wedding-ornament": r.ornament,
  };
}

export function applyThemeVars(root: HTMLElement, r: ResolvedTheme) {
  const vars = themeCssVars(r);
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
}

export function themeCssString(r: ResolvedTheme): string {
  const vars = themeCssVars(r);
  return Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
}

export function isValidAccentHex(hex: string | null | undefined): boolean {
  if (!hex) return false;
  return ACCENT_HEX_SET.has(hex.toLowerCase());
}

export function isValidBgSlug(s: string | null | undefined): s is BackgroundSlug {
  return !!s && BG_SLUGS.has(s as BackgroundSlug);
}
