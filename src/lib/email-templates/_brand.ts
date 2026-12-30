import { SITE_ORIGIN } from "@/lib/site-origin";

// Charte des e-mails MonInvit V2, reprise des modèles de `v2/email/`.
//
// Deux règles :
//
// 1. Ne déclarer que des polices que les messageries ont vraiment. Plus
//    Jakarta Sans est demandée en premier pour les rares clients qui l'ont ;
//    tous les autres retombent sur Helvetica ou Arial, et le dessin tient.
// 2. Une seule palette, claire, déclarée comme telle (`color-scheme: light`).

export const brand = {
  name: "MonInvit",
  tagline: "Vos invitations, vos invités, au même endroit.",
  /** Framboise : le mot d'accroche au-dessus du titre. */
  primary: "#E01E4C",
  primaryDark: "#C2143E",
  /** Champagne : signal Premium uniquement. */
  gold: "#C6A15B",
  goldDeep: "#8A6D2C",
  /** Encre : titres et bouton principal. */
  ink: "#16110F",
  bodyInk: "#4A423E",
  muted: "#6B625E",
  faint: "#8A807B",
  /** Fond de page et des encadrés. */
  pageBg: "#F6F3EF",
  panelBg: "#F6F3EF",
  /** Alias conservé pour les anciens imports. */
  accentBg: "#F6F3EF",
  softBorder: "#F1ECE8",
  footerBg: "#16110F",
  footerInk: "#A39A95",
  footerLink: "#CFC7C2",
  footerFaint: "#6E6560",
} as const;

/**
 * Adresse publique du site, pour les liens des e-mails. `SITE_URL` permet de
 * la régler par environnement ; par défaut, le domaine principal.
 */
export const siteUrl = (
  (typeof process !== "undefined" && process.env?.SITE_URL) ||
  SITE_ORIGIN
).replace(/\/$/, "");

/** Cœur du logo, servi par le domaine principal (présent en V1 comme en V2). */
export const logoHeartUrl = `${SITE_ORIGIN}/media/d10bd409-logo-heart.png`;
/** Logo complet (cœur et « moninvit.com »), 1920x406, pour l'en-tête des e-mails. */
export const logoFullUrl = `${SITE_ORIGIN}/media/a53d13c7-logo-moninvit.png`;
/** Anciennes constantes, gardées pour les imports existants. */
export const logoUrl = logoHeartUrl;
export const logoWhiteUrl = `${SITE_ORIGIN}/media/logo-moninvit-blanc.png`;

export const supportEmail = "bonjour@moninvit.com";

const SANS = "'Plus Jakarta Sans', Helvetica, Arial, sans-serif";
const MONO = "'Plus Jakarta Sans', Helvetica, Arial, sans-serif";

export const fonts = { serif: SANS, sans: SANS, mono: MONO } as const;

/* ------------------------------- structure ------------------------------- */

export const main = {
  backgroundColor: brand.pageBg,
  fontFamily: SANS,
  margin: 0,
  padding: "32px 16px",
};

export const container = {
  maxWidth: "600px",
  margin: "0 auto",
  backgroundColor: "#FFFFFF",
  borderRadius: "24px",
  overflow: "hidden" as const,
};

export const headerRow = {
  padding: "26px 40px 22px",
  borderBottom: `1px solid ${brand.softBorder}`,
};

export const wordmark = {
  fontFamily: SANS,
  fontSize: "18px",
  fontWeight: 800 as const,
  color: brand.ink,
  letterSpacing: "-0.2px",
};

export const headerLabel = {
  fontFamily: SANS,
  fontSize: "11px",
  fontWeight: 700 as const,
  letterSpacing: "1px",
  textTransform: "uppercase" as const,
  color: brand.faint,
};

/* ---------------------------------- corps --------------------------------- */

export const body = {
  padding: "34px 40px 8px",
};

/** Mot d'accroche framboise, au-dessus du titre. */
export const eyebrow = {
  fontFamily: SANS,
  fontSize: "12px",
  fontWeight: 700 as const,
  letterSpacing: "1.2px",
  textTransform: "uppercase" as const,
  color: brand.primary,
  margin: "0 0 10px",
};

export const h1 = {
  fontFamily: SANS,
  fontSize: "28px",
  fontWeight: 800 as const,
  lineHeight: "1.18",
  letterSpacing: "-0.6px",
  color: brand.ink,
  margin: "0 0 14px",
};

export const text = {
  fontFamily: SANS,
  fontSize: "15px",
  lineHeight: "1.6",
  color: brand.bodyInk,
  margin: "0 0 18px",
};

export const smallText = {
  fontFamily: SANS,
  fontSize: "13px",
  lineHeight: "1.6",
  color: brand.muted,
  margin: "0 0 12px",
};

export const link = {
  color: brand.ink,
  fontWeight: 700 as const,
  textDecoration: "underline",
};

/** Encadré beige : un chiffre, un code, un message cité. */
export const panel = {
  backgroundColor: brand.panelBg,
  borderRadius: "20px",
  padding: "22px 24px",
  margin: "0 0 22px",
};

/** Petit encadré d'information (« Ce n'est pas vous ? »). */
export const notePanel = {
  backgroundColor: brand.panelBg,
  borderRadius: "16px",
  padding: "14px 16px",
  margin: "0 0 18px",
};

export const noteText = {
  fontFamily: SANS,
  fontSize: "13px",
  lineHeight: "1.5",
  color: brand.muted,
  margin: 0,
};

export const codeLabel = {
  fontFamily: SANS,
  fontSize: "11px",
  fontWeight: 700 as const,
  letterSpacing: "1.4px",
  color: brand.faint,
  textAlign: "center" as const,
  margin: 0,
};

export const codeBox = {
  fontFamily: SANS,
  fontSize: "40px",
  fontWeight: 800 as const,
  letterSpacing: "10px",
  color: brand.ink,
  textAlign: "center" as const,
  margin: "8px 0 0",
  // L'espacement ajoute un blanc à droite ; on le compense pour centrer.
  textIndent: "10px",
};

export const codeHint = {
  fontFamily: SANS,
  fontSize: "13px",
  color: brand.muted,
  textAlign: "center" as const,
  margin: "8px 0 0",
};

export const divider = {
  border: "none",
  borderTop: `1px solid ${brand.softBorder}`,
  margin: "26px 0 20px",
};

/* -------------------------------- signature ------------------------------- */

export const signoff = {
  padding: "10px 40px 34px",
};

/* ---------------------------------- pied ---------------------------------- */

export const footer = {
  backgroundColor: brand.footerBg,
  padding: "24px 40px",
};

export const footerBrand = {
  fontFamily: SANS,
  fontSize: "12px",
  lineHeight: "1.6",
  color: brand.footerInk,
  margin: 0,
};

export const footerText = {
  fontFamily: SANS,
  fontSize: "11px",
  lineHeight: "1.5",
  color: brand.footerFaint,
  margin: "12px 0 0",
};

/* --------------------------------- bouton --------------------------------- */
// Rendu en tableau : le moteur Word d'Outlook ignore l'arrondi et le padding
// d'un simple <a>.

export const buttonWrap = {
  padding: "4px 0 24px",
};

export const buttonCell = {
  backgroundColor: brand.ink,
  borderRadius: "999px",
};

export const buttonLink = {
  display: "inline-block" as const,
  fontFamily: SANS,
  fontSize: "15px",
  fontWeight: 700 as const,
  color: "#FFFFFF",
  textDecoration: "none",
  padding: "16px 30px",
  borderRadius: "999px",
  lineHeight: "1.2",
};

/** Alias conservés pour les anciens imports. */
export const button = buttonLink;
export const bandHeader = headerRow;
export const header = headerRow;
export const brandTag = eyebrow;
export const logo = { display: "block" as const, border: 0 };
