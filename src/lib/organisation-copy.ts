/**
 * Le contenu du budget, du planning et du plan de table selon le type
 * d'événement : postes de départ, tâches conseillées, exemples de saisie.
 *
 * Un séminaire n'a ni dot ni essayage, un hommage n'a pas de DJ. Chaque famille
 * a sa liste complète : rien n'est repris d'un mariage par défaut. Ces listes ne
 * servent qu'au départ, l'organisateur modifie tout ensuite.
 */

/** [tâche, catégorie, jours avant l'événement] */
export type SuggestedTask = [title: string, category: string, daysBefore: number];

export interface OrganisationCopy {
  /** Postes de départ du budget, huit au plus (une couleur par poste). */
  budget: string[];
  expensePlaceholder: string;
  budgetItemPlaceholder: string;
  /** Ce que les invités peuvent donner ; `null` quand l'idée n'a pas de sens. */
  fund: { title: string; text: string } | null;

  tasks: SuggestedTask[];
  /** Catégories proposées en plus de celles des tâches conseillées. */
  moreCategories: string[];
  /** Ce que contient la liste conseillée, en quelques mots. */
  tasksIntro: string;
  taskPlaceholder: string;

  /** Titre du bloc « Le jour J » et mots du compte à rebours. */
  dayTitle: string;
  dayIn: (days: string) => string;
  dayToday: string;
  /** Titre des tâches de la dernière semaine. */
  lastDays: string;
  onTime: string;

  tablePlaceholder: string;
  groupHint: string;
  premiumTitle: string;
}

const DAY = {
  dayTitle: "Le jour J",
  dayIn: (days: string) => `Jour J dans ${days}.`,
  dayToday: "C'est le jour J.",
  lastDays: "Dernière ligne droite",
  onTime: "Vous êtes dans les temps.",
};

const FUND = {
  title: "Cagnotte des invités",
  text: "Les dons reçus s'ajouteront ici automatiquement",
};

const FRIENDS_HINT = "Les amis avec les amis, la famille avec la famille";
const PRO_HINT = "Les partenaires avec les partenaires, les collègues avec les collègues";

const COPY: Record<string, OrganisationCopy> = {
  mariage: {
    ...DAY,
    budget: [
      "Lieu et réception",
      "Traiteur",
      "Tenues et beauté",
      "Dot et coutumier",
      "Photo et vidéo",
      "Décoration",
      "Musique et DJ",
    ],
    expensePlaceholder: "Acompte traiteur",
    budgetItemPlaceholder: "Transport des invités",
    fund: FUND,
    tasks: [
      ["Fixer le budget global", "Budget", 180],
      ["Réserver le lieu de réception", "Lieu", 180],
      ["Choisir le traiteur", "Traiteur", 120],
      ["Réserver le photographe", "Photo", 120],
      ["Choisir les tenues", "Tenues", 90],
      ["Préparer la dot et le coutumier", "Dot", 60],
      ["Réserver le DJ et la sono", "Musique", 45],
      ["Confirmer le menu avec le traiteur", "Traiteur", 30],
      ["Essayage des tenues", "Tenues", 21],
      ["Préparer la décoration", "Décoration", 14],
      ["Confirmer l'horaire de chaque prestataire", "Prestataires", 7],
    ],
    moreCategories: [],
    tasksIntro: "Lieu, traiteur, tenues, musique…",
    taskPlaceholder: "Confirmer le menu avec le traiteur",
    tablePlaceholder: "Ex : Les Baobabs",
    groupHint: FRIENDS_HINT,
    premiumTitle: "Tout ce qu'il faut pour un mariage inoubliable",
  },

  anniversaire: {
    ...DAY,
    budget: [
      "Lieu",
      "Repas et boissons",
      "Gâteau",
      "Décoration",
      "Musique et animation",
      "Photo et vidéo",
      "Tenue",
    ],
    expensePlaceholder: "Acompte pour le gâteau",
    budgetItemPlaceholder: "Cadeaux des invités",
    fund: FUND,
    tasks: [
      ["Fixer le budget global", "Budget", 60],
      ["Réserver le lieu de la fête", "Lieu", 60],
      ["Choisir le traiteur ou le menu", "Repas", 45],
      ["Réserver le DJ ou l'animation", "Animation", 45],
      ["Réserver le photographe", "Photo", 30],
      ["Commander le gâteau", "Gâteau", 14],
      ["Choisir la tenue", "Tenue", 14],
      ["Préparer la décoration", "Décoration", 7],
      ["Confirmer l'horaire de chaque prestataire", "Prestataires", 3],
    ],
    moreCategories: ["Surprise"],
    tasksIntro: "Lieu, repas, gâteau, animation…",
    taskPlaceholder: "Commander le gâteau",
    tablePlaceholder: "Ex : Les amis d'enfance",
    groupHint: FRIENDS_HINT,
    premiumTitle: "Tout ce qu'il faut pour un anniversaire réussi",
  },

  bapteme: {
    ...DAY,
    budget: [
      "Cérémonie",
      "Lieu de réception",
      "Repas et boissons",
      "Gâteau et dragées",
      "Tenue de l'enfant",
      "Décoration",
      "Photo et vidéo",
    ],
    expensePlaceholder: "Acompte pour le gâteau",
    budgetItemPlaceholder: "Cadeaux des invités",
    fund: FUND,
    tasks: [
      ["Confirmer la date et le lieu de la cérémonie", "Cérémonie", 60],
      ["Fixer le budget global", "Budget", 60],
      ["Choisir le parrain et la marraine", "Parrain et marraine", 60],
      ["Réserver le lieu de réception", "Lieu", 45],
      ["Réunir les documents demandés pour la cérémonie", "Cérémonie", 30],
      ["Choisir le traiteur ou le menu", "Repas", 30],
      ["Réserver le photographe", "Photo", 30],
      ["Choisir la tenue de l'enfant", "Tenue", 21],
      ["Commander le gâteau et les dragées", "Gâteau", 14],
      ["Préparer la décoration", "Décoration", 7],
      ["Confirmer l'horaire de chaque prestataire", "Prestataires", 3],
    ],
    moreCategories: [],
    tasksIntro: "Cérémonie, réception, repas, tenue de l'enfant…",
    taskPlaceholder: "Commander les dragées",
    tablePlaceholder: "Ex : Parrain et marraine",
    groupHint: FRIENDS_HINT,
    premiumTitle: "Tout ce qu'il faut pour un beau baptême",
  },

  entreprise: {
    ...DAY,
    budget: [
      "Lieu",
      "Repas et pauses",
      "Technique et son",
      "Intervenants",
      "Communication et supports",
      "Transport et hébergement",
      "Accueil et badges",
      "Photo et vidéo",
    ],
    expensePlaceholder: "Acompte pour la salle",
    budgetItemPlaceholder: "Traduction simultanée",
    fund: null,
    tasks: [
      ["Définir l'objectif et le format", "Programme", 90],
      ["Fixer et faire valider le budget", "Budget", 90],
      ["Réserver le lieu", "Lieu", 90],
      ["Confirmer les intervenants", "Intervenants", 60],
      ["Choisir le traiteur et les pauses", "Repas", 45],
      ["Organiser le transport et l'hébergement", "Logistique", 30],
      ["Réserver la technique et le son", "Technique", 30],
      ["Préparer les supports, la signalétique et les badges", "Communication", 21],
      ["Confirmer l'horaire de chaque prestataire", "Prestataires", 7],
      ["Tester les présentations et le matériel", "Technique", 1],
    ],
    moreCategories: ["Accueil"],
    tasksIntro: "Lieu, intervenants, technique, supports…",
    taskPlaceholder: "Recevoir les présentations des intervenants",
    tablePlaceholder: "Ex : Partenaires",
    groupHint: PRO_HINT,
    premiumTitle: "Tout ce qu'il faut pour réussir votre événement",
  },

  inauguration: {
    ...DAY,
    budget: [
      "Lieu et aménagement",
      "Cocktail",
      "Technique et son",
      "Décoration et signalétique",
      "Communication et presse",
      "Accueil et sécurité",
      "Photo et vidéo",
    ],
    expensePlaceholder: "Acompte pour le cocktail",
    budgetItemPlaceholder: "Plaque à dévoiler",
    fund: null,
    tasks: [
      ["Fixer et faire valider le budget", "Budget", 90],
      ["Vérifier que le lieu sera prêt à la date prévue", "Lieu", 60],
      ["Convier les officiels et la presse", "Officiels et presse", 45],
      ["Choisir le traiteur du cocktail", "Cocktail", 45],
      ["Réserver la technique et le son", "Technique", 30],
      ["Préparer les discours et l'ordre de passage", "Protocole", 21],
      ["Préparer la signalétique et la décoration", "Communication", 21],
      ["Prévoir le ruban ou la plaque à dévoiler", "Protocole", 14],
      ["Organiser l'accueil et la sécurité", "Accueil", 14],
      ["Confirmer l'horaire de chaque prestataire", "Prestataires", 7],
    ],
    moreCategories: [],
    tasksIntro: "Lieu, officiels, cocktail, discours…",
    taskPlaceholder: "Valider l'ordre des discours",
    tablePlaceholder: "Ex : Officiels",
    groupHint: PRO_HINT,
    premiumTitle: "Tout ce qu'il faut pour réussir votre inauguration",
  },

  hommage: {
    budget: [
      "Cérémonie",
      "Lieu de réception",
      "Repas",
      "Fleurs",
      "Impression et photos",
      "Transport",
    ],
    expensePlaceholder: "Fleurs pour la cérémonie",
    budgetItemPlaceholder: "Hébergement des proches",
    fund: {
      title: "Soutien des proches",
      text: "Les contributions reçues s'ajouteront ici automatiquement",
    },
    tasks: [
      ["Confirmer le lieu et l'horaire de la cérémonie", "Cérémonie", 10],
      ["Prévenir la famille et les proches", "Proches", 10],
      ["Choisir la photo et les textes", "Hommage", 7],
      ["Commander les fleurs", "Fleurs", 5],
      ["Organiser le repas", "Repas", 5],
      ["Prévoir le transport des proches", "Transport", 3],
    ],
    moreCategories: ["Budget", "Lieu"],
    tasksIntro: "Cérémonie, proches, fleurs, repas…",
    taskPlaceholder: "Appeler le fleuriste",
    dayTitle: "Le jour de la cérémonie",
    dayIn: (days) => `La cérémonie a lieu dans ${days}.`,
    dayToday: "La cérémonie a lieu aujourd'hui.",
    lastDays: "Les derniers jours",
    onTime: "Aucune tâche en retard.",
    tablePlaceholder: "Ex : Famille proche",
    groupHint: "Les proches ensemble, chaque famille à sa table",
    premiumTitle: "Tout ce qu'il faut pour préparer la cérémonie",
  },

  /** Galas, soirées et tout ce qui n'a pas de type à lui. */
  autres: {
    ...DAY,
    budget: [
      "Lieu",
      "Repas et boissons",
      "Artistes et animation",
      "Technique, son et lumière",
      "Décoration",
      "Communication",
      "Accueil et sécurité",
      "Photo et vidéo",
    ],
    expensePlaceholder: "Acompte pour la salle",
    budgetItemPlaceholder: "Transport des artistes",
    fund: FUND,
    tasks: [
      ["Fixer le budget global", "Budget", 120],
      ["Réserver le lieu", "Lieu", 120],
      ["Réserver les artistes ou l'animation", "Animation", 90],
      ["Choisir le traiteur", "Repas", 60],
      ["Réserver la technique, le son et la lumière", "Technique", 45],
      ["Réserver le photographe", "Photo", 45],
      ["Écrire le déroulé de la soirée", "Programme", 21],
      ["Préparer la décoration", "Décoration", 14],
      ["Organiser l'accueil et la sécurité", "Accueil", 14],
      ["Confirmer l'horaire de chaque prestataire", "Prestataires", 7],
    ],
    moreCategories: ["Communication"],
    tasksIntro: "Lieu, artistes, repas, technique…",
    taskPlaceholder: "Valider le déroulé de la soirée",
    tablePlaceholder: "Ex : Table des partenaires",
    groupHint: "Les partenaires ensemble, les amis avec les amis",
    premiumTitle: "Tout ce qu'il faut pour réussir votre événement",
  },
};

export function organisationCopy(family: string | null | undefined): OrganisationCopy {
  return COPY[family ?? ""] ?? COPY.autres;
}

/**
 * Les catégories proposées pour une tâche. Celles des tâches conseillées y sont
 * toujours, et celle de la tâche ouverte aussi (`current`), même si elle vient
 * d'un autre type d'événement.
 */
export function taskCategories(family: string, current?: string | null): string[] {
  const c = organisationCopy(family);
  const all = [...c.tasks.map((t) => t[1]), ...c.moreCategories, "Autre"];
  if (current) all.push(current);
  return [...new Set(all)];
}
