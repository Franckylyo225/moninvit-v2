/** Libellés et couleurs des familles d'événements dans le back-office. */
export const FAMILY_LABEL: Record<string, string> = {
  mariage: "Mariage",
  entreprise: "Entreprise et gala",
  anniversaire: "Anniversaire",
  bapteme: "Baptême",
  hommage: "Hommage",
  autres: "Inauguration et autres",
};

export const FAMILY_COLOR: Record<string, string> = {
  mariage: "#16110F",
  entreprise: "#4A423E",
  anniversaire: "#E82050",
  bapteme: "#F3A9BB",
  hommage: "#C9BFB8",
  autres: "#EDE6E0",
};

export const FAMILY_ORDER = ["mariage", "anniversaire", "bapteme", "entreprise", "hommage", "autres"];

export const familyLabel = (f: string | null | undefined) => (f ? (FAMILY_LABEL[f] ?? f) : "—");
