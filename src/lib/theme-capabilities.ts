/**
 * Ce que chaque thème sait afficher. L'éditeur s'en sert pour ne montrer que
 * les réglages qui changent vraiment la page.
 *
 * Les sections communes (galerie, histoire, dress code, programme, cadeaux,
 * infos pratiques, livre d'or) existent dans les deux familles de thèmes ; ne
 * restent ici que les différences voulues. Un test compare cette fiche au
 * balisage de chaque thème.
 */
import { isV2Theme, V2_THEME_DEFS } from "@/lib/themes-v2";
import { EVENT_THEME_DEFS } from "@/lib/themes-events";
import { RENEWED_THEME_DEFS } from "@/lib/themes-renewed";

export interface ThemeCapabilities {
  /** La petite phrase au-dessus des prénoms se modifie (sinon, elle fait partie du dessin). */
  caption: boolean;
  /** La photo principale figure en haut de la page. */
  heroPhoto: boolean;
  countdown: boolean;
  registry: boolean;
  guestbook: boolean;
  /** Bloc « Thème du mariage ». */
  themeBlock: boolean;
  /** Intervenants, avantages et partenaires. */
  business: boolean;
}

const isRenewed = (theme: string) => theme in RENEWED_THEME_DEFS || theme in EVENT_THEME_DEFS;

/** Thèmes dont le haut de page est purement graphique. */
const NO_HERO_PHOTO: ReadonlySet<string> = new Set(["summit-bleu", "prune-velours"]);

const CLASSIC: ThemeCapabilities = {
  caption: true,
  heroPhoto: true,
  countdown: true,
  registry: true,
  guestbook: true,
  themeBlock: true,
  business: false,
};

export function themeCapabilities(theme: string | null | undefined): ThemeCapabilities {
  if (!isV2Theme(theme)) return CLASSIC;
  const family = V2_THEME_DEFS[theme].eventFamilies?.[0] ?? "mariage";
  const business = family === "entreprise" || family === "autres";
  return {
    // Les thèmes rénovés affichent la petite phrase saisie ; sur les autres, elle fait partie du dessin.
    caption: isRenewed(theme),
    heroPhoto: !NO_HERO_PHOTO.has(theme),
    // Un hommage annonce la date de la cérémonie, sans compte à rebours.
    countdown: family !== "hommage",
    registry: !business,
    guestbook: !business,
    themeBlock: family === "mariage",
    business,
  };
}
