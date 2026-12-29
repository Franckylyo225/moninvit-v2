import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  readList,
  type EventSpeaker,
  type EventPerk,
  type EventPartner,
} from "./entreprise-sections";
import type { Session } from "@supabase/supabase-js";
import { clearAllDrafts } from "@/lib/local-drafts";
import { supabase } from "@/integrations/supabase/client";
import {
  createOwnCeremonyFn,
  createOwnGuestsFn,
  createOwnWeddingFn,
  deleteOwnCeremonyFn,
  deleteOwnGuestFn,
  deleteOwnWeddingFn,
  duplicateOwnWeddingFn,
  ensureFirstWedding,
  getOwnWedding,
  getOwnWeddings,
  saveOwnCeremony,
  saveOwnGuest,
  saveOwnWedding,
  saveOwnDateStepFn,
  setActiveWeddingFn,
} from "@/lib/dashboard.functions";
import { randomId } from "@/lib/utils";
import type { GuestType } from "./guest-meta";
import { normalizeEventType } from "./ceremony-meta";
import { isPaletteId, type PaletteId } from "./wedding-palette";
import type { StoryLayout, StoryPhotoShape, StoryStep } from "@/components/public/StoryTimeline";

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
  | "carnaval-dore"
  // Thèmes V2 (maquettes 2026-12), voir lib/themes-v2.ts
  | import("./themes-v2").V2ThemeId;

export type BackgroundBaseSlug = "ivoire" | "creme" | "blanc" | "gris";
// Either one of the 4 preset slugs, or a free hex color like "#RRGGBB".
export type BackgroundBase = BackgroundBaseSlug | string;

export type EventType =
  | "mariage"
  | "dot"
  | "traditionnel"
  | "coutumier"
  | "anniversaire"
  | "bapteme"
  | "entreprise"
  | "inauguration"
  | "hommage"
  | "autres"
  | "autre";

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
  /** Ordre choisi par l'organisateur : départage deux étapes à la même heure. */
  sortOrder?: number;
  /** Posé par le modèle de page : cette étape doit dire quel jour elle a lieu. */
  showDay?: boolean;
}

const sameText = (a?: string, b?: string) =>
  (a ?? "").trim().toLocaleLowerCase("fr-FR") === (b ?? "").trim().toLocaleLowerCase("fr-FR");

/**
 * Le lieu d'une étape et son lien Maps enregistré, toujours pris ensemble :
 * ceux de l'étape, sinon ceux de sa première sous-étape située. Le lien d'une
 * sous-étape ne sert jamais pour un autre lieu que le sien.
 */
export function ceremonyPlace(c: Ceremony): { venue: string; link: string | null } {
  const own = c.mapsUrl?.trim() ? programItemMapsHref({ mapsUrl: c.mapsUrl } as ProgramItem) : null;
  const items = c.program ?? [];
  const venue = c.venue?.trim() ?? "";
  const it = venue
    ? items.find((p) => p.mapsUrl?.trim() && sameText(p.location, venue))
    : (items.find((p) => p.location?.trim()) ?? items.find((p) => p.mapsUrl?.trim()));
  return {
    venue: venue || (it?.location?.trim() ?? ""),
    // Le lieu vient de la sous-étape : son lien passe avant celui de l'étape.
    link: (venue && own) || (it?.mapsUrl?.trim() ? programItemMapsHref(it) : null) || own,
  };
}

/** Lieu affiché pour une étape : le sien, sinon celui de sa première sous-étape située. */
export function ceremonyVenue(c: Ceremony): string {
  return ceremonyPlace(c).venue;
}

/** Chronological order (date, then start time); undated / untimed steps go last. Ties: the host's order, then the id, so every screen agrees. */
export function compareCeremonies(a: Ceremony, b: Ceremony): number {
  const da = a.date || "9999-12-31";
  const db = b.date || "9999-12-31";
  if (da !== db) return da < db ? -1 : 1;
  const ta = ceremonyTimeStart(a) || "99:99";
  const tb = ceremonyTimeStart(b) || "99:99";
  if (ta !== tb) return ta < tb ? -1 : 1;
  const order = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
  if (order !== 0) return order;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** « 9:00 » devient « 09:00 » ; un texte libre est gardé tel quel. */
const padTime = (t: string) => t.replace(/^(\d):(?=\d{2})/, "0$1:");

/** Heure de début affichée : celle de la première sous-étape horodatée. */
export function ceremonyTimeStart(c: Ceremony): string {
  if (c.timeStart?.trim()) return padTime(c.timeStart.trim());
  const it = c.program?.find((p) => p.time?.trim());
  return padTime(it?.time?.trim() ?? "");
}

/** Les sous-étapes lues en base : seulement des entrées exploitables. */
export function readProgram(value: unknown): ProgramItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (it): it is ProgramItem =>
      !!it &&
      typeof it === "object" &&
      ["time", "title", "location", "description", "mapsUrl"].every((k) => {
        const v = (it as Record<string, unknown>)[k];
        return v == null || typeof v === "string";
      }),
  );
}

/** Une liste de textes lue en base : ce qui n'est pas un texte est ignoré. */
export function readTexts(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : [];
}

const asText = (v: unknown) => (typeof v === "string" ? v : "");
const asRows = (value: unknown) =>
  (Array.isArray(value) ? value : []).filter(
    (x): x is Record<string, unknown> => !!x && typeof x === "object",
  );

/** Les infos pratiques ajoutées par l'organisateur, lues en base. */
export function readCustomFields(value: unknown): Array<{ label: string; value: string }> {
  return asRows(value).map((x) => ({ label: asText(x.label), value: asText(x.value) }));
}

/** Les listes de cadeaux, lues en base. */
export function readStores(value: unknown): Array<{ name: string; url?: string }> {
  return asRows(value).map((x) => ({
    name: asText(x.name),
    ...(typeof x.url === "string" ? { url: x.url } : {}),
  }));
}

/** Lien Maps de l'étape (voir `ceremonyPlace`), sinon une recherche de son lieu. */
export function ceremonyMapsHref(c: Ceremony): string | null {
  const { venue: v, link } = ceremonyPlace(c);
  if (link) return link;
  return v ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v)}` : null;
}

export interface RSVP {
  ceremonyId: string;
  status: RSVPStatus;
  plusOnes: number;
}

export interface Guest {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  group: string;
  guestType: GuestType;
  allowedPlusOnes: number;
  source: GuestSource;
  ceremonyIds: string[];
  rsvps: RSVP[];
  message?: string;
  /** Code personnel utilisé dans le lien d'invitation. */
  inviteToken?: string;
}

export interface Couple {
  partner1Name: string;
  partner2Name: string;
  eventDate: string;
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
  /** Thèmes V2 : « palette » (couleurs) ou « moodboard » (avec les photos). */
  dressCodeDisplay?: "palette" | "moodboard";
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
  /** Événements d'entreprise (Premium) : intervenants, avantages, partenaires. */
  speakers?: EventSpeaker[];
  perks?: EventPerk[];
  partners?: EventPartner[];
  themeBlockEnabled?: boolean;
  themeBlockTitle?: string;
  themeBlockBody?: string;
  themeBlockReference?: string;
  themeBlockStyle?: {
    font?: "serif" | "sans" | "script" | "mono" | "display";
    size?: "sm" | "md" | "lg";
    align?: "left" | "center";
    /** Thèmes V2 (mariage) : « card » (citation) ou « band » (bandeau). */
    display?: "card" | "band";
  };
  galleryEnabled?: boolean;
  galleryTitle?: string;
  galleryImages?: string[];
  /** Voir `normalizeGalleryDisplay` : « marquee » est l'ancien défilement. */
  galleryDisplay?: "fade" | "grid" | "portrait" | "marquee";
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

export interface Account {
  email: string | null;
  isAuthenticated: boolean;
  onboardingStep: 0 | 1 | 2 | 3 | 4;
}

export interface WeddingSummary {
  id: string;
  partner1Name: string;
  partner2Name: string;
  eventDate: string | null;
  eventType: EventType;
  isPublished: boolean;
  slug: string | null;
}

interface WeddingState {
  eventId: string | null;
  loading: boolean;
  account: Account;
  couple: Couple;
  ceremonies: Ceremony[];
  guests: Guest[];
  events: WeddingSummary[];
  activeEventId: string | null;
  switchActiveWedding: (id: string) => Promise<void>;
  /** Relit l'événement actif depuis le serveur (après une écriture faite hors du store). */
  refreshActiveWedding: () => void;
  createNewWedding: () => Promise<string | null>;
  deleteWedding: (id: string) => Promise<boolean>;
  duplicateWedding: (id: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  /**
   * Une réponse du wizard et son avancement, en une seule écriture : tout est
   * enregistré, ou rien, et l'écran ne change qu'ensuite. Rejette en cas d'échec.
   */
  saveWizardStep: (
    patch: Partial<Couple>,
    step: Account["onboardingStep"],
    extra?: Record<string, unknown>,
  ) => Promise<void>;
  /** La même chose pour la date, avec l'étape du programme qui la porte. */
  saveDateStep: (
    patch: Partial<Couple>,
    step: Account["onboardingStep"],
    ceremony: { id: string; alone: boolean; patch: Partial<Ceremony> } | null,
  ) => Promise<void>;
  updateCouple: (patch: Partial<Couple>) => Promise<void>;
  /** Applique un changement à l'aperçu sans l'enregistrer (édition en direct). */
  previewCouple: (patch: Partial<Couple>) => void;
  /**
   * Change les étapes affichées sans rien enregistrer (l'éditeur enregistre
   * lui-même, et suit l'envoi). La liste reste dans l'ordre chronologique.
   */
  previewCeremonies: (update: (list: Ceremony[]) => Ceremony[]) => void;
  /** Enregistre un changement ; contrairement à `updateCouple`, rejette en cas d'échec. */
  saveCouple: (patch: Partial<Couple>) => Promise<void>;
  addCeremony: (c: Omit<Ceremony, "id" | "publicSlug">) => Promise<Ceremony>;
  updateCeremony: (id: string, patch: Partial<Ceremony>) => Promise<void>;
  removeCeremony: (id: string) => Promise<void>;
  addGuest: (g: Omit<Guest, "id" | "rsvps"> & { rsvps?: RSVP[] }) => Promise<Guest>;
  /** Bulk insert (one request per 100 guests). Resolves to the number of guests saved. */
  addGuests: (list: Omit<Guest, "id" | "rsvps">[]) => Promise<number>;
  updateGuest: (id: string, patch: Partial<Guest>) => Promise<void>;
  removeGuest: (id: string) => Promise<void>;
  setRsvp: (
    guestId: string,
    ceremonyId: string,
    status: RSVPStatus,
    plusOnes?: number,
  ) => Promise<void>;
  publish: (opts?: { slug?: string; envelopeAnimation?: boolean }) => Promise<void>;
  unpublish: () => Promise<void>;
}

const WeddingContext = createContext<WeddingState | null>(null);

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const uid = randomId;

const defaultCouple = (): Couple => ({
  partner1Name: "Aïcha",
  partner2Name: "Loïc",
  eventDate: "2027-02-14",
  city: "Abidjan",
  introMessage:
    "Sous le soleil d'Abidjan, nous scellons notre promesse. Nous vous invitons à célébrer cette union entourés de chaleur et de lumière.",
  templateId: "terracotta",
  theme: "rose-elegance",
  eventType: "mariage",

  accent: "#993556",
  hashtag: "#AichaEtLoic2027",
  isPublished: false,
  isLocked: false,
  contactName: "Mariam Diabaté",
  contactPhone: "+225 07 08 09 10 11",
  contactEmail: "contact@aicha-loic.ci",
  dressCodeNote: "Élégance Riviera — accents dorés et terracotta bienvenus.",
  customInfoTitle: "Bon à savoir",
  customInfoBody:
    "Un service de navette gratuit sera disponible depuis l'hôtel Ivoire à partir de 18h30.",
  countdownEnabled: true,
  countdownUnits: ["days", "hours", "minutes", "seconds"],
});

const defaultAccount = (): Account => ({
  email: null,
  isAuthenticated: false,
  onboardingStep: 4,
});

const emptyCouple = (): Couple => ({
  // Deliberately blank. This object seeds the `events` row of a brand-new
  // account (see the bootstrap in loadWedding and createNewWedding), so any
  // name put here is written to the database and ends up on a published
  // invitation. The demo names belong to `defaultCouple`, the signed-out
  // showcase, and to the onboarding placeholders — never to real rows.
  partner1Name: "",
  partner2Name: "",
  eventDate: "",
  // Vide : la ville se demande, elle ne se devine pas.
  city: "",
  introMessage: "",
  templateId: "terracotta",
  theme: "rose-elegance",
  eventType: "mariage",

  isPublished: false,
  isLocked: false,
});

// ---------- Demo data (used for anonymous browsing on /invitation preview) ----------
const demoCeremonies = (): Ceremony[] => [
  {
    id: "demo-c1",
    type: "dot",
    label: "Mariage traditionnel",
    name: "Mariage traditionnel chez la famille Diabaté",
    date: "2027-02-13",
    timeStart: "09:00",
    timeEnd: "13:00",
    venue: "Concession familiale, Yopougon",
    mapsUrl: "https://maps.google.com/?q=Yopougon+Abidjan",
    dressCode: "Tenue traditionnelle exigée",
    color: "#993556",
    capacity: 80,
    status: "publiée",
    publicSlug: "dot-diabate",
    program: [
      { id: "p1", time: "09:00", title: "Accueil des familles" },
      { id: "p2", time: "10:00", title: "Présentation des kolas" },
      { id: "p3", time: "11:30", title: "Bénédiction des anciens" },
      { id: "p4", time: "12:30", title: "Repas traditionnel" },
    ],
  },
  {
    id: "demo-c2",
    type: "civil",
    label: "Mariage Civil",
    name: "Mairie de Cocody",
    date: "2027-02-14",
    timeStart: "11:30",
    timeEnd: "13:00",
    venue: "Hôtel de Ville, Cocody",
    mapsUrl: "https://maps.google.com/?q=Mairie+de+Cocody+Abidjan",
    dressCode: "Elégance Riviera",
    color: "#8b6f5e",
    capacity: 60,
    status: "publiée",
    publicSlug: "civil-cocody",
  },
  {
    id: "demo-c3",
    type: "diner",
    label: "Réception & Dîner",
    name: "Les Jardins de Cocody",
    date: "2027-02-14",
    timeStart: "19:00",
    timeEnd: "02:00",
    venue: "Les Jardins de Cocody, Riviera Golf",
    mapsUrl: "https://maps.google.com/?q=Riviera+Golf+Cocody",
    dressCode: "Cocktail chic — accent doré",
    color: "#d97757",
    capacity: 300,
    status: "publiée",
    publicSlug: "reception-jardins",
    program: [
      { id: "p1", time: "19:00", title: "Cocktail de bienvenue" },
      { id: "p2", time: "20:00", title: "Entrée des mariés" },
      { id: "p3", time: "20:30", title: "Dîner assis" },
      { id: "p4", time: "22:00", title: "Discours & première danse" },
    ],
  },
];

// ---------- DB row mappers ----------
type WeddingRow = {
  id: string;
  partner1_name: string;
  partner2_name: string;
  event_date: string | null;
  rsvp_deadline: string | null;
  rsvp_enabled?: boolean | null;
  rsvp_ever_enabled?: boolean | null;
  rsvp_quota?: number | null;
  rsvp_quota_behavior?: string | null;
  whatsapp_invite_template?: string | null;
  city: string | null;
  intro_message: string | null;
  couple_story: string | null;
  hero_image_url: string | null;
  template_id: string;
  theme: string;
  family: string;

  accent: string | null;
  accent_color: string | null;
  background_base: string | null;
  custom_font_title?: string | null;
  custom_font_body?: string | null;
  hashtag: string | null;
  slug: string | null;
  is_published: boolean;
  is_locked: boolean;
  published_at: string | null;
  has_envelope_animation: boolean;
  has_opening_effect?: boolean | null;
  opening_effect_slug?: string | null;
  onboarding_step: number;
  contact_name: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  dress_code_note: string | null;
  dress_code_colors: string[] | null;
  custom_info_title: string | null;
  custom_info_body: string | null;
  caption: string | null;
  countdown_enabled: boolean | null;
  countdown_units: string[] | null;
  countdown_style: Record<string, unknown> | null;
  practical_info_enabled: boolean | null;
  practical_parking: string | null;
  practical_accommodation: string | null;
  practical_contact_name: string | null;
  practical_contact_phone: string | null;
  practical_custom_fields?: Array<{ label: string; value: string }> | null;
  registry_enabled: boolean | null;
  registry_title: string | null;
  registry_note: string | null;
  registry_stores: Array<{ name: string; url?: string }> | null;
  story_enabled: boolean | null;
  story_title: string | null;
  story_body: string | null;
  story_images: string[] | null;
  story_style: Record<string, unknown> | null;
  story_layout?: string | null;
  story_photo_shape?: string | null;
  speakers?: unknown;
  perks?: unknown;
  partners?: unknown;
  theme_block_enabled?: boolean | null;
  theme_block_title?: string | null;
  theme_block_body?: string | null;
  theme_block_images?: string[] | null;
  theme_block_reference?: string | null;
  theme_block_style?: Record<string, unknown> | null;
  gallery_enabled: boolean | null;
  gallery_title: string | null;
  gallery_images: string[] | null;
  share_title: string | null;
  share_description: string | null;
  share_image_url: string | null;
};

function rowToCouple(w: WeddingRow): Couple {
  return {
    partner1Name: w.partner1_name ?? "",
    partner2Name: w.partner2_name ?? "",
    eventDate: w.event_date ?? "",
    rsvpDeadline: w.rsvp_deadline ?? undefined,
    rsvpEnabled: w.rsvp_enabled ?? false,
    rsvpEverEnabled: w.rsvp_ever_enabled ?? false,
    rsvpQuota: w.rsvp_quota ?? null,
    rsvpQuotaBehavior: (w.rsvp_quota_behavior as Couple["rsvpQuotaBehavior"]) ?? "message",
    whatsappInviteTemplate: w.whatsapp_invite_template ?? undefined,
    city: w.city ?? "Abidjan",
    introMessage: w.intro_message ?? "",
    coupleStory: w.couple_story ?? undefined,
    heroImageUrl: w.hero_image_url ?? undefined,
    templateId: (w.template_id as TemplateId) ?? "terracotta",
    theme: (w.theme as ThemeId) ?? "rose-elegance",
    // La famille en base est la seule source : l'éditeur lit les mêmes mots que la page.
    eventType: normalizeEventType(w.family),

    palette: isPaletteId((w as { palette?: string | null }).palette)
      ? ((w as { palette?: string | null }).palette as PaletteId)
      : undefined,
    accent: w.accent ?? undefined,
    accentColor: w.accent_color ?? undefined,
    backgroundBase: (w.background_base as BackgroundBase | null) ?? undefined,
    secondaryColor:
      ((w as { secondary_color?: string | null }).secondary_color as string | null) ?? undefined,
    ornamentColor:
      ((w as { ornament_color?: string | null }).ornament_color as string | null) ?? undefined,
    textColor: ((w as { text_color?: string | null }).text_color as string | null) ?? undefined,
    customFontTitle: w.custom_font_title ?? null,
    customFontBody: w.custom_font_body ?? null,

    hashtag: w.hashtag ?? undefined,
    slug: w.slug ?? undefined,
    isPublished: !!w.is_published,
    isLocked: !!w.is_locked,
    publishedAt: w.published_at ?? undefined,
    hasEnvelopeAnimation: !!w.has_envelope_animation,
    hasGuestbook: !!(w as { has_guestbook?: boolean | null }).has_guestbook,
    guestbookTitle: (w as { guestbook_title?: string | null }).guestbook_title ?? undefined,
    guestbookSubtitle:
      (w as { guestbook_subtitle?: string | null }).guestbook_subtitle ?? undefined,
    hasOpeningEffect: !!(w as { has_opening_effect?: boolean | null }).has_opening_effect,
    openingEffectSlug:
      ((w as { opening_effect_slug?: string | null })
        .opening_effect_slug as Couple["openingEffectSlug"]) ?? undefined,
    contactName: w.contact_name ?? undefined,
    contactPhone: w.contact_phone ?? undefined,
    contactEmail: w.contact_email ?? undefined,
    dressCodeEnabled: (w as { dress_code_enabled?: boolean | null }).dress_code_enabled ?? false,
    dressCodeTitle: (w as { dress_code_title?: string | null }).dress_code_title ?? undefined,
    dressCodeDisplay:
      (w as { dress_code_display?: string | null }).dress_code_display === "moodboard"
        ? "moodboard"
        : "palette",
    dressCodeNote: w.dress_code_note ?? undefined,
    dressCodeColors: readTexts(w.dress_code_colors),
    dressCodeImages: readTexts((w as { dress_code_images?: unknown }).dress_code_images),
    particleEffectSlug:
      ((w as { particle_effect_slug?: string | null })
        .particle_effect_slug as Couple["particleEffectSlug"]) ?? null,
    particleIntensity:
      ((w as { particle_intensity?: string | null })
        .particle_intensity as Couple["particleIntensity"]) ?? "normal",
    particleSpeed: (w as { particle_speed?: number | null }).particle_speed ?? 1,
    particleSize:
      ((w as { particle_size?: string | null }).particle_size as Couple["particleSize"]) ??
      "normal",
    particleColorMode:
      ((w as { particle_color_mode?: string | null })
        .particle_color_mode as Couple["particleColorMode"]) ?? "auto",
    particleTriggerOpen:
      (w as { particle_trigger_open?: boolean | null }).particle_trigger_open ?? true,
    particleTriggerLoop:
      (w as { particle_trigger_loop?: boolean | null }).particle_trigger_loop ?? true,
    particleTriggerRsvp:
      (w as { particle_trigger_rsvp?: boolean | null }).particle_trigger_rsvp ?? true,
    customInfoTitle: w.custom_info_title ?? undefined,
    customInfoBody: w.custom_info_body ?? undefined,
    caption: w.caption ?? undefined,
    countdownEnabled: w.countdown_enabled ?? true,
    countdownUnits: (w.countdown_units as Couple["countdownUnits"]) ?? [
      "days",
      "hours",
      "minutes",
      "seconds",
    ],
    countdownStyle: (w.countdown_style as Couple["countdownStyle"]) ?? {},
    practicalInfoEnabled: w.practical_info_enabled ?? false,
    practicalParking: w.practical_parking ?? undefined,
    practicalAccommodation: w.practical_accommodation ?? undefined,
    practicalContactName: w.practical_contact_name ?? undefined,
    practicalContactPhone: w.practical_contact_phone ?? undefined,
    practicalCustomFields: readCustomFields(w.practical_custom_fields),
    registryEnabled: w.registry_enabled ?? false,
    registryTitle: w.registry_title ?? undefined,
    registryNote: w.registry_note ?? undefined,
    registryStores: readStores(w.registry_stores),
    storyEnabled: w.story_enabled ?? true,
    storyTitle: w.story_title ?? undefined,
    storyBody: w.story_body ?? undefined,
    storyImages: readTexts(w.story_images),
    storyStyle: (w.story_style as Couple["storyStyle"]) ?? {},
    storyLayout: (w.story_layout as StoryLayout | null) ?? "left",
    storyPhotoShape: (w.story_photo_shape as StoryPhotoShape | null) ?? "rounded",
    speakers: readList<EventSpeaker>(w.speakers),
    perks: readList<EventPerk>(w.perks),
    partners: readList<EventPartner>(w.partners),
    themeBlockEnabled: w.theme_block_enabled ?? false,
    themeBlockTitle: w.theme_block_title ?? undefined,
    themeBlockBody: w.theme_block_body ?? undefined,
    themeBlockReference: w.theme_block_reference ?? undefined,
    themeBlockStyle: (w.theme_block_style as Couple["themeBlockStyle"]) ?? {},
    galleryEnabled: w.gallery_enabled ?? false,
    galleryTitle: w.gallery_title ?? undefined,
    galleryImages: readTexts(w.gallery_images),
    galleryDisplay:
      ((w as { gallery_display?: string | null }).gallery_display as Couple["galleryDisplay"]) ??
      "grid",
    shareTitle: w.share_title ?? undefined,
    shareDescription: w.share_description ?? undefined,
    shareImageUrl: w.share_image_url ?? undefined,
    musicEnabled: (w as { music_enabled?: boolean | null }).music_enabled ?? false,
    musicSlug: ((w as { music_slug?: string | null }).music_slug as string | null) ?? null,
    splashEnabled: (w as { splash_enabled?: boolean | null }).splash_enabled ?? true,
    splashBgMode:
      ((w as { splash_bg_mode?: string | null }).splash_bg_mode as Couple["splashBgMode"]) ??
      "theme",
    splashBgColor: (w as { splash_bg_color?: string | null }).splash_bg_color ?? null,
    splashBgImageUrl: (w as { splash_bg_image_url?: string | null }).splash_bg_image_url ?? null,
    splashKicker: (w as { splash_kicker?: string | null }).splash_kicker ?? null,
    splashTapLabel: (w as { splash_tap_label?: string | null }).splash_tap_label ?? null,
    splashShowDate: (w as { splash_show_date?: boolean | null }).splash_show_date ?? true,
    openingPageModel:
      (w as { opening_page_model?: string | null }).opening_page_model ?? "classique",
    openingPageEffect: (w as { opening_page_effect?: string | null }).opening_page_effect ?? "tap",
    openingPageConfig:
      ((w as { opening_page_config?: Record<string, unknown> | null }).opening_page_config as
        Couple["openingPageConfig"] | null) ?? {},
  };
}

export function coupleToRow(p: Partial<Couple>): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  if (p.partner1Name !== undefined) r.partner1_name = p.partner1Name;
  if (p.partner2Name !== undefined) r.partner2_name = p.partner2Name;
  if (p.eventDate !== undefined) r.event_date = p.eventDate || null;
  if (p.rsvpDeadline !== undefined) r.rsvp_deadline = p.rsvpDeadline || null;
  if (p.rsvpEnabled !== undefined) r.rsvp_enabled = !!p.rsvpEnabled;
  if (p.rsvpEverEnabled !== undefined) r.rsvp_ever_enabled = !!p.rsvpEverEnabled;
  if (p.rsvpQuota !== undefined) r.rsvp_quota = p.rsvpQuota ?? null;
  if (p.rsvpQuotaBehavior !== undefined) r.rsvp_quota_behavior = p.rsvpQuotaBehavior ?? "message";
  if (p.whatsappInviteTemplate !== undefined) {
    r.whatsapp_invite_template = p.whatsappInviteTemplate.trim();
  }
  if (p.city !== undefined) r.city = p.city;
  if (p.introMessage !== undefined) r.intro_message = p.introMessage;
  if (p.coupleStory !== undefined) r.couple_story = p.coupleStory;
  if (p.heroImageUrl !== undefined) r.hero_image_url = p.heroImageUrl || null;
  if (p.templateId !== undefined) r.template_id = p.templateId;
  if (p.theme !== undefined) r.theme = p.theme;

  if (p.palette !== undefined) r.palette = p.palette || null;
  if (p.accent !== undefined) r.accent = p.accent;
  if (p.accentColor !== undefined) r.accent_color = p.accentColor || null;
  if (p.backgroundBase !== undefined) r.background_base = p.backgroundBase || null;
  if (p.secondaryColor !== undefined) r.secondary_color = p.secondaryColor || null;
  if (p.ornamentColor !== undefined) r.ornament_color = p.ornamentColor || null;
  if (p.textColor !== undefined) r.text_color = p.textColor || null;
  if (p.customFontTitle !== undefined) r.custom_font_title = p.customFontTitle || null;
  if (p.customFontBody !== undefined) r.custom_font_body = p.customFontBody || null;

  if (p.hashtag !== undefined) r.hashtag = p.hashtag;
  if (p.slug !== undefined) r.slug = p.slug;
  if (p.isPublished !== undefined) r.is_published = p.isPublished;
  if (p.isLocked !== undefined) r.is_locked = p.isLocked;
  if (p.publishedAt !== undefined) r.published_at = p.publishedAt;
  if (p.hasEnvelopeAnimation !== undefined) r.has_envelope_animation = p.hasEnvelopeAnimation;
  if (p.hasGuestbook !== undefined) r.has_guestbook = p.hasGuestbook;
  if (p.guestbookTitle !== undefined) r.guestbook_title = p.guestbookTitle;
  if (p.guestbookSubtitle !== undefined) r.guestbook_subtitle = p.guestbookSubtitle;
  if (p.hasOpeningEffect !== undefined) r.has_opening_effect = p.hasOpeningEffect;
  if (p.openingEffectSlug !== undefined) r.opening_effect_slug = p.openingEffectSlug ?? null;
  if (p.contactName !== undefined) r.contact_name = p.contactName;
  if (p.contactPhone !== undefined) r.contact_phone = p.contactPhone;
  if (p.contactEmail !== undefined) r.contact_email = p.contactEmail;
  if (p.dressCodeEnabled !== undefined) r.dress_code_enabled = p.dressCodeEnabled;
  if (p.dressCodeTitle !== undefined) r.dress_code_title = p.dressCodeTitle || null;
  if (p.dressCodeDisplay !== undefined) r.dress_code_display = p.dressCodeDisplay ?? "palette";
  if (p.dressCodeNote !== undefined) r.dress_code_note = p.dressCodeNote;
  if (p.dressCodeColors !== undefined) r.dress_code_colors = p.dressCodeColors ?? [];
  if (p.dressCodeImages !== undefined) r.dress_code_images = p.dressCodeImages ?? [];
  if (p.particleEffectSlug !== undefined) r.particle_effect_slug = p.particleEffectSlug ?? null;
  if (p.particleIntensity !== undefined) r.particle_intensity = p.particleIntensity;
  if (p.particleSpeed !== undefined) r.particle_speed = p.particleSpeed;
  if (p.particleSize !== undefined) r.particle_size = p.particleSize;
  if (p.particleColorMode !== undefined) r.particle_color_mode = p.particleColorMode;
  if (p.particleTriggerOpen !== undefined) r.particle_trigger_open = p.particleTriggerOpen;
  if (p.particleTriggerLoop !== undefined) r.particle_trigger_loop = p.particleTriggerLoop;
  if (p.particleTriggerRsvp !== undefined) r.particle_trigger_rsvp = p.particleTriggerRsvp;
  if (p.customInfoTitle !== undefined) r.custom_info_title = p.customInfoTitle;
  if (p.customInfoBody !== undefined) r.custom_info_body = p.customInfoBody;
  if (p.caption !== undefined) r.caption = p.caption || null;
  if (p.countdownEnabled !== undefined) r.countdown_enabled = p.countdownEnabled;
  if (p.countdownUnits !== undefined) r.countdown_units = p.countdownUnits;
  if (p.countdownStyle !== undefined) r.countdown_style = p.countdownStyle ?? {};
  if (p.practicalInfoEnabled !== undefined) r.practical_info_enabled = p.practicalInfoEnabled;
  if (p.practicalParking !== undefined) r.practical_parking = p.practicalParking || null;
  if (p.practicalAccommodation !== undefined)
    r.practical_accommodation = p.practicalAccommodation || null;
  if (p.practicalContactName !== undefined)
    r.practical_contact_name = p.practicalContactName || null;
  if (p.practicalContactPhone !== undefined)
    r.practical_contact_phone = p.practicalContactPhone || null;
  if (p.practicalCustomFields !== undefined)
    r.practical_custom_fields = p.practicalCustomFields ?? [];
  if (p.registryEnabled !== undefined) r.registry_enabled = p.registryEnabled;
  if (p.registryTitle !== undefined) r.registry_title = p.registryTitle || null;
  if (p.registryNote !== undefined) r.registry_note = p.registryNote || null;
  if (p.registryStores !== undefined) r.registry_stores = p.registryStores ?? [];
  if (p.storyEnabled !== undefined) r.story_enabled = p.storyEnabled;
  if (p.storyTitle !== undefined) r.story_title = p.storyTitle || null;
  if (p.storyBody !== undefined) r.story_body = p.storyBody || null;
  if (p.storyImages !== undefined) r.story_images = p.storyImages ?? [];
  if (p.storyStyle !== undefined) r.story_style = p.storyStyle ?? {};
  if (p.storyLayout !== undefined) r.story_layout = p.storyLayout ?? "left";
  if (p.storyPhotoShape !== undefined) r.story_photo_shape = p.storyPhotoShape ?? "rounded";
  if (p.speakers !== undefined) r.speakers = p.speakers ?? [];
  if (p.perks !== undefined) r.perks = p.perks ?? [];
  if (p.partners !== undefined) r.partners = p.partners ?? [];
  if (p.themeBlockEnabled !== undefined) r.theme_block_enabled = p.themeBlockEnabled;
  if (p.themeBlockTitle !== undefined) r.theme_block_title = p.themeBlockTitle || null;
  if (p.themeBlockBody !== undefined) r.theme_block_body = p.themeBlockBody || null;
  if (p.themeBlockReference !== undefined) r.theme_block_reference = p.themeBlockReference || null;
  if (p.themeBlockStyle !== undefined) r.theme_block_style = p.themeBlockStyle ?? {};
  if (p.galleryEnabled !== undefined) r.gallery_enabled = p.galleryEnabled;
  if (p.galleryTitle !== undefined) r.gallery_title = p.galleryTitle || null;
  if (p.galleryImages !== undefined) r.gallery_images = p.galleryImages ?? [];
  if (p.galleryDisplay !== undefined) r.gallery_display = p.galleryDisplay ?? "grid";
  if (p.shareTitle !== undefined) r.share_title = p.shareTitle || null;
  if (p.shareDescription !== undefined) r.share_description = p.shareDescription || null;
  if (p.shareImageUrl !== undefined) r.share_image_url = p.shareImageUrl || null;
  if (p.musicEnabled !== undefined) r.music_enabled = p.musicEnabled;
  if (p.musicSlug !== undefined) r.music_slug = p.musicSlug ?? null;
  if (p.splashEnabled !== undefined) r.splash_enabled = p.splashEnabled;
  if (p.splashBgMode !== undefined) r.splash_bg_mode = p.splashBgMode ?? "theme";
  if (p.splashBgColor !== undefined) r.splash_bg_color = p.splashBgColor || null;
  if (p.splashBgImageUrl !== undefined) r.splash_bg_image_url = p.splashBgImageUrl || null;
  if (p.splashKicker !== undefined) r.splash_kicker = p.splashKicker || null;
  if (p.splashTapLabel !== undefined) r.splash_tap_label = p.splashTapLabel || null;
  if (p.splashShowDate !== undefined) r.splash_show_date = p.splashShowDate;
  if (p.openingPageModel !== undefined) r.opening_page_model = p.openingPageModel || "classique";
  if (p.openingPageEffect !== undefined) r.opening_page_effect = p.openingPageEffect || "tap";
  if (p.openingPageConfig !== undefined) r.opening_page_config = p.openingPageConfig ?? {};
  return r;
}

type CeremonyRow = {
  id: string;
  type: string;
  label: string;
  name: string;
  date: string | null;
  time_start: string | null;
  time_end: string | null;
  venue: string | null;
  maps_url: string | null;
  dress_code: string | null;
  color: string | null;
  capacity: number | null;
  notes: string | null;
  program: ProgramItem[] | null;
  status: string;
  public_slug: string;
  sort_order: number;
};

function rowToCeremony(c: CeremonyRow): Ceremony {
  return {
    id: c.id,
    type: (c.type as CeremonyType) ?? "autre",
    label: c.label ?? "",
    name: c.name ?? "",
    date: c.date ?? "",
    timeStart: c.time_start ?? "",
    timeEnd: c.time_end ?? undefined,
    venue: c.venue ?? "",
    mapsUrl: c.maps_url ?? undefined,
    dressCode: c.dress_code ?? undefined,
    color: c.color ?? "#993556",
    capacity: c.capacity ?? undefined,
    notes: c.notes ?? undefined,
    program: readProgram(c.program),
    status: (c.status as Ceremony["status"]) ?? "brouillon",
    publicSlug: c.public_slug ?? "",
    sortOrder: c.sort_order ?? 0,
  };
}

function ceremonyToRow(c: Partial<Ceremony>): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  if (c.type !== undefined) r.type = c.type;
  if (c.label !== undefined) r.label = c.label;
  if (c.name !== undefined) r.name = c.name;
  if (c.date !== undefined) r.date = c.date || null;
  if (c.timeStart !== undefined) r.time_start = c.timeStart;
  if (c.timeEnd !== undefined) r.time_end = c.timeEnd;
  if (c.venue !== undefined) r.venue = c.venue;
  if (c.mapsUrl !== undefined) r.maps_url = c.mapsUrl;
  if (c.dressCode !== undefined) r.dress_code = c.dressCode;
  if (c.color !== undefined) r.color = c.color;
  if (c.capacity !== undefined) r.capacity = c.capacity;
  if (c.notes !== undefined) r.notes = c.notes;
  if (c.program !== undefined) r.program = c.program;
  if (c.status !== undefined) r.status = c.status;
  if (c.publicSlug !== undefined) r.public_slug = c.publicSlug;
  return r;
}

type GuestRow = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  group_name: string;
  guest_type: string;
  allowed_plus_ones: number;
  source: string;
  ceremony_ids: string[];
  rsvps: RSVP[] | null;
  message: string | null;
  invite_token?: string | null;
};

function rowToGuest(g: GuestRow): Guest {
  return {
    id: g.id,
    name: g.name,
    phone: g.phone ?? undefined,
    email: g.email ?? undefined,
    group: g.group_name ?? "",
    guestType: (g.guest_type as GuestType) ?? "autre",
    allowedPlusOnes: g.allowed_plus_ones ?? 0,
    source: (g.source as GuestSource) ?? "manuel",
    ceremonyIds: Array.isArray(g.ceremony_ids) ? g.ceremony_ids : [],
    rsvps: Array.isArray(g.rsvps) ? g.rsvps : [],
    message: g.message ?? undefined,
    inviteToken: g.invite_token ?? undefined,
  };
}

function guestToRow(g: Partial<Guest>): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  if (g.name !== undefined) r.name = g.name;
  if (g.phone !== undefined) r.phone = g.phone;
  if (g.email !== undefined) r.email = g.email;
  if (g.group !== undefined) r.group_name = g.group;
  if (g.guestType !== undefined) r.guest_type = g.guestType;
  if (g.allowedPlusOnes !== undefined) r.allowed_plus_ones = g.allowedPlusOnes;
  if (g.source !== undefined) r.source = g.source;
  if (g.ceremonyIds !== undefined) r.ceremony_ids = g.ceremonyIds;
  if (g.rsvps !== undefined) r.rsvps = g.rsvps;
  if (g.message !== undefined) r.message = g.message;
  return r;
}

export function WeddingProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [eventId, setWeddingId] = useState<string | null>(null);
  const [activeEventId, setActiveWeddingId] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [events, setWeddings] = useState<WeddingSummary[]>([]);

  const [account, setAccount] = useState<Account>(defaultAccount);
  const [couple, setCouple] = useState<Couple>(defaultCouple);
  const [ceremonies, setCeremonies] = useState<Ceremony[]>(demoCeremonies);
  const [guests, setGuests] = useState<Guest[]>([]);

  const loadedSessionUser = useRef<string | null>(null);
  const loadedWeddingId = useRef<string | null>(null);
  const weddingRows = useRef<Map<string, WeddingRow>>(new Map());
  const coupleSaveQueue = useRef<Promise<void>>(Promise.resolve());

  // Auth subscription
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const summarizeWedding = (w: WeddingRow): WeddingSummary => ({
    id: w.id,
    partner1Name: w.partner1_name ?? "",
    partner2Name: w.partner2_name ?? "",
    eventDate: w.event_date ?? null,
    eventType: normalizeEventType(w.family),
    isPublished: !!w.is_published,
    slug: w.slug ?? null,
  });

  // Resolve session → list of events + active id (once per user)
  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      loadedSessionUser.current = null;
      loadedWeddingId.current = null;
      setWeddingId(null);
      setActiveWeddingId(null);
      setWeddings([]);
      setAccount(defaultAccount());
      setCouple(defaultCouple());
      setCeremonies(demoCeremonies());
      setGuests([]);
      setLoading(false);
      return;
    }
    if (loadedSessionUser.current === session.user.id) return;
    loadedSessionUser.current = session.user.id;
    setLoading(true);

    (async () => {
      const userId = session.user.id;

      // Lecture servie par Neon. Le filtrage sur le propriétaire est fait côté
      // serveur à partir du jeton, pas d'après l'`userId` que porte la session
      // du navigateur : c'est ce qui remplace la RLS.
      const {
        events: list,
        activeEventId: resolvedActive,
        storedActiveWeddingId,
      } = await getOwnWeddings();

      let rows = list as unknown as WeddingRow[];

      if (rows.length === 0) {
        // Amorçage d'un compte neuf. Créé sur Neon, comme la liste est lue sur
        // Neon : créer ailleurs reviendrait à ne jamais retrouver le mariage,
        // et à en ajouter un à chaque chargement.
        try {
          const amorce = await ensureFirstWedding({
            data: { defaults: coupleToRow(emptyCouple()) as Record<string, unknown> },
          });
          rows = amorce.events as unknown as WeddingRow[];
        } catch (e) {
          console.error("createWedding", e);
          setLoading(false);
          return;
        }
        if (rows.length === 0) {
          setLoading(false);
          return;
        }
      }

      setWeddings(rows.map(summarizeWedding));
      weddingRows.current = new Map(rows.map((row) => [row.id, row]));

      // `resolvedActive` ne vaut que pour la liste rendue par le serveur : si un
      // mariage vient d'être créé juste au-dessus, c'est lui l'actif.
      const profileActive = storedActiveWeddingId;
      const active =
        profileActive && rows.some((r) => r.id === profileActive)
          ? profileActive
          : resolvedActive && rows.some((r) => r.id === resolvedActive)
            ? resolvedActive
            : rows[0].id;

      if (active !== profileActive) {
        await setActiveWeddingFn({ data: { eventId: active } });
      }
      setActiveWeddingId(active);
    })();
  }, [session, authReady]);

  // Load the active wedding + its ceremonies/guests
  useEffect(() => {
    if (!session || !activeEventId) return;
    if (loadedWeddingId.current === activeEventId) return;
    loadedWeddingId.current = activeEventId;
    setLoading(true);

    (async () => {
      // Un seul aller-retour pour le mariage, ses cérémonies, ses invités et sa
      // frise — là où il en fallait trois, plus un quatrième hors cache. Le
      // serveur vérifie au passage que ce mariage est bien à l'utilisateur ;
      // `detail` vaut `null` sinon, sans distinguer « pas à vous » de
      // « inconnu ».
      const { detail } = await getOwnWedding({ data: { eventId: activeEventId } });
      if (!detail) {
        setLoading(false);
        return;
      }
      const wRow = detail.wedding as unknown as WeddingRow;
      setWeddingId(wRow.id);
      setCouple(rowToCouple(wRow));
      setAccount({
        email: session.user.email ?? null,
        isAuthenticated: true,
        onboardingStep: (wRow.onboarding_step as Account["onboardingStep"]) ?? 0,
      });

      const cs = detail.ceremonies;
      const gs = detail.guests;
      const st = detail.storySteps;
      setCouple((c) => ({
        ...c,
        storySteps: (st ?? []).map((row) => ({
          id: row.id as string,
          year: row.year as string | null,
          title: row.title as string | null,
          text: row.text as string | null,
          photoUrl: row.photo_url as string | null,
        })),
      }));
      setCeremonies((cs ?? []).map((c) => rowToCeremony(c as CeremonyRow)).sort(compareCeremonies));
      setGuests((gs ?? []).map((g) => rowToGuest(g as GuestRow)));
      setLoading(false);
    })();
  }, [session, activeEventId, reloadTick]);

  const refreshActiveWedding = useCallback(() => {
    loadedWeddingId.current = null;
    setReloadTick((t) => t + 1);
  }, []);

  // Apply data-theme
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-theme", couple.theme);
  }, [couple.theme]);

  const signOut = useCallback(async () => {
    clearAllDrafts();
    await supabase.auth.signOut();
  }, []);

  // L'événement affiché en ce moment : une réponse tardive ne touche pas un autre.
  const shownId = useRef(activeEventId);
  shownId.current = activeEventId;

  const saveWizardStep = useCallback<WeddingState["saveWizardStep"]>(
    async (patch, step, extra) => {
      if (!eventId) throw new Error("Événement non chargé");
      const row = { ...coupleToRow(patch), ...extra, onboarding_step: step };
      const res = await saveOwnWedding({
        data: { eventId, patch: row as Record<string, unknown> },
      });
      if (shownId.current !== eventId) return;
      if (!res?.ok) {
        // Publié ou modifié dans un autre onglet : on relit avant de continuer.
        refreshActiveWedding();
        throw new Error("Réponse non enregistrée");
      }
      setCouple((c) => ({ ...c, ...patch }));
      setAccount((a) => ({ ...a, onboardingStep: step }));
    },
    [eventId, refreshActiveWedding],
  );

  const saveDateStep = useCallback<WeddingState["saveDateStep"]>(
    async (patch, step, ceremony) => {
      if (!eventId) throw new Error("Événement non chargé");
      const res = await saveOwnDateStepFn({
        data: {
          eventId,
          patch: { ...coupleToRow(patch), onboarding_step: step } as Record<string, unknown>,
          step: ceremony && {
            id: ceremony.id,
            alone: ceremony.alone,
            row: ceremonyToRow(ceremony.patch) as Record<string, unknown>,
          },
        },
      });
      if (shownId.current !== eventId) return;
      if (!res?.ok) {
        refreshActiveWedding();
        throw new Error("Date non enregistrée");
      }
      setCeremonies(
        res.ceremonies
          .map((c) => rowToCeremony(c as unknown as CeremonyRow))
          .sort(compareCeremonies),
      );
      setCouple((c) => ({ ...c, ...patch }));
      setAccount((a) => ({ ...a, onboardingStep: step }));
    },
    [eventId, refreshActiveWedding],
  );

  const previewCouple = useCallback<WeddingState["previewCouple"]>((patch) => {
    setCouple((c) => ({ ...c, ...patch }));
  }, []);

  const previewCeremonies = useCallback<WeddingState["previewCeremonies"]>((update) => {
    setCeremonies((list) => update(list).slice().sort(compareCeremonies));
  }, []);

  const saveCouple = useCallback<WeddingState["saveCouple"]>(
    async (patch) => {
      setCouple((c) => ({ ...c, ...patch }));
      const row = coupleToRow(patch);
      if (!eventId || Object.keys(row).length === 0) return;
      // La file garde l'ordre des enregistrements : deux frappes successives
      // ne doivent pas arriver à l'envers.
      const save = coupleSaveQueue.current.then(() =>
        saveOwnWedding({ data: { eventId, patch: row as Record<string, unknown> } }).then((res) => {
          // Le serveur répond sans erreur quand aucune ligne n'a bougé
          // (événement introuvable, session d'un autre compte) : c'est un échec.
          if (!res?.ok) throw new Error("Modification non enregistrée");
        }),
      );
      coupleSaveQueue.current = save.catch(() => undefined);
      await save;
    },
    [eventId],
  );

  const updateCouple = useCallback<WeddingState["updateCouple"]>(
    async (patch) => {
      try {
        await saveCouple(patch);
      } catch (e) {
        console.error("updateCouple", e);
      }
    },
    [saveCouple],
  );

  const addCeremony = useCallback<WeddingState["addCeremony"]>(
    async (c) => {
      const id = uid();
      const publicSlug = slugify(c.name) || id.slice(0, 6);
      const created: Ceremony = { ...c, id, publicSlug };
      setCeremonies((prev) => [...prev, created].sort(compareCeremonies));
      if (eventId) {
        const row = {
          id,
          ...ceremonyToRow(created),
          sort_order: ceremonies.length,
        };
        try {
          await createOwnCeremonyFn({
            data: { eventId, row: row as Record<string, unknown> },
          });
        } catch (e) {
          console.error("addCeremony", e);
        }
      }
      return created;
    },
    [eventId, ceremonies.length],
  );

  const updateCeremony = useCallback<WeddingState["updateCeremony"]>(
    async (id, patch) => {
      setCeremonies((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...patch } : c)).sort(compareCeremonies),
      );
      if (eventId) {
        try {
          await saveOwnCeremony({
            data: { ceremonyId: id, patch: ceremonyToRow(patch) as Record<string, unknown> },
          });
        } catch (e) {
          console.error("updateCeremony", e);
        }
      }
    },
    [eventId],
  );

  const removeCeremony = useCallback<WeddingState["removeCeremony"]>(
    async (id) => {
      const affected = guests.filter(
        (g) => g.ceremonyIds.includes(id) || g.rsvps.some((r) => r.ceremonyId === id),
      );
      setCeremonies((prev) => prev.filter((c) => c.id !== id));
      setGuests((prev) =>
        prev.map((g) => ({
          ...g,
          ceremonyIds: g.ceremonyIds.filter((cid) => cid !== id),
          rsvps: g.rsvps.filter((r) => r.ceremonyId !== id),
        })),
      );
      if (eventId) {
        // Le nettoyage des fiches invités — `ceremony_ids` et `rsvps`, qui
        // dupliquent l'information — est désormais fait en base, dans la même
        // transaction que la suppression, et non plus invité par invité depuis
        // le navigateur.
        try {
          await deleteOwnCeremonyFn({ data: { ceremonyId: id } });
        } catch (e) {
          console.error("removeCeremony", e);
        }
      }
    },
    [eventId, guests],
  );

  const addGuest = useCallback<WeddingState["addGuest"]>(
    async (g) => {
      const id = uid();
      const rsvps =
        g.rsvps ??
        g.ceremonyIds.map((cid) => ({
          ceremonyId: cid,
          status: "en_attente" as RSVPStatus,
          plusOnes: 0,
        }));
      const created: Guest = { ...g, id, rsvps };
      setGuests((prev) => [created, ...prev]);
      if (eventId) {
        const row = { id, ...guestToRow(created) };
        let token: string | undefined;
        try {
          const res = await createOwnGuestsFn({
            data: { eventId, rows: [row as Record<string, unknown>] },
          });
          token = (res.guests[0]?.invite_token as string | null) ?? undefined;
        } catch (e) {
          console.error("addGuest", e);
        }
        if (token) {
          created.inviteToken = token;
          setGuests((prev) => prev.map((x) => (x.id === id ? { ...x, inviteToken: token } : x)));
        }
      }
      return created;
    },
    [eventId],
  );

  const addGuests = useCallback<WeddingState["addGuests"]>(
    async (list) => {
      if (list.length === 0) return 0;
      const created: Guest[] = list.map((g) => ({
        ...g,
        id: uid(),
        rsvps: g.ceremonyIds.map((cid) => ({
          ceremonyId: cid,
          status: "en_attente" as RSVPStatus,
          plusOnes: 0,
        })),
      }));
      setGuests((prev) => [...created, ...prev]);
      if (!eventId) return created.length;

      let saved = 0;
      for (let i = 0; i < created.length; i += 100) {
        const chunk = created.slice(i, i + 100);
        const rows = chunk.map((g) => ({ id: g.id, ...guestToRow(g) }));
        let created2: Record<string, unknown>[];
        try {
          const res = await createOwnGuestsFn({
            data: { eventId, rows: rows as Record<string, unknown>[] },
          });
          created2 = res.guests as Record<string, unknown>[];
        } catch (e) {
          console.error("addGuests", e);
          const failed = new Set(chunk.map((g) => g.id));
          setGuests((prev) => prev.filter((g) => !failed.has(g.id)));
          continue;
        }
        saved += chunk.length;
        const tokens = new Map(
          created2.map((r) => [r.id as string, (r.invite_token as string | null) ?? null]),
        );
        setGuests((prev) =>
          prev.map((g) => (tokens.get(g.id) ? { ...g, inviteToken: tokens.get(g.id)! } : g)),
        );
      }
      return saved;
    },
    [eventId],
  );

  const updateGuest = useCallback<WeddingState["updateGuest"]>(
    async (id, patch) => {
      setGuests((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
      if (eventId) {
        try {
          await saveOwnGuest({
            data: { guestId: id, patch: guestToRow(patch) as Record<string, unknown> },
          });
        } catch (e) {
          console.error("updateGuest", e);
        }
      }
    },
    [eventId],
  );

  const removeGuest = useCallback<WeddingState["removeGuest"]>(
    async (id) => {
      setGuests((prev) => prev.filter((g) => g.id !== id));
      if (eventId) {
        try {
          await deleteOwnGuestFn({ data: { guestId: id } });
        } catch (e) {
          console.error("removeGuest", e);
        }
      }
    },
    [eventId],
  );

  const setRsvp = useCallback<WeddingState["setRsvp"]>(
    async (guestId, ceremonyId, status, plusOnes) => {
      let nextRsvps: RSVP[] = [];
      setGuests((prev) =>
        prev.map((g) => {
          if (g.id !== guestId) return g;
          const existing = g.rsvps.find((r) => r.ceremonyId === ceremonyId);
          nextRsvps = existing
            ? g.rsvps.map((r) =>
                r.ceremonyId === ceremonyId
                  ? { ...r, status, plusOnes: plusOnes ?? r.plusOnes }
                  : r,
              )
            : [...g.rsvps, { ceremonyId, status, plusOnes: plusOnes ?? 0 }];
          return { ...g, rsvps: nextRsvps };
        }),
      );
      if (eventId) {
        await saveOwnGuest({
          data: { guestId, patch: { rsvps: nextRsvps as unknown as Record<string, unknown> } },
        });
      }
    },
    [eventId],
  );

  // La publication dépend de l'offre de l'événement : c'est le serveur qui
  // vérifie qu'elle est acquise, choisit le lien et fixe la durée en ligne.
  const publish = useCallback<WeddingState["publish"]>(
    async (opts) => {
      if (!eventId) return;
      const { publishEventNow } = await import("@/lib/offers.functions");
      const out = await publishEventNow({
        data: { eventId, slug: opts?.slug || couple.slug || null },
      });
      setCouple((c) => ({
        ...c,
        slug: out.slug ?? c.slug,
        isPublished: true,
        isLocked: true,
      }));
    },
    [eventId, couple.slug],
  );

  const unpublish = useCallback<WeddingState["unpublish"]>(async () => {
    setCouple((c) => ({ ...c, isPublished: false }));
    if (eventId) {
      await saveOwnWedding({
        data: { eventId, patch: { is_published: false } },
      });
    }
  }, [eventId]);

  const switchActiveWedding = useCallback<WeddingState["switchActiveWedding"]>(
    async (id) => {
      if (!session) return;
      if (id === activeEventId) return;
      const res = await setActiveWeddingFn({ data: { eventId: id } });
      // Supprimé entre-temps, dans un autre onglet.
      if (res.activeEventId !== id) throw new Error("Événement introuvable");
      loadedWeddingId.current = null;
      setActiveWeddingId(id);
    },
    [session, activeEventId],
  );

  const createNewWedding = useCallback<WeddingState["createNewWedding"]>(async () => {
    if (!session) return null;
    const userId = session.user.id;
    const empty = emptyCouple();
    const defaults = { ...coupleToRow(empty), onboarding_step: 0 };
    let wRow: WeddingRow;
    try {
      // La création désigne aussi le nouvel événement comme actif, côté
      // serveur : deux écritures qui allaient de pair, et qui n'ont plus à
      // faire deux allers-retours.
      const res = await createOwnWeddingFn({
        data: { defaults: defaults as Record<string, unknown> },
      });
      wRow = res.wedding as unknown as WeddingRow;
    } catch (e) {
      console.error("createNewWedding", e);
      return null;
    }
    setWeddings((prev) => [summarizeWedding(wRow), ...prev]);
    loadedWeddingId.current = null;
    setActiveWeddingId(wRow.id);
    return wRow.id;
  }, [session]);

  const deleteWedding = useCallback<WeddingState["deleteWedding"]>(
    async (id) => {
      if (!session) return false;
      const target = events.find((w) => w.id === id);
      if (target?.isPublished) return false;
      // Le serveur refuse aussi un événement publié : la règle ne vit plus
      // seulement dans le navigateur.
      try {
        const res = await deleteOwnWeddingFn({ data: { eventId: id } });
        if (!res.ok) return false;
      } catch (e) {
        console.error("deleteWedding", e);
        return false;
      }
      const remaining = events.filter((w) => w.id !== id);
      setWeddings(remaining);
      if (activeEventId === id) {
        const next = remaining[0]?.id ?? null;
        await setActiveWeddingFn({ data: { eventId: next } });
        loadedWeddingId.current = null;
        setActiveWeddingId(next);
      }
      return true;
    },
    [session, events, activeEventId],
  );

  const duplicateWedding = useCallback<WeddingState["duplicateWedding"]>(
    async (id) => {
      if (!session) return null;
      // La copie — mariage, cérémonies et frise — est faite côté serveur en une
      // transaction. Elle lisait auparavant la source depuis le navigateur puis
      // réinsérait morceau par morceau : une copie à moitié faite restait
      // possible, et la source n'était pas vérifiée comme étant la sienne.
      let newRow: WeddingRow;
      try {
        const res = await duplicateOwnWeddingFn({ data: { eventId: id } });
        if (!res.wedding) return null;
        newRow = res.wedding as unknown as WeddingRow;
      } catch (e) {
        console.error("duplicateWedding", e);
        return null;
      }
      setWeddings((prev) => [summarizeWedding(newRow), ...prev]);
      await setActiveWeddingFn({ data: { eventId: newRow.id } });
      loadedWeddingId.current = null;
      setActiveWeddingId(newRow.id);
      return newRow.id;
    },
    [session],
  );

  // Keep the events summary list in sync when active wedding's key fields change
  useEffect(() => {
    if (!eventId) return;
    setWeddings((prev) =>
      prev.map((w) =>
        w.id === eventId
          ? {
              ...w,
              partner1Name: couple.partner1Name,
              partner2Name: couple.partner2Name,
              eventDate: couple.eventDate || null,
              eventType: couple.eventType ?? "mariage",
              isPublished: couple.isPublished,
              slug: couple.slug ?? null,
            }
          : w,
      ),
    );
  }, [
    eventId,
    couple.partner1Name,
    couple.partner2Name,
    couple.eventDate,
    couple.eventType,
    couple.isPublished,
    couple.slug,
  ]);

  const value = useMemo<WeddingState>(
    () => ({
      eventId,
      loading,
      account,
      couple,
      ceremonies,
      guests,
      events,
      activeEventId,
      switchActiveWedding,
      refreshActiveWedding,
      createNewWedding,
      deleteWedding,
      duplicateWedding,
      signOut,
      saveWizardStep,
      saveDateStep,
      updateCouple,
      previewCouple,
      previewCeremonies,
      saveCouple,
      addCeremony,
      updateCeremony,
      removeCeremony,
      addGuest,
      addGuests,
      updateGuest,

      removeGuest,
      setRsvp,
      publish,
      unpublish,
    }),
    [
      eventId,
      loading,
      account,
      couple,
      ceremonies,
      guests,
      events,
      activeEventId,
      switchActiveWedding,
      refreshActiveWedding,
      createNewWedding,
      deleteWedding,
      duplicateWedding,
      signOut,
      saveWizardStep,
      saveDateStep,
      updateCouple,
      previewCouple,
      previewCeremonies,
      saveCouple,
      addCeremony,
      updateCeremony,
      removeCeremony,
      addGuest,
      addGuests,
      updateGuest,
      removeGuest,
      setRsvp,
      publish,
      unpublish,
    ],
  );

  return <WeddingContext.Provider value={value}>{children}</WeddingContext.Provider>;
}

export function useWedding(): WeddingState {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error("useWedding must be used within WeddingProvider");
  return ctx;
}

// Helpers ------------------------------------------------------------

/** Un événement devient "passé" à J+1 (date strictement antérieure à aujourd'hui). */
export function isPastEvent(dateISO: string | null | undefined): boolean {
  if (!dateISO) return false;
  const target = new Date(dateISO + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return target.getTime() < today.getTime();
}

export function daysUntil(dateISO: string): number {
  if (!dateISO) return 0;
  const target = new Date(dateISO + "T00:00:00");
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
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

export function formatShortDate(dateISO: string): string {
  if (!dateISO) return "À définir";
  return new Date(dateISO + "T00:00:00").toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function nextCeremony(ceremonies: Ceremony[]): Ceremony | undefined {
  const now = Date.now();
  return [...ceremonies]
    .filter(
      (c) => c.date && new Date(c.date + "T" + (ceremonyTimeStart(c) || "00:00")).getTime() >= now,
    )
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) || ceremonyTimeStart(a).localeCompare(ceremonyTimeStart(b)),
    )[0];
}

/** Personnes attendues : chaque invité confirmé + ses accompagnants (le plus élevé sur ses étapes). */
export function confirmedHeadcount(guests: Guest[]): number {
  return guests.reduce((sum, g) => {
    const confirmed = g.rsvps.filter((r) => r.status === "confirmé");
    if (confirmed.length === 0) return sum;
    const plus = confirmed.reduce((n, r) => Math.max(n, r.plusOnes ?? 0), 0);
    return sum + 1 + plus;
  }, 0);
}

export function guestStats(guests: Guest[], ceremonyId?: string) {
  const flat = ceremonyId
    ? guests
        .filter((g) => g.ceremonyIds.includes(ceremonyId))
        .map((g) => g.rsvps.find((r) => r.ceremonyId === ceremonyId)?.status ?? "en_attente")
    : guests.flatMap((g) => g.rsvps.map((r) => r.status));

  const total = flat.length;
  const confirmés = flat.filter((s) => s === "confirmé").length;
  const en_attente = flat.filter((s) => s === "en_attente" || s === "sans_reponse").length;
  const déclinés = flat.filter((s) => s === "décliné").length;
  return { total, confirmés, en_attente, déclinés };
}

/** Single source of truth for the setup checklist (home progress + header dot). Publishing is tracked separately via couple.isPublished. */
export function configProgress(state: { couple: Couple; ceremonies: Ceremony[] }) {
  const { couple, ceremonies } = state;
  const flags = {
    infos: !!couple.partner1Name && !!couple.partner2Name && !!couple.eventDate,
    theme: !!couple.theme,
    programme: ceremonies.some((c) => !!c.date),
    page: !!couple.heroImageUrl,
    invites: !!couple.rsvpEnabled,
  };
  const done = Object.values(flags).filter(Boolean).length;
  const total = Object.keys(flags).length;
  const pct = Math.round((done / total) * 100);
  return { pct, done, total, flags };
}
