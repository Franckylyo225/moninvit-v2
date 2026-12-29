/**
 * Le modèle de page : ce que les invités voient, calculé une seule fois à
 * partir de l'événement. La page publique, l'aperçu de l'éditeur, les thèmes
 * classiques, les thèmes V2 et la page d'ouverture lisent tous ce modèle, pour
 * qu'une date, un programme ou un contenu masqué ne diffère jamais d'un écran à
 * l'autre.
 *
 * - **Date principale** : celle de la page (`eventDate`). Sans elle, celle de
 *   la première étape datée du programme. Les étapes prévues ce jour-là
 *   suivent la date principale quand elle change (voir le serveur).
 * - **Étape principale** : la première étape du jour principal. Elle donne
 *   l'heure et le lieu affichés en haut de la page.
 * - **Programme** : seulement les étapes publiées, par date puis par heure ;
 *   les étapes sans date ou sans heure viennent après. Dès qu'une étape a lieu
 *   un autre jour que la date principale, chaque étape dit son jour.
 * - **Contenus masqués** : une section désactivée ne laisse rien derrière elle
 *   (photos de la galerie réutilisées ailleurs, infos pratiques dans le bloc
 *   « Lieu », étapes de l'histoire).
 * - **Contact** : un seul jeu de champs, celui des infos pratiques. Le contact
 *   des anciennes pages ne sert que s'il n'y en a pas d'autre.
 * - **Offre** : avec `offer`, la page est montrée telle qu'elle sera publiée
 *   avec cette offre (voir `stripPremium`, le même calcul que le serveur).
 */
import { stripPremium, type OfferTier } from "./offers";
import { hasMusic, pageFamily } from "./event-family";
import { hideDisabledContent } from "./page-visibility";
import {
  ceremonyPlace,
  ceremonyTimeStart,
  ceremonyVenue,
  compareCeremonies,
  type Ceremony,
  type Couple,
} from "./wedding-store";

/** Le programme public : étapes publiées, dans l'ordre chronologique. */
export function pageProgramme(ceremonies: readonly Ceremony[] | undefined): Ceremony[] {
  return (ceremonies ?? []).filter((c) => c.status === "publiée").sort(compareCeremonies);
}

/** La date principale (AAAA-MM-JJ), ou "" s'il n'y en a pas. */
export function mainDate(
  couple: Pick<Couple, "eventDate">,
  ceremonies: readonly Ceremony[] | undefined,
): string {
  const own = (couple.eventDate ?? "").slice(0, 10);
  if (own) return own;
  return (
    pageProgramme(ceremonies)
      .find((c) => c.date)
      ?.date?.slice(0, 10) ?? ""
  );
}

/**
 * L'étape principale : la première étape publiée du jour principal ; à défaut,
 * la première étape sans date. Jamais une étape prévue un autre jour : son
 * heure s'afficherait à côté de la mauvaise date.
 */
export function mainCeremony(
  couple: Pick<Couple, "eventDate">,
  ceremonies: readonly Ceremony[] | undefined,
): Ceremony | undefined {
  const prog = pageProgramme(ceremonies);
  const day = mainDate(couple, prog);
  return (
    (day ? prog.find((c) => (c.date ?? "").slice(0, 10) === day) : undefined) ??
    prog.find((c) => !c.date)
  );
}

/** L'heure (HH:MM) et le lieu de l'étape principale. */
export function mainTimeAndVenue(
  couple: Pick<Couple, "eventDate">,
  ceremonies: readonly Ceremony[] | undefined,
): { time: string; venue: string } {
  const c = mainCeremony(couple, ceremonies);
  return {
    time: c ? ceremonyTimeStart(c).slice(0, 5) : "",
    venue: c ? ceremonyVenue(c) : "",
  };
}

/**
 * La ville à écrire à côté du lieu : vide quand le lieu manque (la ville le
 * remplace) ou la dit déjà. « Hôtel Ran, Bouaké » ne devient pas
 * « Hôtel Ran, Bouaké, Bouaké ».
 */
export function cityBeside(venue: string | undefined, city: string | undefined): string {
  const v = plain(venue);
  const c = plain(city);
  if (!v || !c) return "";
  const parts = v.split(/\s*[,;·•()\n]\s*|\s+[-–—]\s+/);
  const said = parts.includes(c) || new RegExp(`[^\\p{L}\\p{N}-]${escape(c)}$`, "u").test(v);
  return said ? "" : (city ?? "").trim();
}
const plain = (s: string | undefined) =>
  (s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Le lieu de la page et son lien Maps, toujours pris dans la même étape : la
 * principale, sinon une autre du même jour, sinon une étape sans date. Le lieu
 * d'un autre jour n'est jamais donné pour celui du jour principal.
 */
export function pageLocation(
  couple: Pick<Couple, "eventDate" | "city">,
  ceremonies: readonly Ceremony[] | undefined,
): { venue: string; maps: string } {
  const prog = pageProgramme(ceremonies);
  const main = mainCeremony(couple, prog);
  const day = mainDate(couple, prog);
  const near = [
    ...(main ? [main] : []),
    ...prog.filter((c) => c.date && c.date.slice(0, 10) === day),
    ...prog.filter((c) => !c.date),
  ];
  const step = near.find((c) => ceremonyVenue(c) || c.mapsUrl?.trim());
  const venue = step ? ceremonyVenue(step) : "";
  const city = couple.city?.trim() ?? "";
  const link = step ? ceremonyPlace(step).link : null;
  if (link) return { venue, maps: link };
  // Sans lien enregistré, la recherche précise la ville.
  const q = [venue, city].filter(Boolean).join(", ");
  return {
    venue,
    maps: q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : "",
  };
}

/**
 * Le contact affiché : celui des infos pratiques quand elles sont visibles,
 * sinon celui des anciennes pages.
 */
export function pageContact(
  couple: Pick<
    Couple,
    | "practicalInfoEnabled"
    | "practicalContactName"
    | "practicalContactPhone"
    | "contactName"
    | "contactPhone"
  >,
): { name: string; phone: string; fromPractical: boolean } {
  const pName = couple.practicalContactName?.trim() ?? "";
  const pPhone = couple.practicalContactPhone?.trim() ?? "";
  if (pName || pPhone) {
    // Infos pratiques masquées : l'ancien contact ne ressort pas à sa place.
    return couple.practicalInfoEnabled
      ? { name: pName, phone: pPhone, fromPractical: true }
      : { name: "", phone: "", fromPractical: false };
  }
  return {
    name: couple.contactName?.trim() ?? "",
    phone: couple.contactPhone?.trim() ?? "",
    fromPractical: false,
  };
}

/**
 * Afficher ou masquer les infos pratiques. L'ancien contact d'une page devient
 * alors celui de cette section : il se masque et se montre avec elle.
 */
export function practicalVisibilityPatch(couple: Couple, next: boolean): Partial<Couple> {
  const legacy = !(couple.practicalContactName || couple.practicalContactPhone);
  return {
    practicalInfoEnabled: next,
    ...(legacy && (couple.contactName || couple.contactPhone)
      ? {
          practicalContactName: couple.contactName ?? "",
          practicalContactPhone: couple.contactPhone ?? "",
          contactName: "",
          contactPhone: "",
        }
      : {}),
  };
}

export interface OfferView {
  tier: OfferTier | null | undefined;
  isPremiumTheme: (themeId: string) => boolean;
  /** Le thème Standard qui remplace un thème Premium (`null` : on le garde). */
  fallbackTheme: string | null;
}

export interface PageModel {
  couple: Couple;
  ceremonies: Ceremony[];
}

export function buildPageModel(
  couple: Couple,
  ceremonies: readonly Ceremony[] | undefined,
  opts: { offer?: OfferView } = {},
): PageModel {
  const programme = pageProgramme(ceremonies);
  const offered = opts.offer
    ? (stripPremium(
        couple as unknown as Record<string, unknown>,
        opts.offer.tier,
        opts.offer.isPremiumTheme,
        opts.offer.fallbackTheme,
      ) as unknown as Couple)
    : couple;
  // Une copie : l'événement reçu n'est jamais modifié.
  const c = hideDisabledContent(offered);
  // Avant que les champs masqués soient vidés : sinon l'ancien contact reviendrait.
  const contact = pageContact(offered);

  c.eventDate = mainDate(c, programme);
  // Les mots de la page suivent le type d'événement (voir `event-family`).
  c.eventType = pageFamily({ ...c, family: c.eventType });
  if (!hasMusic(c.eventType)) {
    c.musicEnabled = false;
    c.musicSlug = null;
  }

  // Un seul contact, lu par tous les thèmes.
  c.contactName = contact.name || undefined;
  c.contactPhone = contact.phone || undefined;

  // Le jour de chaque étape, dès que le programme ne tient pas dans la date
  // principale ; et pas de tenue si le code vestimentaire est masqué.
  const showDay = daysDiffer(c, programme);
  return {
    couple: c,
    ceremonies: programme.map((x) => ({
      ...x,
      showDay: showDay && !!x.date,
      dressCode: c.dressCodeEnabled ? x.dressCode : undefined,
    })),
  };
}

/** Vrai si une étape a lieu un autre jour que la date principale. */
export function daysDiffer(
  couple: Pick<Couple, "eventDate">,
  ceremonies: readonly Ceremony[] | undefined,
): boolean {
  const day = mainDate(couple, ceremonies);
  return (ceremonies ?? []).some((c) => !!c.date && c.date.slice(0, 10) !== day);
}

/**
 * La date principale passe de `before` (la date affichée, voir `mainDate`) à
 * `after` : les étapes de ce jour-là la suivent. Sans aucune date avant, la
 * seule étape du programme, si elle n'a pas de date, prend la nouvelle. Même
 * règle que le serveur à l'enregistrement.
 */
export function followMainDateInList(
  list: readonly Ceremony[],
  before: string,
  after: string,
): Ceremony[] {
  if (before === after) return [...list];
  if (before) {
    return list.map((c) => ((c.date ?? "").slice(0, 10) === before ? { ...c, date: after } : c));
  }
  if (after && list.length === 1 && !list[0].date) return [{ ...list[0], date: after }];
  return [...list];
}
