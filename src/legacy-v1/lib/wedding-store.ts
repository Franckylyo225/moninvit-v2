// Types et petites fonctions de la V1 dont ses pages d'invitation ont besoin.
import type { PaletteId } from "./wedding-palette";
import type {
  StoryLayout,
  StoryPhotoShape,
  StoryStep,
} from "@/legacy-v1/components/public/StoryTimeline";

export type CeremonyType =
  | "dot"
  | "civil"
  | "religieux"
  | "benediction"
  | "traditionnel"
  | "dejeuner"
  | "diner"
  | "anniversaire"
  | "fiancailles"
  | "autre";

export type TemplateId = "terracotta" | "noir-minimal" | "botanique-dore" | "tropical" | "art-deco";

export type ThemeId =
  // Classiques élégants
  | "rose-elegance"
  | "ivoire-epure"
  | "or-antique"
  // Botaniques
  | "vert-sauge"
  | "jardin-sauvage"
  | "terracotta-boheme"
  // Héritage africain
  | "wax-dore"
  | "kente-royal"
  | "sahel-dore"
  // Modernes éditoriaux
  | "bleu-nuit"
  | "manuscrit"
  | "monochrome"
  // Illustrés
  | "aquarelle"
  | "confetti"
  | "papier-kraft"
  // Africains
  | "indigo-adinkra"
  | "kente-souverain"
  | "bogolan-bordeaux"
  | "wax-ivoire"
  | "nuit-ebene"
  // Orientaux
  | "zellige-emeraude"
  | "mashrabiya-sable"
  | "arabesque-bordeaux"
  | "nacre-girih"
  | "calligraphie-nuit"
  // Botanique / Illustré (nouveaux)
  | "mangrove-emeraude"
  | "frangipanier-blush"
  | "bougainvillier"
  | "encre-aquarelle"
  | "carnaval-dore";

export type BackgroundBaseSlug = "ivoire" | "creme" | "blanc" | "gris";
// Either one of the 4 preset slugs, or a free hex color like "#RRGGBB".
export type BackgroundBase = BackgroundBaseSlug | string;

export type EventType = "mariage" | "dot" | "traditionnel" | "coutumier" | "anniversaire" | "autre";

export type RSVPStatus = "confirmé" | "en_attente" | "décliné" | "sans_reponse";

export type GuestSource = "manuel" | "csv" | "auto" | "qr_signup";

export interface ProgramItem {
  id: string;
  time: string;
  title: string;
  description?: string;
  /** Nom du lieu de cette étape (ex: Église Saint-Paul, Plateau) */
  location?: string;
  /** Lien Google Maps personnalisé (optionnel) */
  mapsUrl?: string;
}

/** Lien cliquable vers la localisation d'une étape du programme. */
export function programItemMapsHref(it: ProgramItem): string | null {
  const url = it.mapsUrl?.trim();
  if (url) return /^https?:\/\//i.test(url) ? url : `https://${url}`;
  const loc = it.location?.trim();
  if (loc) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc)}`;
  return null;
}

export interface Ceremony {
  id: string;
  type: CeremonyType;
  label: string;
  name: string;
  date: string;
  timeStart: string;
  timeEnd?: string;
  venue: string;
  mapsUrl?: string;
  dressCode?: string;
  color: string;
  capacity?: number;
  notes?: string;
  program?: ProgramItem[];
  status: "brouillon" | "publiée";
  publicSlug: string;
}

/** Lieu affiché pour une étape : celui de la première sous-étape qui en a un. */
export function ceremonyVenue(c: Ceremony): string {
  if (c.venue?.trim()) return c.venue.trim();
  const it = c.program?.find((p) => p.location?.trim());
  return it?.location?.trim() ?? "";
}

/** Chronological order (date, then start time); undated / untimed steps go last. Array.sort is stable, so ties keep creation order. */
export function compareCeremonies(a: Ceremony, b: Ceremony): number {
  const da = a.date || "9999-12-31";
  const db = b.date || "9999-12-31";
  if (da !== db) return da < db ? -1 : 1;
  const ta = ceremonyTimeStart(a) || "99:99";
  const tb = ceremonyTimeStart(b) || "99:99";
  if (ta !== tb) return ta < tb ? -1 : 1;
  return 0;
}

/** Heure de début affichée : celle de la première sous-étape horodatée. */
export function ceremonyTimeStart(c: Ceremony): string {
  if (c.timeStart?.trim()) return c.timeStart.trim();
  const it = c.program?.find((p) => p.time?.trim());
  return it?.time?.trim() ?? "";
}

/** Lien Maps de l'étape, sinon celui de la première sous-étape localisée. */
export function ceremonyMapsHref(c: Ceremony): string | null {
  const url = c.mapsUrl?.trim();
  if (url) return /^https?:\/\//i.test(url) ? url : `https://${url}`;
  const it = c.program?.find((p) => programItemMapsHref(p));
  if (it) return programItemMapsHref(it);
  const v = ceremonyVenue(c);
  return v ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v)}` : null;
}

export interface Couple {
  brideName: string;
  groomName: string;
  weddingDate: string;
  rsvpDeadline?: string;
  rsvpEnabled?: boolean;
  rsvpEverEnabled?: boolean;
  rsvpQuota?: number | null;
  rsvpQuotaBehavior?: "message" | "hide";
  whatsappInviteTemplate?: string;
  city: string;
  introMessage: string;
  heroImageUrl?: string;
  coupleStory?: string;
  eventType?: EventType;

  templateId: TemplateId;
  theme: ThemeId;
  /** Colour set, independent of the theme's layout and typography. */
  palette?: PaletteId;
  accent?: string;
  accentColor?: string;
  backgroundBase?: BackgroundBase;
  /** Overrides the palette's `deep`: bands, photo veils, footer. */
  secondaryColor?: string;
  /** Overrides the palette's metal: rules, frames, filigree. */
  ornamentColor?: string;
  textColor?: string;
  customFontTitle?: string | null;
  customFontBody?: string | null;

  hashtag?: string;
  slug?: string;
  isPublished: boolean;
  isLocked: boolean;
  publishedAt?: string;
  hasEnvelopeAnimation?: boolean;
  hasGuestbook?: boolean;
  guestbookTitle?: string;
  guestbookSubtitle?: string;
  hasOpeningEffect?: boolean;
  openingEffectSlug?:
    | "envelope-wax-sage"
    | "envelope-navy-pearl"
    | "envelope-royal"
    | "envelope-floral"
    | "grand-portal"
    | "cinema-curtain"
    | "falling-petals"
    | "book-open";
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  dressCodeEnabled?: boolean;
  dressCodeTitle?: string;
  dressCodeNote?: string;
  dressCodeColors?: string[];
  dressCodeImages?: string[];
  particleEffectSlug?: "glitter" | "flowers" | "hearts" | "petals" | "bubbles" | "stars" | null;
  particleIntensity?: "soft" | "normal" | "festive";
  particleSpeed?: number;
  particleSize?: "small" | "normal" | "large";
  particleColorMode?: "auto" | "bordeaux" | "gold" | "blush" | "sage" | "white";
  particleTriggerOpen?: boolean;
  particleTriggerLoop?: boolean;
  particleTriggerRsvp?: boolean;
  customInfoTitle?: string;
  customInfoBody?: string;
  caption?: string;
  countdownEnabled?: boolean;
  countdownUnits?: Array<"days" | "hours" | "minutes" | "seconds">;
  countdownStyle?: {
    color?: "auto" | "ivoire" | "noir" | "accent";
    size?: "sm" | "md" | "lg";
    font?: "serif" | "sans" | "mono";
    animation?: "none" | "pulse" | "flip";
  };
  practicalInfoEnabled?: boolean;
  practicalParking?: string;
  practicalAccommodation?: string;
  practicalContactName?: string;
  practicalContactPhone?: string;
  practicalCustomFields?: Array<{ label: string; value: string }>;
  registryEnabled?: boolean;
  registryTitle?: string;
  registryNote?: string;
  registryStores?: Array<{ name: string; url?: string }>;
  storyEnabled?: boolean;
  storyTitle?: string;
  storyBody?: string;
  storyImages?: string[];
  storyStyle?: {
    font?: "serif" | "sans" | "script" | "mono" | "display";
    size?: "sm" | "md" | "lg";
    align?: "left" | "center";
  };
  storyLayout?: StoryLayout;
  storyPhotoShape?: StoryPhotoShape;
  storySteps?: StoryStep[];
  themeBlockEnabled?: boolean;
  themeBlockTitle?: string;
  themeBlockBody?: string;
  themeBlockReference?: string;
  themeBlockStyle?: {
    font?: "serif" | "sans" | "script" | "mono" | "display";
    size?: "sm" | "md" | "lg";
    align?: "left" | "center";
  };
  galleryEnabled?: boolean;
  galleryTitle?: string;
  galleryImages?: string[];
  galleryDisplay?: "grid" | "marquee";
  shareTitle?: string;
  shareDescription?: string;
  shareImageUrl?: string;
  musicEnabled?: boolean;
  musicSlug?: string | null;
  splashEnabled?: boolean;
  splashBgMode?: "theme" | "color" | "image";
  splashBgColor?: string | null;
  splashBgImageUrl?: string | null;
  splashKicker?: string | null;
  splashTapLabel?: string | null;
  splashShowDate?: boolean;
  openingPageModel?: string;
  openingPageEffect?: string;
  openingPageConfig?: {
    color?: string | null;
    photoUrl?: string | null;
    quote?: string | null;
    textTone?: "auto" | "light" | "dark" | null;
  };
}

export function formatFrenchDate(dateISO: string): string {
  if (!dateISO) return "Date à définir";
  return new Date(dateISO + "T00:00:00").toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
