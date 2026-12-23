import { isV2Theme, V2_THEME_DEFS } from "@/lib/themes-v2";

export type GuestFamily = "mariage" | "entreprise" | "anniversaire" | "bapteme" | "hommage";

export function familyOfTheme(theme: string | null | undefined): GuestFamily {
  if (!isV2Theme(theme)) return "mariage";
  return (V2_THEME_DEFS[theme].eventFamilies?.[0] as GuestFamily) ?? "mariage";
}

/** « Vous êtes… » : le lien de l'auteur avec les hôtes. */
export function relationsFor(family: GuestFamily): string[] {
  if (family === "mariage")
    return ["Famille de la mariée", "Famille du marié", "Amis", "Collègues", "Autre"];
  if (family === "entreprise") return ["Client", "Partenaire", "Collègue", "Autre"];
  return ["Famille", "Amis", "Collègues", "Autre"];
}

/** Filtres de lecture : regroupe les liens proches (les deux familles des mariés). */
export function readFiltersFor(
  family: GuestFamily,
): { label: string; match: (r: string) => boolean }[] {
  if (family === "entreprise")
    return [
      { label: "Clients", match: (r) => r === "Client" },
      { label: "Partenaires", match: (r) => r === "Partenaire" },
      { label: "Collègues", match: (r) => r === "Collègue" },
    ];
  return [
    { label: "Famille", match: (r) => r.startsWith("Famille") },
    { label: "Amis", match: (r) => r === "Amis" },
    { label: "Collègues", match: (r) => r === "Collègues" },
  ];
}

/** Débuts de message proposés sous le champ. */
export function suggestionsFor(family: GuestFamily): string[] {
  switch (family) {
    case "anniversaire":
      return ["Joyeux anniversaire", "Encore de belles années", "Profite bien de ta journée"];
    case "bapteme":
      return [
        "Bienvenue dans la famille",
        "Que Dieu bénisse cet enfant",
        "Tous nos vœux de bonheur",
      ];
    case "hommage":
      return ["Toutes nos condoléances", "Nous pensons fort à vous", "Son souvenir restera vivant"];
    case "entreprise":
      return ["Bravo pour cette belle réussite", "Merci pour l'invitation", "Longue vie au projet"];
    default:
      return ["Tous nos vœux de bonheur", "Que Dieu bénisse votre union", "Longue vie aux mariés"];
  }
}

/** Qui reçoit les messages : « les mariés », « les hôtes »… */
export function hostsWord(family: GuestFamily): string {
  return family === "mariage" ? "les mariés" : family === "hommage" ? "la famille" : "les hôtes";
}
