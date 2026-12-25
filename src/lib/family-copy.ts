/**
 * Mots de l'éditeur qui dépendent du type d'événement. Les libellés des noms
 * reprennent ceux du parcours de création (onboarding.prenoms).
 */
export interface FamilyCopy {
  namesTitle: string;
  first: string;
  second: string;
  dateLabel: string;
  /** Le nom de la première étape du programme, quand on la crée pour vous. */
  firstStep: string;
  registryTitle: string;
  themeBlockTitle: string;
}

const COPY: Record<string, FamilyCopy> = {
  mariage: {
    namesTitle: "Vos prénoms",
    first: "Prénom de la mariée",
    second: "Prénom du marié",
    dateLabel: "Date du mariage",
    firstStep: "Cérémonie",
    registryTitle: "Liste de mariage",
    themeBlockTitle: "Thème du mariage",
  },
  anniversaire: {
    namesTitle: "Qui est à l'honneur",
    first: "Prénom",
    second: "Ce que l'on fête (facultatif)",
    dateLabel: "Date de l'anniversaire",
    firstStep: "La fête",
    registryTitle: "Liste de cadeaux",
    themeBlockTitle: "Thème de la fête",
  },
  bapteme: {
    namesTitle: "Qui est à l'honneur",
    first: "Prénom de l'enfant",
    second: "Âge (facultatif)",
    dateLabel: "Date du baptême",
    firstStep: "Le baptême",
    registryTitle: "Liste de cadeaux",
    themeBlockTitle: "Thème du baptême",
  },
  entreprise: {
    namesTitle: "Noms affichés",
    first: "Nom de l'entreprise",
    second: "Nom de l'événement (facultatif)",
    dateLabel: "Date de l'événement",
    firstStep: "L'événement",
    registryTitle: "Liste de cadeaux",
    themeBlockTitle: "Thème de l'événement",
  },
  inauguration: {
    namesTitle: "Noms affichés",
    first: "Nom de l'entreprise ou du lieu",
    second: "Nom de l'événement (facultatif)",
    dateLabel: "Date de l'inauguration",
    firstStep: "L'inauguration",
    registryTitle: "Liste de cadeaux",
    themeBlockTitle: "Thème de l'événement",
  },
  hommage: {
    namesTitle: "Personne honorée",
    first: "Prénom et nom",
    second: "Dates (facultatif)",
    dateLabel: "Date de l'hommage",
    firstStep: "La cérémonie",
    registryTitle: "Soutien à la famille",
    themeBlockTitle: "Pensée",
  },
  autres: {
    namesTitle: "Noms affichés",
    first: "Nom de la soirée ou de l'organisateur",
    second: "Sous-titre (facultatif)",
    dateLabel: "Date de l'événement",
    firstStep: "La soirée",
    registryTitle: "Liste de cadeaux",
    themeBlockTitle: "Thème de l'événement",
  },
};

export function familyCopy(family: string | null | undefined): FamilyCopy {
  return COPY[family ?? ""] ?? COPY.autres;
}
