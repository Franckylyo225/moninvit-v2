import type { Couple, ThemeId, TemplateId } from "./wedding-store";
import { findBodyFont, findTitleFont } from "./fonts";
import { PALETTES, inkFor, mutedInkFor, isHex, isPaletteId } from "./wedding-palette";
import { themeFamiliesFor } from "./event-family";
import { V2_THEME_DEFS, V2_THEME_IDS } from "./themes-v2";

export type BackgroundSlug = "ivoire" | "creme" | "blanc" | "gris";

export type ThemeFamilyId =
  | "classique"
  | "traditionnel"
  | "moderne"
  | "botanique"
  | "illustre"
  // Catalogue 2026-12 : nouvelles catégories, et « Classic » pour les anciens
  // thèmes encore utilisés par des événements.
  | "romantique"
  | "heritage"
  | "entreprise"
  | "oriental"
  | "anniversaire"
  | "bapteme"
  | "hommage"
  | "classic";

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

// Google Font families available (loaded in src/routes/__root.tsx)
const FONT_PLAYFAIR = '"Playfair Display", serif';
const FONT_CORMORANT = '"Cormorant Garamond", serif';
const FONT_INTER = '"Inter", sans-serif';
const FONT_TYPEWRITER = '"Special Elite", "Courier New", monospace';
const FONT_MARCELLUS = '"Marcellus", serif';
const FONT_AMIRI = '"Amiri", serif';

export const THEMES: Record<ThemeId, ThemeDef> = {
  // ---------- Classiques élégants ----------
  "rose-elegance": {
    slug: "rose-elegance",
    name: "Rose Élégance",
    family: "classique",
    mood: "Classique · Formel",
    fontHeading: FONT_PLAYFAIR,
    fontBody: FONT_INTER,
    defaultAccent: "#993556",
    defaultBg: "ivoire",
  },
  "ivoire-epure": {
    slug: "ivoire-epure",
    name: "Ivoire Épuré",
    family: "classique",
    mood: "Minimaliste · Éditorial",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#1A1A1A",
    defaultBg: "creme",
  },
  "or-antique": {
    slug: "or-antique",
    name: "Or Antique",
    family: "classique",
    mood: "Luxe · Vintage",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#A08234",
    defaultBg: "ivoire",
  },

  // ---------- Botaniques ----------
  "vert-sauge": {
    slug: "vert-sauge",
    name: "Vert Sauge",
    family: "botanique",
    mood: "Botanique · Méditerranéen",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#7A8471",
    defaultBg: "creme",
  },
  "jardin-sauvage": {
    slug: "jardin-sauvage",
    name: "Jardin Sauvage",
    family: "botanique",
    mood: "Bohème · Champêtre",
    fontHeading: FONT_PLAYFAIR,
    fontBody: FONT_INTER,
    defaultAccent: "#2D5F3F",
    defaultBg: "creme",
  },
  "terracotta-boheme": {
    slug: "terracotta-boheme",
    name: "Terracotta Bohème",
    family: "botanique",
    mood: "Bohème · Terreux",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#B45309",
    defaultBg: "ivoire",
  },

  // ---------- Héritage africain ----------
  "wax-dore": {
    slug: "wax-dore",
    name: "Wax Doré",
    family: "traditionnel",
    mood: "Culturel · Ivoirien",
    fontHeading: FONT_PLAYFAIR,
    fontBody: FONT_INTER,
    defaultAccent: "#B45309",
    defaultBg: "ivoire",
  },
  "kente-royal": {
    slug: "kente-royal",
    name: "Kente Royal",
    family: "traditionnel",
    mood: "Royal · Cérémoniel",
    fontHeading: FONT_PLAYFAIR,
    fontBody: FONT_INTER,
    defaultAccent: "#993556",
    defaultBg: "ivoire",
  },
  "sahel-dore": {
    slug: "sahel-dore",
    name: "Sahel Doré",
    family: "moderne",
    mood: "Afro-contemporain · Épuré",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#A08234",
    defaultBg: "creme",
  },

  // ---------- Modernes éditoriaux ----------
  "bleu-nuit": {
    slug: "bleu-nuit",
    name: "Bleu Nuit",
    family: "moderne",
    mood: "Éditorial · Soirée",
    fontHeading: FONT_PLAYFAIR,
    fontBody: FONT_INTER,
    defaultAccent: "#1E3A5F",
    defaultBg: "blanc",
  },
  manuscrit: {
    slug: "manuscrit",
    name: "Billet d'Envol",
    family: "moderne",
    mood: "Voyage · Embarquement",
    description:
      "Billet d'embarquement pour votre grand jour — esprit voyage, ticket vintage et clin d'œil aéroport chic.",
    dressLabel: "Chic voyageur : marine, blanc cassé, touches dorées",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#B8874A",
    defaultBg: "blanc",
    defaultBgHex: "#101a33",
    defaultText: "#f2eee1",
    deep: "#ffffff",
    onDeep: "#182238",
    muted: "rgba(242,238,225,0.65)",
  },
  monochrome: {
    slug: "monochrome",
    name: "Monochrome",
    family: "moderne",
    mood: "Brutaliste · Architectural",
    fontHeading: FONT_INTER,
    fontBody: FONT_INTER,
    defaultAccent: "#1A1A1A",
    defaultBg: "blanc",
  },

  // ---------- Illustrés ----------
  aquarelle: {
    slug: "aquarelle",
    name: "Aquarelle",
    family: "illustre",
    mood: "Peint · Romantique",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#C97B93",
    defaultBg: "creme",
  },
  confetti: {
    slug: "confetti",
    name: "Confetti",
    family: "illustre",
    mood: "Festif · Décomplexé",
    fontHeading: FONT_PLAYFAIR,
    fontBody: FONT_INTER,
    defaultAccent: "#E67E5C",
    defaultBg: "blanc",
  },
  "papier-kraft": {
    slug: "papier-kraft",
    name: "Papier Kraft",
    family: "illustre",
    mood: "Vintage · Postal",
    fontHeading: FONT_PLAYFAIR,
    fontBody: FONT_TYPEWRITER,
    defaultAccent: "#993556",
    defaultBg: "creme",
  },

  // ---------- Africains ----------
  "indigo-adinkra": {
    slug: "indigo-adinkra",
    name: "Indigo Adinkra",
    family: "traditionnel",
    mood: "Ancestral · Solennel",
    description: "Fond ivoire chaud, accents or, motif adinkra en profond indigo.",
    dressLabel: "Indigo, or et blanc cassé",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#c9a227",
    defaultBg: "ivoire",
    defaultBgHex: "#f4efe6",
    defaultText: "#241f1a",
    deep: "#1b2a4a",
    onDeep: "#f4efe6",
    muted: "rgba(36,31,26,0.62)",
  },
  "kente-souverain": {
    slug: "kente-souverain",
    name: "Kente Souverain",
    family: "traditionnel",
    mood: "Festif · Majestueux",
    description: "Bande kente colorée, fond blanc naturel, accent or.",
    dressLabel: "Pagne, or et émeraude",
    fontHeading: FONT_MARCELLUS,
    fontBody: FONT_INTER,
    defaultAccent: "#d4a017",
    defaultBg: "creme",
    defaultBgHex: "#f7f3e8",
    defaultText: "#14100e",
    deep: "#0a3d25",
    onDeep: "#faf6ee",
    muted: "rgba(20,16,14,0.6)",
    bandCss: "repeating-linear-gradient(90deg, #d4a017 0 8px, #0f5132 8px 16px, #14100e 16px 20px)",
  },
  "bogolan-bordeaux": {
    slug: "bogolan-bordeaux",
    name: "Bogolan Bordeaux",
    family: "traditionnel",
    mood: "Terreux · Chaleureux",
    description: "Fond lin crème, accent ocre doré, profondeur bordeaux.",
    dressLabel: "Terre cuite, ocre et crème",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#d08c34",
    defaultBg: "ivoire",
    defaultBgHex: "#f7efe3",
    defaultText: "#3b2317",
    deep: "#551523",
    onDeep: "#f9f0e4",
    muted: "rgba(59,35,23,0.62)",
    bandCss: "repeating-linear-gradient(90deg, #6b1e2e 0 14px, #d08c34 14px 20px)",
  },
  "wax-ivoire": {
    slug: "wax-ivoire",
    name: "Wax Ivoire",
    family: "traditionnel",
    mood: "Wax épuré · Élégant",
    description: "Fond ivoire, accent bronze, motif médaillon concentrique.",
    dressLabel: "Ivoire, camel et brun",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#b08d57",
    defaultBg: "ivoire",
    defaultBgHex: "#f2ece1",
    defaultText: "#33291e",
    deep: "#3a2718",
    onDeep: "#f7f2ea",
    muted: "rgba(51,41,30,0.6)",
  },
  "nuit-ebene": {
    slug: "nuit-ebene",
    name: "Nuit d'Ébène",
    family: "moderne",
    mood: "Luxe · Nocturne",
    description: "Fond ivoire, profondeur charbon intense, accent or lumineux.",
    dressLabel: "Noir, or et blanc cassé",
    fontHeading: FONT_MARCELLUS,
    fontBody: FONT_INTER,
    defaultAccent: "#c9a227",
    defaultBg: "ivoire",
    defaultBgHex: "#f3efe6",
    defaultText: "#1a1714",
    deep: "#14100e",
    onDeep: "#f3efe6",
    muted: "rgba(26,23,20,0.6)",
  },

  // ---------- Orientaux ----------
  "zellige-emeraude": {
    slug: "zellige-emeraude",
    name: "Zellige Émeraude",
    family: "classique",
    mood: "Zellige · Andalou",
    description: "Fond ivoire doux, émeraude forêt, accent champagne doré.",
    dressLabel: "Vert émeraude, ivoire et or",
    fontHeading: FONT_AMIRI,
    fontBody: FONT_INTER,
    defaultAccent: "#d9b16b",
    defaultBg: "ivoire",
    defaultBgHex: "#f2ece0",
    defaultText: "#1d2a26",
    deep: "#0b4a3f",
    onDeep: "#f5f0e6",
    muted: "rgba(29,42,38,0.6)",
  },
  "mashrabiya-sable": {
    slug: "mashrabiya-sable",
    name: "Mashrabiya Sable",
    family: "illustre",
    mood: "Oriental · Épuré",
    description: "Fond sable chaud, accent terracotta doré, treillis ajouré.",
    dressLabel: "Sable, caramel et bronze",
    fontHeading: FONT_AMIRI,
    fontBody: FONT_INTER,
    defaultAccent: "#b98b6e",
    defaultBg: "ivoire",
    defaultBgHex: "#ece0cc",
    defaultText: "#4a3c2f",
    deep: "#34261b",
    onDeep: "#f7f0e4",
    muted: "rgba(74,60,47,0.6)",
  },
  "arabesque-bordeaux": {
    slug: "arabesque-bordeaux",
    name: "Arabesque Bordeaux",
    family: "classique",
    mood: "Arabesque · Classique",
    description: "Fond lin, profondeur prune intense, accent or antique.",
    dressLabel: "Bordeaux, ivoire et or",
    fontHeading: FONT_AMIRI,
    fontBody: FONT_INTER,
    defaultAccent: "#b98a3e",
    defaultBg: "ivoire",
    defaultBgHex: "#f3e9dc",
    defaultText: "#33212a",
    deep: "#4a1220",
    onDeep: "#f3e9dc",
    muted: "rgba(51,33,42,0.6)",
  },
  "nacre-girih": {
    slug: "nacre-girih",
    name: "Nacre & Girih",
    family: "classique",
    mood: "Géométrie · Élégance",
    description: "Fond écru, profondeur brun nuit, accent or doux.",
    dressLabel: "Nacre, or et brun profond",
    fontHeading: FONT_AMIRI,
    fontBody: FONT_INTER,
    defaultAccent: "#b3934f",
    defaultBg: "creme",
    defaultBgHex: "#f4f0e7",
    defaultText: "#2b2620",
    deep: "#2e281f",
    onDeep: "#f7f2e6",
    muted: "rgba(43,38,32,0.6)",
  },
  "calligraphie-nuit": {
    slug: "calligraphie-nuit",
    name: "Calligraphie Nuit",
    family: "moderne",
    mood: "Calligraphique · Pur",
    description: "Fond ivoire, profondeur noir absolu, accent champagne.",
    dressLabel: "Noir, champagne et ivoire",
    fontHeading: FONT_AMIRI,
    fontBody: FONT_INTER,
    defaultAccent: "#c9a05a",
    defaultBg: "creme",
    defaultBgHex: "#f7f4ee",
    defaultText: "#1a1a1a",
    deep: "#121212",
    onDeep: "#f7f4ee",
    muted: "rgba(26,26,26,0.6)",
  },

  // ---------- Botanique (nouveaux) ----------
  "mangrove-emeraude": {
    slug: "mangrove-emeraude",
    name: "Mangrove Émeraude",
    family: "botanique",
    mood: "Botanique · Profond",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#1F5C4A",
    defaultBg: "creme",
  },
  "frangipanier-blush": {
    slug: "frangipanier-blush",
    name: "Frangipanier Blush",
    family: "botanique",
    mood: "Floral · Tropical",
    fontHeading: FONT_PLAYFAIR,
    fontBody: FONT_INTER,
    defaultAccent: "#E0836B",
    defaultBg: "ivoire",
  },
  bougainvillier: {
    slug: "bougainvillier",
    name: "Bougainvillier",
    family: "botanique",
    mood: "Bohème · Vibrant",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#B8336A",
    defaultBg: "ivoire",
  },

  // ---------- Illustré (nouveaux) ----------
  "encre-aquarelle": {
    slug: "encre-aquarelle",
    name: "Encre Aquarelle",
    family: "illustre",
    mood: "Peint · Contrasté",
    fontHeading: FONT_CORMORANT,
    fontBody: FONT_INTER,
    defaultAccent: "#3B4C7A",
    defaultBg: "creme",
  },
  "carnaval-dore": {
    slug: "carnaval-dore",
    name: "Carnaval Doré",
    family: "illustre",
    mood: "Festif · Précieux",
    fontHeading: FONT_PLAYFAIR,
    fontBody: FONT_INTER,
    defaultAccent: "#7B4B94",
    defaultBg: "blanc",
  },
  ...V2_THEME_DEFS,
};

/**
 * Anciens thèmes gardés dans la catégorie « Classic » : seulement ceux qu'au
 * moins un événement utilise (relevé du 2026-12-12). Les autres ne sont plus
 * proposés, mais restent affichables si une page les porte encore.
 */
export const CLASSIC_THEMES: ThemeId[] = [
  "rose-elegance",
  "ivoire-epure",
  "or-antique",
  "vert-sauge",
  "jardin-sauvage",
  "terracotta-boheme",
  "wax-dore",
  "kente-royal",
  "sahel-dore",
  "bleu-nuit",
  "manuscrit",
  "monochrome",
  "aquarelle",
  "confetti",
  "indigo-adinkra",
  "kente-souverain",
  "bogolan-bordeaux",
  "wax-ivoire",
  "nuit-ebene",
  "zellige-emeraude",
  "mashrabiya-sable",
  "arabesque-bordeaux",
  "nacre-girih",
  "calligraphie-nuit",
];

export const THEME_ORDER: ThemeId[] = [...V2_THEME_IDS, ...CLASSIC_THEMES];

export interface ThemeFamilyDef {
  id: ThemeFamilyId;
  label: string;
  themes: ThemeId[];
}

const v2In = (f: ThemeFamilyId) => V2_THEME_IDS.filter((id) => V2_THEME_DEFS[id].family === f);

export const THEME_FAMILIES: ThemeFamilyDef[] = [
  { id: "romantique", label: "Romantique", themes: v2In("romantique") },
  { id: "heritage", label: "Héritage africain", themes: v2In("heritage") },
  { id: "moderne", label: "Moderne", themes: v2In("moderne") },
  { id: "oriental", label: "Nikah et oriental", themes: v2In("oriental") },
  { id: "entreprise", label: "Entreprise", themes: v2In("entreprise") },
  { id: "anniversaire", label: "Anniversaire", themes: v2In("anniversaire") },
  { id: "bapteme", label: "Baptême", themes: v2In("bapteme") },
  { id: "hommage", label: "Hommage", themes: v2In("hommage") },
  { id: "classic", label: "Classic", themes: CLASSIC_THEMES },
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

// ---- Mapping theme → template component (Phase 2) ----
//
// Les 5 templates existants sont ré-affectés selon leur "registre visuel",
// pas leur nom historique. Chaque thème est classé dans un registre puis
// mappé sur le template qui l'incarne le mieux, en attendant que la Phase 3
// livre un design dédié par thème.
//
// Registres → template :
//   • "warm-classic"   → terracotta      (chaleureux, ivoire/brique, classique)
//   • "editorial-dark" → noir-minimal    (minimal, éditorial, typographique)
//   • "botanical"      → botanique-dore  (végétal, doré, feuillages)
//   • "painted"        → tropical        (illustré, peint, exubérant)
//                        ⚠ tropical est ici REPURPOSÉ : on n'utilise plus
//                        son imaginaire palmiers/exotique mais uniquement
//                        sa capacité à porter des thèmes illustrés et
//                        colorés (aquarelle, confetti). Aucune icône
//                        tropicale ne sera exposée à l'utilisateur.
//   • "ornamental"     → art-deco        (ornements géométriques, luxe)
//                        ⚠ art-deco est REPURPOSÉ comme socle "ornemental
//                        / géométrique / doré" pour porter les thèmes
//                        héritage (wax, kente) et les vintage luxueux
//                        (or antique). Les motifs déco génériques sont
//                        neutralisés par les tokens de thème (accent,
//                        typo, fond) jusqu'à leur design dédié en Phase 3.
export const THEME_TO_TEMPLATE: Record<ThemeId, TemplateId> = {
  // Classiques
  "rose-elegance": "terracotta", // warm-classic
  "ivoire-epure": "noir-minimal", // editorial-dark (minimal éditorial)
  "or-antique": "art-deco", // ornamental (luxe vintage doré)

  // Botaniques
  "vert-sauge": "botanique-dore", // botanical
  "jardin-sauvage": "botanique-dore", // botanical
  "terracotta-boheme": "terracotta", // warm-classic

  // Héritage africain
  "wax-dore": "art-deco", // ornamental (motifs wax, or)
  "kente-royal": "art-deco", // ornamental (royal, géométrique)
  "sahel-dore": "botanique-dore", // botanical (afro-contemporain épuré)

  // Modernes éditoriaux
  "bleu-nuit": "noir-minimal", // editorial-dark
  manuscrit: "noir-minimal", // editorial-dark (magazine)
  monochrome: "noir-minimal", // editorial-dark (brutaliste)

  // Illustrés
  aquarelle: "tropical", // painted (peint, romantique)
  confetti: "tropical", // painted (festif, illustré)
  "papier-kraft": "terracotta", // warm-classic (vintage postal chaleureux)

  // Africains (Phase 4)
  "indigo-adinkra": "art-deco", // ornamental
  "kente-souverain": "art-deco", // ornamental
  "bogolan-bordeaux": "terracotta", // warm-classic
  "wax-ivoire": "art-deco", // ornamental
  "nuit-ebene": "noir-minimal", // editorial-dark

  // Orientaux (Phase 4)
  "zellige-emeraude": "art-deco",
  "mashrabiya-sable": "terracotta",
  "arabesque-bordeaux": "art-deco",
  "nacre-girih": "art-deco",
  "calligraphie-nuit": "noir-minimal",

  // Botanique / Illustré (nouveaux, Phase 3 directe — jamais atteints via ce repli)
  "mangrove-emeraude": "botanique-dore",
  "frangipanier-blush": "botanique-dore",
  bougainvillier: "terracotta",
  "encre-aquarelle": "tropical",
  "carnaval-dore": "tropical",
  ...(Object.fromEntries(V2_THEME_IDS.map((id) => [id, "terracotta"])) as Record<(typeof V2_THEME_IDS)[number], TemplateId>),
};

// Répartition résultante (15 thèmes / 5 templates) :
//   terracotta      : 3  (rose-elegance, terracotta-boheme, papier-kraft)
//   noir-minimal    : 4  (ivoire-epure, bleu-nuit, manuscrit, monochrome)
//   botanique-dore  : 3  (vert-sauge, jardin-sauvage, sahel-dore)
//   tropical        : 2  (aquarelle, confetti)
//   art-deco        : 3  (or-antique, wax-dore, kente-royal)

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

export function templateForTheme(theme: ThemeId): TemplateId {
  return THEME_TO_TEMPLATE[theme] ?? "terracotta";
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
