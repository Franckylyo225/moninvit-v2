import { DC_CATALOG } from "./catalog.gen";
import type { DcCatalogEntry } from "./types";

/**
 * Quels modèles chaque type d'événement propose, dans l'ordre de la galerie,
 * et quelle variante de la maquette il utilise (anniversaire ou baptême,
 * entreprise ou gala). Le premier modèle proposé de chaque liste est celui par défaut
 * (voir lib/opening-rules.ts pour ceux que l'administration retire).
 */
const MARIAGE = [
  "o01",
  "o02",
  "o03",
  "o04",
  "o05",
  "o06",
  "o07",
  "o08",
  "o09",
  "o10",
  "o15",
  "o16",
  "o17",
  "o20",
  "o37",
  "o38",
  "o39",
  "o40",
  "o41",
];
const FETE = ["o21", "o22", "o23", "o24", "o25", "o26"];
const PRO = ["o28", "o29", "o30", "o31", "o32", "o33", "o34", "o35", "o36", "o18", "o19"];

const BY_FAMILY: Record<string, string[]> = {
  mariage: MARIAGE,
  anniversaire: ["o11", ...FETE],
  bapteme: FETE,
  entreprise: PRO,
  inauguration: ["o35", ...PRO.filter((id) => id !== "o35")],
  autres: ["o19", ...PRO.filter((id) => id !== "o19")],
  hommage: ["o13", "o42", "o43", "o44", "o45", "o46"],
};

const VARIANT_BY_FAMILY: Record<string, string> = {
  anniversaire: "ann",
  bapteme: "bap",
  entreprise: "ent",
  inauguration: "ent",
  autres: "gala",
};

/** Les types d'événement qui ont leur propre liste, avec leur nom. */
export const OPENING_FAMILIES: Record<string, string> = {
  mariage: "Mariage",
  anniversaire: "Anniversaire",
  bapteme: "Baptême",
  entreprise: "Entreprise",
  inauguration: "Inauguration",
  autres: "Gala et autres",
  hommage: "Hommage",
};

/** Les types d'événement qui proposent ce modèle. */
export const dcFamiliesOf = (id: string): string[] =>
  Object.keys(BY_FAMILY).filter((f) => BY_FAMILY[f].includes(id));

export function normalizeFamily(family: string | null | undefined): string {
  return family && BY_FAMILY[family] ? family : "mariage";
}

export function isDcModelId(id: string | null | undefined): boolean {
  return !!id && /^o\d{2}$/.test(id) && DC_CATALOG.some((m) => m.id === id);
}

export function dcEntry(id: string): DcCatalogEntry | undefined {
  return DC_CATALOG.find((m) => m.id === id);
}

export function dcModelsFor(family: string | null | undefined): DcCatalogEntry[] {
  return BY_FAMILY[normalizeFamily(family)].map((id) => dcEntry(id)!).filter(Boolean);
}

export function dcAvailableFor(id: string, family: string | null | undefined): boolean {
  return BY_FAMILY[normalizeFamily(family)].includes(id);
}

/** La variante de la maquette à afficher pour ce type d'événement. */
export function dcVariantFor(entry: DcCatalogEntry, family: string | null | undefined): string {
  if (entry.variants.length === 1) return entry.variants[0];
  const wanted = VARIANT_BY_FAMILY[normalizeFamily(family)];
  return wanted && entry.variants.includes(wanted) ? wanted : entry.variants[0];
}
