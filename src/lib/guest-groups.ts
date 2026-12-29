/**
 * Les groupes d'invités, selon le type d'événement. Partagé par la fiche d'un
 * invité, les listes, l'export et la répartition automatique des tables.
 */
import type { EventFamily } from "@/server/types";

const GROUPS_MARIAGE = [
  { value: "parent_mariee", label: "Famille de la mariée" },
  { value: "parent_marie", label: "Famille du marié" },
  { value: "ami_mariee", label: "Amis de la mariée" },
  { value: "ami_marie", label: "Amis du marié" },
  { value: "collegue_mariee", label: "Collègues de la mariée" },
  { value: "collegue_marie", label: "Collègues du marié" },
  { value: "autre", label: "Autre" },
];

const GROUPS_PRO = [
  { value: "vip", label: "VIP" },
  { value: "intervenant", label: "Intervenant" },
  { value: "partenaire", label: "Partenaire" },
  { value: "collegue", label: "Collègue" },
  { value: "autre", label: "Autre" },
];

const GROUPS_FETE = [
  { value: "famille", label: "Famille" },
  { value: "ami", label: "Amis" },
  { value: "collegue", label: "Collègues" },
  { value: "vip", label: "VIP" },
  { value: "autre", label: "Autre" },
];

const GROUPS_BAPTEME = [
  { value: "famille", label: "Famille" },
  { value: "parrain_marraine", label: "Parrain et marraine" },
  { value: "ami", label: "Amis" },
  { value: "collegue", label: "Collègues" },
  { value: "autre", label: "Autre" },
];

const GROUPS_SOIREE = [
  { value: "vip", label: "VIP" },
  { value: "partenaire", label: "Partenaires" },
  { value: "ami", label: "Amis" },
  { value: "famille", label: "Famille" },
  { value: "collegue", label: "Collègues" },
  { value: "autre", label: "Autre" },
];

const GROUPS_HOMMAGE = [
  { value: "famille", label: "Famille" },
  { value: "ami", label: "Amis" },
  { value: "collegue", label: "Collègues" },
  { value: "voisin", label: "Voisins" },
  { value: "autre", label: "Autre" },
];

export function guestGroupsFor(family: EventFamily) {
  if (family === "mariage") return GROUPS_MARIAGE;
  if (family === "entreprise" || family === "inauguration") return GROUPS_PRO;
  if (family === "bapteme") return GROUPS_BAPTEME;
  if (family === "hommage") return GROUPS_HOMMAGE;
  if (family === "autres") return GROUPS_SOIREE;
  return GROUPS_FETE;
}

/** Libellé d'un groupe, toutes familles confondues. */
export function guestGroupLabel(value: string): string | undefined {
  return [
    ...GROUPS_MARIAGE,
    ...GROUPS_PRO,
    ...GROUPS_FETE,
    ...GROUPS_BAPTEME,
    ...GROUPS_HOMMAGE,
  ].find((g) => g.value === value)?.label;
}

/** Le groupe d'un invité : le nom saisi à la main, sinon celui choisi dans sa fiche. */
export function guestGroupOf(guest: {
  groupName?: string | null;
  guestType?: string | null;
}): string | undefined {
  if (guest.groupName) return guest.groupName;
  if (!guest.guestType || guest.guestType === "autre") return undefined;
  return guestGroupLabel(guest.guestType);
}
