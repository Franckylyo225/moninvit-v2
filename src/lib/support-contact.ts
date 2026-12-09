/** Numéro WhatsApp Business du support, au format international sans « + ». */
export const WHATSAPP_BUSINESS_NUMBER = "2250718525502";

export const SUPPORT_EMAIL = "support@moninvit.com";

/** Lien wa.me avec un premier message prérempli (l'e-mail aide à retrouver le compte). */
export function whatsappSupportUrl(userEmail?: string | null): string {
  const message = userEmail
    ? `Bonjour, j'ai besoin d'aide sur MonInvit (compte : ${userEmail}).`
    : "Bonjour, j'ai besoin d'aide sur MonInvit.";
  return `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;
}
