import { EVENT_THEME_DEFS, type EventThemeId } from "./themes-events";
import type { Ceremony, Couple } from "./wedding-store";

/** Un événement d'exemple par type, pour les vignettes et /theme-thumb/:slug. */
type Demo = {
  photo: string;
  venue: string;
  steps: [string, string][];
  couple: Partial<Couple>;
};

const DEMO: Record<string, Demo> = {
  anniversaire: {
    photo: "/media/evt-anniversaire.webp",
    venue: "Hôtel Ivoire",
    steps: [
      ["Accueil", "16:00"],
      ["Dîner et gâteau", "19:00"],
    ],
    couple: {
      partner1Name: "Mariam",
      partner2Name: "Ses 40 ans",
      introMessage: "Quarante ans, ça se fête avec les gens que j'aime. Venez comme vous êtes.",
    },
  },
  bapteme: {
    photo: "/media/evt-bapteme.webp",
    venue: "Paroisse Sainte-Famille",
    steps: [
      ["Cérémonie", "10:00"],
      ["Déjeuner en famille", "12:30"],
    ],
    couple: {
      partner1Name: "Yanis",
      partner2Name: "8 mois",
      introMessage: "Nous avons la joie de vous inviter au baptême de notre fils.",
    },
  },
  entreprise: {
    photo: "/media/evt-inauguration.webp",
    venue: "Hôtel Ivoire",
    steps: [
      ["Accueil et café", "09:00"],
      ["Cocktail", "18:00"],
    ],
    couple: {
      partner1Name: "Atlantis Partners",
      partner2Name: "La Journée des Partenaires",
      introMessage: "Une journée pour regarder l'année qui vient, ensemble.",
    },
  },
  autres: {
    photo: "/media/evt-gala.webp",
    venue: "Hôtel Ivoire",
    steps: [
      ["Cocktail de bienvenue", "19:00"],
      ["Dîner de gala", "20:30"],
    ],
    couple: {
      partner1Name: "Maison Akwaba",
      partner2Name: "Gala de fin d'année",
      introMessage: "Une soirée pour vous dire merci, et pour danser un peu.",
    },
  },
  hommage: {
    photo: "/media/evt-hommage.webp",
    venue: "Paroisse Saint-Jean",
    steps: [
      ["Veillée", "18:00"],
      ["Messe", "10:00"],
    ],
    couple: {
      partner1Name: "Kouassi Yao",
      partner2Name: "3 avril 1939 – 28 novembre 2026",
      introMessage:
        "Ses enfants, ses petits-enfants et toute la famille Yao ont la douleur de vous annoncer son décès.",
      storyTitle: "Un homme de paix",
      storyBody:
        "Instituteur pendant quarante ans, il a appris à lire à des générations d'enfants.",
    },
  },
};

/** Un autre titre que celui de la famille, pour montrer d'autres usages. */
const TITLES: Partial<Record<EventThemeId, [string, string]>> = {
  "entreprise-maison": ["Inauguration de notre siège", "Venez découvrir les lieux avec nous."],
  "entreprise-atrium": ["Journée portes ouvertes", "Nos équipes vous reçoivent toute la journée."],
  "entreprise-sommet": ["Forum de l'innovation", "Une journée d'échanges avec nos experts."],
  "entreprise-rapport": [
    "Assemblée générale",
    "Le bilan de l'année et nos projets pour la suivante.",
  ],
};

export function eventThemeDemo(theme: string, photo?: string) {
  if (!Object.hasOwn(EVENT_THEME_DEFS, theme)) return null;
  const id = theme as EventThemeId;
  const type = EVENT_THEME_DEFS[id].eventFamilies[0];
  const d = DEMO[type];
  const own = TITLES[id];
  const couple = {
    ...d.couple,
    ...(own ? { partner2Name: own[0], introMessage: own[1] } : {}),
    heroImageUrl: photo || d.photo,
    eventDate: "2027-02-14",
    rsvpDeadline: "2027-01-15",
    city: "Abidjan",
    templateId: "terracotta",
    theme: id,
    eventType: type,
    isPublished: false,
    isLocked: false,
    countdownEnabled: true,
    countdownUnits: ["days", "hours", "minutes", "seconds"],
    dressCodeEnabled: type !== "bapteme",
    dressCodeNote: type === "hommage" ? "Blanc ou tons sobres." : "Couleurs vives, tissus légers.",
    practicalInfoEnabled: true,
    practicalParking: "Parking gratuit sur place",
  } as unknown as Couple;
  const ceremonies = d.steps.map(([label, timeStart], i) => ({
    id: `c${i + 1}`,
    type: "civile",
    label,
    name: "",
    date: "2027-02-14",
    timeStart,
    venue: d.venue,
    color: "",
    status: "publiée",
    publicSlug: "",
  })) as unknown as Ceremony[];
  return { couple, ceremonies };
}
