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
  /** Petites phrases proposées au-dessus des noms ; la première sert de défaut. */
  captions: string[];
  /** Petites phrases proposées pour la page d'ouverture. */
  openingKickers: string[];
  storyTitle: string;
  storyDescription: string;
  galleryDescription: string;
  guestbookTitle: string;
  guestbookDescription: string;
  dressTitle: string;
  dressPlaceholder: string;
  registryEyebrow: string;
  registryDescription: string;
  registryNotePlaceholder: string;
  accommodationPlaceholder: string;
  /** Le jour même, à la place du compte à rebours. */
  todayTitle: string;
  todayText: string;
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
    captions: ["Nous nous marions", "Ils se disent oui", "Réservez la date", "Pour toujours"],
    openingKickers: [
      "Vous êtes invité(e)",
      "Réservez la date",
      "Nous nous marions",
      "Avec joie, nous vous convions",
    ],
    storyTitle: "Notre histoire",
    storyDescription: "La rencontre, la demande",
    galleryDescription: "Vos photos en grand, en mosaïque ou en défilement",
    guestbookTitle: "Livre d'or",
    guestbookDescription: "Les mots de vos invités",
    dressTitle: "Dress code",
    dressPlaceholder: "Ex : tenue de soirée. Pagne bienvenu, accents dorés et terracotta.",
    registryEyebrow: "Vos cadeaux",
    registryDescription: "Boutiques et liens de vos cadeaux",
    registryNotePlaceholder:
      "Ex : votre présence est notre plus beau cadeau. Pour ceux qui le souhaitent, notre liste est disponible chez :",
    accommodationPlaceholder:
      "Ex : hôtel partenaire à 5 min, tarif préférentiel avec le code MARIAGE2027.",
    todayTitle: "C'est le grand jour !",
    todayText:
      "Bienvenue à notre célébration ! Nous sommes profondément touchés de partager ces instants précieux à vos côtés.",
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
    captions: [
      "On fête ça ensemble",
      "Vous êtes invité(e)",
      "Une année de plus",
      "Réservez la date",
    ],
    openingKickers: ["Vous êtes invité(e)", "Réservez la date", "On fête ça ensemble"],
    storyTitle: "Son histoire",
    storyDescription: "Les grandes étapes de sa vie",
    galleryDescription: "Vos photos en grand, en mosaïque ou en défilement",
    guestbookTitle: "Livre d'or",
    guestbookDescription: "Les vœux de vos invités",
    dressTitle: "Dress code",
    dressPlaceholder: "Ex : venez en blanc, avec une touche de couleur.",
    registryEyebrow: "Les cadeaux",
    registryDescription: "Boutiques et liens de vos cadeaux",
    registryNotePlaceholder:
      "Ex : votre présence suffit. Pour ceux qui le souhaitent, quelques idées sont disponibles chez :",
    accommodationPlaceholder: "Ex : hôtel à 5 min de la salle, réservation conseillée.",
    todayTitle: "C'est aujourd'hui !",
    todayText: "Merci de fêter ce jour avec nous. Nous avons hâte de vous retrouver.",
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
    captions: [
      "Son baptême",
      "Vous êtes invité(e)",
      "Avec joie, nous vous convions",
      "Réservez la date",
    ],
    openingKickers: ["Vous êtes invité(e)", "Avec joie, nous vous convions", "Réservez la date"],
    storyTitle: "Ses premiers pas",
    storyDescription: "L'attente, la naissance, les premiers mois",
    galleryDescription: "Vos photos en grand, en mosaïque ou en défilement",
    guestbookTitle: "Livre d'or",
    guestbookDescription: "Les vœux de vos proches",
    dressTitle: "Dress code",
    dressPlaceholder: "Ex : tons clairs, tenue de cérémonie.",
    registryEyebrow: "Les cadeaux",
    registryDescription: "Boutiques et liens de vos cadeaux",
    registryNotePlaceholder:
      "Ex : votre présence suffit. Pour ceux qui le souhaitent, une liste est disponible chez :",
    accommodationPlaceholder: "Ex : hôtel à 5 min de l'église, réservation conseillée.",
    todayTitle: "C'est aujourd'hui !",
    todayText: "Merci de partager ce jour avec notre famille. Nous avons hâte de vous retrouver.",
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
    captions: ["Vous êtes invité(e)", "Nous avons le plaisir de vous convier", "Réservez la date"],
    openingKickers: [
      "Vous êtes invité(e)",
      "Nous avons le plaisir de vous convier",
      "Réservez la date",
    ],
    storyTitle: "Notre histoire",
    storyDescription: "Les étapes de votre entreprise",
    galleryDescription: "Vos photos en grand, en mosaïque ou en défilement",
    guestbookTitle: "Livre d'or",
    guestbookDescription: "Les mots de vos invités",
    dressTitle: "Dress code",
    dressPlaceholder: "Ex : tenue de ville. Badge remis à l'accueil.",
    registryEyebrow: "Les cadeaux",
    registryDescription: "Boutiques et liens",
    registryNotePlaceholder: "Ex : votre présence suffit.",
    accommodationPlaceholder: "Ex : hôtel partenaire à 5 min, tarif négocié pour nos invités.",
    todayTitle: "C'est aujourd'hui !",
    todayText: "Nous sommes heureux de vous accueillir aujourd'hui.",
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
    captions: ["Vous êtes invité(e)", "Nous avons le plaisir de vous convier", "Réservez la date"],
    openingKickers: [
      "Vous êtes invité(e)",
      "Nous avons le plaisir de vous convier",
      "Réservez la date",
    ],
    storyTitle: "Le projet",
    storyDescription: "Du premier plan à l'ouverture",
    galleryDescription: "Vos photos en grand, en mosaïque ou en défilement",
    guestbookTitle: "Livre d'or",
    guestbookDescription: "Les mots de vos invités",
    dressTitle: "Dress code",
    dressPlaceholder: "Ex : tenue de ville.",
    registryEyebrow: "Les cadeaux",
    registryDescription: "Boutiques et liens",
    registryNotePlaceholder: "Ex : votre présence suffit.",
    accommodationPlaceholder: "Ex : hôtel partenaire à 5 min, tarif négocié pour nos invités.",
    todayTitle: "C'est aujourd'hui !",
    todayText: "Nous sommes heureux de vous accueillir aujourd'hui.",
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
    captions: ["En sa mémoire", "En hommage à", "Pour toujours dans nos cœurs"],
    openingKickers: ["En sa mémoire", "En hommage à", "La famille vous convie"],
    storyTitle: "Son parcours",
    storyDescription: "Les étapes de sa vie",
    galleryDescription: "Ses photos en grand, en mosaïque ou en défilement",
    guestbookTitle: "Registre de condoléances",
    guestbookDescription: "Les mots des proches pour la famille",
    dressTitle: "Tenue souhaitée",
    dressPlaceholder: "Ex : tenue sobre, blanc ou noir.",
    registryEyebrow: "Soutien",
    registryDescription: "Un message et une personne à joindre",
    registryNotePlaceholder:
      "Ex : la famille vous remercie de votre soutien. Pour toute contribution, vous pouvez joindre :",
    accommodationPlaceholder: "Ex : chambres disponibles à 5 min du lieu de la cérémonie.",
    todayTitle: "Aujourd'hui",
    todayText: "La famille vous remercie de votre présence.",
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
    captions: ["Vous êtes invité(e)", "Une soirée à partager", "Réservez la date"],
    openingKickers: ["Vous êtes invité(e)", "Réservez la date", "Une soirée à partager"],
    storyTitle: "L'histoire de l'événement",
    storyDescription: "Les étapes qui y ont mené",
    galleryDescription: "Vos photos en grand, en mosaïque ou en défilement",
    guestbookTitle: "Livre d'or",
    guestbookDescription: "Les mots de vos invités",
    dressTitle: "Dress code",
    dressPlaceholder: "Ex : tenue de soirée, une touche de doré.",
    registryEyebrow: "Les cadeaux",
    registryDescription: "Boutiques et liens de vos cadeaux",
    registryNotePlaceholder: "Ex : votre présence suffit.",
    accommodationPlaceholder: "Ex : hôtel partenaire à 5 min, réservation conseillée.",
    todayTitle: "C'est aujourd'hui !",
    todayText: "Nous avons hâte de vous retrouver.",
  },
};

export function familyCopy(family: string | null | undefined): FamilyCopy {
  return COPY[family ?? ""] ?? COPY.autres;
}

/**
 * La petite phrase d'un thème classique : celle de l'organisateur, sinon celle
 * du thème. Ces thèmes sont dessinés pour des mariages : un autre événement
 * prend la phrase de son type.
 */
export function captionFor(
  couple: { caption?: string | null; eventType?: string | null },
  themeDefault: string,
): string {
  if (couple.caption) return couple.caption;
  const type = couple.eventType ?? "mariage";
  return type === "mariage" ? themeDefault : familyCopy(type).captions[0];
}

/** Les outils Premium en une phrase, avec les mots de l'événement. */
export function premiumToolsLabel(kind: Parameters<typeof familyCopy>[0]): string {
  return kind === "hommage"
    ? "Budget, planning et registre de condoléances"
    : "Budget, planning, plan de table et livre d'or";
}
