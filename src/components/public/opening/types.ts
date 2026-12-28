import { DC_CATALOG } from "./dc/catalog.gen";
import { THEMED_OPENING_ID } from "./themed";

/** Les modèles d'avant les maquettes de 2026-12 : réservés aux pages déjà publiées qui les affichent. */
export type LegacyOpeningModel =
  | "classique"
  | "presse"
  | "olive"
  | "arche_floral"
  | "romantique"
  | "editorial_date"
  | "prenoms_xxl"
  | "chiffres_geants"
  | "save_the_date"
  | "monogramme";

/** Modèle d'ouverture : un ancien modèle, ou une maquette « oNN » (voir dc/catalog.gen.ts). */
export type OpeningModel = LegacyOpeningModel | `o${string}`;

export type OpeningEffect = "tap" | "swipe_up" | "swipe_down";

export const OPENING_EFFECTS: Array<{
  id: OpeningEffect;
  label: string;
  hint: string;
}> = [
  { id: "tap", label: "Toucher pour ouvrir", hint: "Tapez pour ouvrir" },
  { id: "swipe_up", label: "Glisser vers le haut", hint: "Glissez vers le haut" },
  { id: "swipe_down", label: "Glisser vers le bas", hint: "Glissez vers le bas" },
];

export const OPENING_EFFECT_LABEL: Record<OpeningEffect, string> = {
  tap: "Tapez pour ouvrir",
  swipe_up: "Glissez vers le haut",
  swipe_down: "Glissez vers le bas",
};

/**
 * Réglages qu'un modèle sait réellement afficher. L'éditeur s'en sert pour ne
 * proposer que les champs utiles : un champ absent de cette liste n'est pas
 * masqué au hasard, il n'existe simplement pas pour ce modèle.
 */
export type OpeningField =
  "photo" | "color" | "backgroundMode" | "kicker" | "tapLabel" | "quote" | "textTone";

export interface OpeningModelMeta {
  id: OpeningModel;
  label: string;
  description: string;
  defaultEffect: OpeningEffect;
  defaultColor?: string;
  fields: OpeningField[];
  /**
   * Modèle des maquettes : son animation est dessinée avec lui (pas de choix
   * du geste) et il affiche toujours la date et le lieu.
   */
  designed?: boolean;
}

export function modelSupports(meta: OpeningModelMeta, field: OpeningField): boolean {
  return meta.fields.includes(field);
}

const FIELD_LABELS: Record<OpeningField, string> = {
  photo: "photo",
  color: "couleur",
  backgroundMode: "fond",
  kicker: "petite phrase",
  tapLabel: "texte du bouton",
  quote: "citation",
  textTone: "lisibilité du texte",
};

/** « photo, couleur, bandeau défilant » — pour annoncer ce que le modèle permet de régler. */
export function modelFieldsLabel(meta: OpeningModelMeta): string {
  return meta.fields.map((f) => FIELD_LABELS[f]).join(", ");
}

/**
 * Anciens modèles, dans l'ordre de leur galerie. Ils ne sont plus proposés
 * qu'aux pages publiées qui en affichent déjà un (voir legacyOpeningsAllowed).
 */
export const OPENING_MODELS: Array<OpeningModelMeta & { id: LegacyOpeningModel }> = [
  {
    id: "classique",
    label: "Classique",
    description: "Ornements floraux, prénoms et date. Le modèle historique.",
    defaultEffect: "tap",
    fields: ["photo", "backgroundMode", "kicker", "tapLabel"],
  },
  {
    id: "presse",
    label: "Presse",
    description: "Fond blanc épuré, prénoms en majuscules, photo verticale.",
    defaultEffect: "tap",
    fields: ["photo"],
  },
  {
    id: "olive",
    label: "Olive",
    description: "Fond uni coloré, titre script et photo encadrée.",
    defaultEffect: "tap",
    defaultColor: "#6B7A4F",
    fields: ["photo", "color"],
  },
  {
    id: "arche_floral",
    label: "Arche florale",
    description: "Photo plein écran et arche colorée avec médaillon.",
    defaultEffect: "swipe_up",
    defaultColor: "#B4654A",
    fields: ["photo", "color"],
  },
  {
    id: "romantique",
    label: "Romantique",
    description: "Fond crème, grand script et photo en arche.",
    defaultEffect: "tap",
    fields: ["photo"],
  },
  {
    id: "editorial_date",
    label: "Date éditoriale",
    description: "Photo plein écran et date monumentale superposée.",
    defaultEffect: "tap",
    fields: ["photo", "quote", "textTone"],
  },
  {
    id: "prenoms_xxl",
    label: "Prénoms XXL",
    description: "Photo encadrée par vos deux prénoms en très grand.",
    defaultEffect: "swipe_up",
    defaultColor: "#EFE9DC",
    fields: ["photo", "color"],
  },
  {
    id: "chiffres_geants",
    label: "Chiffres géants",
    description: "Votre date en très grands chiffres, prénoms en script.",
    defaultEffect: "tap",
    defaultColor: "#FBFAF8",
    fields: ["color"],
  },
  {
    id: "save_the_date",
    label: "Réservez la date",
    description: "Grandes capitales serif et « the » calligraphié.",
    defaultEffect: "tap",
    defaultColor: "#7C7F63",
    fields: ["color"],
  },
  {
    id: "monogramme",
    label: "Monogramme",
    description: "Vos initiales, filets fins et date empilée.",
    defaultEffect: "tap",
    defaultColor: "#FCFCFB",
    fields: ["color"],
  },
];

/** L'ouverture dessinée avec le thème de l'invitation : elle change avec lui. */
export const THEMED_OPENING_META: OpeningModelMeta = {
  id: THEMED_OPENING_ID,
  label: "Assortie au thème",
  description: "Dessinée avec votre thème, dans ses couleurs et ses polices.",
  defaultEffect: "tap",
  fields: [],
  designed: true,
};

export function openingModelMeta(id: OpeningModel | string | null | undefined): OpeningModelMeta {
  if (id === THEMED_OPENING_ID) return THEMED_OPENING_META;
  const dc = DC_CATALOG.find((m) => m.id === id);
  if (dc) {
    const fields: OpeningField[] = [];
    if (dc.photo) fields.push("photo");
    if (dc.keys.includes("phrase")) fields.push("quote");
    return {
      id: dc.id as OpeningModel,
      label: dc.label,
      description: "",
      defaultEffect: "tap",
      fields,
      designed: true,
    };
  }
  return OPENING_MODELS.find((m) => m.id === id) ?? OPENING_MODELS[0];
}

export interface OpeningPageConfig {
  color?: string | null;
  photoUrl?: string | null;
  quote?: string | null;
  textTone?: "auto" | "light" | "dark" | null;
}

export interface OpeningModelProps {
  partner1Name: string;
  partner2Name: string;
  dateLabel: string;
  numericDate: string;
  city?: string | null;
  photoUrl?: string | null;
  color: string;
  accent: string;
  fontHeading: string;
  fontBody: string;
  showDate: boolean;
  /** « Bonjour Awa » quand l'invité arrive via son lien personnel. */
  greeting?: string | null;
  effectLabel: string;
  effect?: OpeningEffect;
  quote?: string | null;
  textTone?: "auto" | "light" | "dark" | null;
}

export function formatOpeningDate(date?: string | null): string {
  if (!date) return "";
  // Le jour tel quel : lu en temps universel, il reculerait d'un jour en Amérique.
  const d = new Date(`${date.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}
