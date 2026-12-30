/**
 * L'image des liens du site partagés sur WhatsApp, Facebook et X (1200 × 630).
 *
 * L'adresse est celle où ce site est vraiment servi (vite.config.ts) : tant que
 * moninvit.com ouvre l'ancien site, ces images n'y existent pas. Au premier
 * déploiement après le changement de domaine, elle devient www.moninvit.com.
 * Pour changer l'image, changer aussi le nom du fichier : WhatsApp et Facebook
 * gardent longtemps l'ancienne en mémoire.
 */
declare const __HOSTED_ORIGIN__: string | undefined;
export const OG_ORIGIN =
  typeof __HOSTED_ORIGIN__ === "undefined" ? "https://v2moninvit.vercel.app" : __HOSTED_ORIGIN__;
export const OG_IMAGE_URL = `${OG_ORIGIN}/media/og-image-v4.jpg`;
export const OG_IMAGE_ALT =
  "Invitez en un lien. Sachez enfin qui vient. Trois téléphones montrent des invitations MonInvit.";
