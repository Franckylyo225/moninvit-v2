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
  /** Le texte d'accueil de la page, tel que les thèmes le nomment. */
  messageTitle: string;
  messagePlaceholder: string;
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
    messageTitle: "Le mot des mariés",
    messagePlaceholder: "Ex : c'est avec joie que nous vous invitons à partager ce jour avec nous.",
  },
  anniversaire: {
    namesTitle: "Qui est à l'honneur",
    first: "Prénom",
    second: "Ce que l'on fête (facultatif)",
    dateLabel: "Date de l'anniversaire",
    firstStep: "La fête",
    registryTitle: "Liste de cadeaux",
    themeBlockTitle: "Thème de la fête",
    messageTitle: "Votre mot d'accueil",
    messagePlaceholder: "Ex : une année de plus, ça se fête avec vous. Venez comme vous êtes.",
  },
  bapteme: {
    namesTitle: "Qui est à l'honneur",
    first: "Prénom de l'enfant",
    second: "Âge (facultatif)",
    dateLabel: "Date du baptême",
    firstStep: "Le baptême",
    registryTitle: "Liste de cadeaux",
    themeBlockTitle: "Thème du baptême",
    messageTitle: "Le mot des parents",
    messagePlaceholder: "Ex : nous avons la joie de vous inviter au baptême de notre enfant.",
  },
  entreprise: {
    namesTitle: "Noms affichés",
    first: "Nom de l'entreprise",
    second: "Nom de l'événement (facultatif)",
    dateLabel: "Date de l'événement",
    firstStep: "L'événement",
    registryTitle: "Liste de cadeaux",
    themeBlockTitle: "Thème de l'événement",
    messageTitle: "Le mot d'accueil",
    messagePlaceholder: "Ex : nous serons heureux de vous accueillir pour cette soirée.",
  },
  inauguration: {
    namesTitle: "Noms affichés",
    first: "Nom de l'entreprise ou du lieu",
    second: "Nom de l'événement (facultatif)",
    dateLabel: "Date de l'inauguration",
    firstStep: "L'inauguration",
    registryTitle: "Liste de cadeaux",
    themeBlockTitle: "Thème de l'événement",
    messageTitle: "Le mot d'accueil",
    messagePlaceholder: "Ex : nous serons heureux de vous ouvrir nos portes.",
  },
  hommage: {
    namesTitle: "Personne honorée",
    first: "Prénom et nom",
    second: "Dates (facultatif)",
    dateLabel: "Date de l'hommage",
    firstStep: "La cérémonie",
    registryTitle: "Soutien à la famille",
    themeBlockTitle: "Pensée",
    messageTitle: "Avis de décès",
    messagePlaceholder: "Ex : la famille a la douleur de vous faire part du décès de…",
  },
  autres: {
    namesTitle: "Noms affichés",
    first: "Nom de la soirée ou de l'organisateur",
    second: "Sous-titre (facultatif)",
    dateLabel: "Date de l'événement",
    firstStep: "La soirée",
    registryTitle: "Liste de cadeaux",
    themeBlockTitle: "Thème de l'événement",
    messageTitle: "Votre mot d'accueil",
    messagePlaceholder: "Ex : nous serons heureux de vous retrouver pour cette soirée.",
  },
};

export function familyCopy(family: string | null | undefined): FamilyCopy {
  return COPY[family ?? ""] ?? COPY.autres;
}
