import type { CreationFamily } from "@/lib/creation-fields";

/** Les noms d'exemple, tant que rien n'est saisi. */
export const NAMES_HINT: Record<CreationFamily, [string, string]> = {
  mariage: ["Aya", "Konan"],
  anniversaire: ["Mariam", "Ses 40 ans"],
  bapteme: ["Yanis", "8 mois"],
  entreprise: ["Atlantis Partners", "La Nuit des Partenaires"],
  autres: ["Soirée Ivoire", "Gala de fin d'année"],
  hommage: ["Kouassi Yao", "1948 – 2026"],
};

/** Les photos d'exemple des aperçus, par type d'événement. Jamais enregistrées dans l'événement. */
export const SAMPLE_PHOTO: Record<CreationFamily, string> = {
  mariage: "/media/evt-mariage.webp",
  anniversaire: "/media/evt-anniversaire.webp",
  bapteme: "/media/evt-bapteme.webp",
  entreprise: "/media/evt-inauguration.webp",
  autres: "/media/evt-gala.webp",
  hommage: "/images/wizard/hommage.webp",
};
