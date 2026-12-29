/**
 * Le type d'événement tel que la page et l'éditeur doivent le lire : ses noms,
 * son titre, son partage. Les prix et les droits, eux, suivent toujours la
 * famille enregistrée en base.
 */
import type { EventFamily } from "@/server/types";
import { isV2Theme, V2_THEME_DEFS } from "@/lib/themes-v2";

type Text = string | null | undefined;

const FAMILIES: ReadonlySet<string> = new Set([
  "mariage",
  "entreprise",
  "anniversaire",
  "bapteme",
  "inauguration",
  "hommage",
  "autres",
]);

/** Les thèmes classiques sont tous des thèmes de mariage. */
function isWeddingTheme(theme: Text): boolean {
  if (!theme) return false;
  return !isV2Theme(theme) || V2_THEME_DEFS[theme].eventFamilies?.[0] === "mariage";
}

/**
 * La famille dont la page prend les mots et les réglages.
 *
 * Les dots et mariages coutumiers de la première version ont été repris sous
 * « autres » : deux prénoms et un thème de mariage les reconnaissent. Une
 * soirée ou un gala n'a jamais de thème de mariage.
 */
export function pageFamily(e: {
  family?: Text;
  theme?: Text;
  partner1Name?: Text;
  partner2Name?: Text;
}): EventFamily {
  const family = (e.family && FAMILIES.has(e.family) ? e.family : "mariage") as EventFamily;
  if (
    family === "autres" &&
    e.partner1Name?.trim() &&
    e.partner2Name?.trim() &&
    isWeddingTheme(e.theme)
  )
    return "mariage";
  return family;
}

/**
 * La musique d'ambiance n'est proposée que pour les mariages : les morceaux du
 * catalogue ont tous été choisis pour eux. Le choix déjà enregistré est gardé en
 * base ; ajouter une famille ici suffit à rouvrir l'option partout.
 */
export function hasMusic(family: Text): boolean {
  return family === "mariage";
}

/** Entreprise, inauguration, gala : un organisateur et un nom d'événement. */
export function isOrganised(family: Text): boolean {
  return family === "entreprise" || family === "inauguration" || family === "autres";
}

/**
 * Les familles dont les thèmes conviennent. Une inauguration partage ceux des
 * événements d'entreprise ; les galas et soirées ont les leurs.
 */
export function themeFamiliesFor(family: string): string[] {
  return family === "inauguration" ? [family, "entreprise"] : [family];
}

/**
 * Le nom de l'événement. Le second champ n'est un prénom que pour un mariage :
 * ailleurs c'est un âge, des dates ou le nom de la soirée.
 */
export function eventName(family: Text, p1: Text, p2: Text): string {
  const a = p1?.trim() ?? "";
  const b = p2?.trim() ?? "";
  if (family === "mariage" || !family) return a && b ? `${a} & ${b}` : a || b;
  return isOrganised(family) ? b || a : a || b;
}

/** Qui reçoit : l'organisateur pour une soirée, la personne ou le couple sinon. */
export function hostName(family: Text, p1: Text, p2: Text): string {
  return isOrganised(family) ? p1?.trim() || p2?.trim() || "" : eventName(family, p1, p2);
}

/** « de Mariam », « d'Awa ». */
export function deName(name: string): string {
  return /^[aàâäeéèêëiîïoôöuûü]/i.test(name) ? `d'${name}` : `de ${name}`;
}

/** « Mariage de… », « Anniversaire de… » : l'événement en une ligne, sur un document. */
export function eventLabel(family: Text, name: string): string {
  switch (family) {
    case "mariage":
      return `Mariage ${deName(name)}`;
    case "anniversaire":
      return `Anniversaire ${deName(name)}`;
    case "bapteme":
      return `Baptême ${deName(name)}`;
    case "hommage":
      return `Hommage à ${name}`;
    default:
      return name;
  }
}

/** La ligne au-dessus du nom, sur l'affiche du plan de table. */
export function posterKicker(family: Text): string {
  switch (family) {
    case "mariage":
      return "Le mariage de";
    case "anniversaire":
      return "L'anniversaire de";
    case "bapteme":
      return "Le baptême de";
    case "hommage":
      return "En hommage à";
    default:
      return "";
  }
}

/** La ligne au-dessus du nom, quand un invité cherche sa table. */
export function welcomeKicker(family: Text): string {
  switch (family) {
    case "mariage":
      return "Bienvenue au mariage de";
    case "anniversaire":
      return "Bienvenue à l'anniversaire de";
    case "bapteme":
      return "Bienvenue au baptême de";
    case "hommage":
      return "En hommage à";
    default:
      return "Bienvenue à";
  }
}

/** Le titre de l'aperçu du lien (WhatsApp, Facebook) et de l'onglet. */
export function shareTitle(family: Text, p1: Text, p2: Text): string {
  const name = eventName(family, p1, p2);
  if (!name) return "Vous êtes invité·e";
  switch (family) {
    case "anniversaire":
      return `L'anniversaire ${deName(name)}`;
    case "bapteme":
      return `Le baptême ${deName(name)}`;
    case "hommage":
      return `En hommage à ${name}`;
    case "entreprise":
    case "inauguration":
    case "autres": {
      const host = hostName(family, p1, p2);
      return host && host !== name ? `${name} · ${host}` : `${name} — Vous êtes invité·e`;
    }
    default:
      return p1?.trim() && p2?.trim() ? `${name} se marient` : `${name} — Vous êtes convié·e`;
  }
}

/** La phrase sous ce titre, quand l'organisateur n'a rien écrit. */
export function shareDescription(family: Text): string {
  switch (family) {
    case "anniversaire":
      return "Vous êtes invité·e à fêter ce jour avec nous. Découvrez le programme et confirmez votre présence.";
    case "bapteme":
      return "Vous êtes invité·e au baptême. Découvrez le programme et confirmez votre présence.";
    case "hommage":
      return "La famille vous convie à la cérémonie. Retrouvez les informations et indiquez votre présence.";
    case "entreprise":
    case "inauguration":
    case "autres":
      return "Vous êtes invité·e. Découvrez le programme et confirmez votre présence.";
    default:
      return "Vous êtes convié·e à célébrer un mariage. Découvrez les étapes et confirmez votre présence.";
  }
}

/** Le message prêt à envoyer avec le lien de la page. */
export function shareMessage(family: Text, p1: Text, p2: Text, url: string): string {
  const name = eventName(family, p1, p2);
  const answer = `Découvrez l'invitation et répondez ici : ${url}`;
  if (!name) return `Vous êtes invité·e. ${answer}`;
  switch (family) {
    case "anniversaire":
      return `Vous êtes invité·e à l'anniversaire ${deName(name)}. ${answer}`;
    case "bapteme":
      return `Vous êtes invité·e au baptême ${deName(name)}. ${answer}`;
    case "hommage":
      return `La famille vous convie à l'hommage rendu à ${name}. Retrouvez les informations et indiquez votre présence ici : ${url}`;
    case "entreprise":
    case "inauguration":
    case "autres":
      return `Vous êtes invité·e : ${name}. ${answer}`;
    default:
      return `${name} vous ${p1?.trim() && p2?.trim() ? "invitent à leur" : "invite à son"} mariage. ${answer}`;
  }
}
