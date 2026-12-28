/**
 * L'adresse courte d'une invitation, `moninvit.com/tatiana-et-franck` : celle
 * qu'affichent les pages d'ouverture. Elle mène à `/e/tatiana-et-franck`.
 */

/**
 * Les premiers mots des adresses du site. Un événement ne peut pas les prendre :
 * son adresse courte ouvrirait la page du site. À compléter avec chaque nouvelle page.
 */
const RESERVED = new Set([
  "admin",
  "api",
  "app",
  "assets",
  "auth",
  "bienvenue",
  "blog",
  "comment-ca-marche",
  "conditions-generales-de-vente",
  "contact",
  "creer",
  "dashboard",
  "dev",
  "e",
  "evenements",
  "faq",
  "forgot-password",
  "guestbook",
  "guide",
  "icons",
  "images",
  "invitation",
  "livre-or",
  "login",
  "lovable",
  "mariages",
  "media",
  "mentions-legales",
  "modeles",
  "onboarding",
  "payment",
  "politique-de-confidentialite",
  "publish",
  "reset-password",
  "signup",
  "table",
  "tarifs",
  "termes-et-conditions",
  "theme-thumb",
  "themes",
  "verify-email",
]);

export const isReservedAddress = (slug: string) => RESERVED.has(slug);

/**
 * Le nom d'événement contenu dans une adresse courte, ou null si ce ne peut pas
 * en être un. Recopiée à la main, elle arrive souvent avec une majuscule.
 */
export function shortAddress(part: string): string | null {
  const slug = part.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9-]{0,79}$/.test(slug) && !RESERVED.has(slug) ? slug : null;
}
