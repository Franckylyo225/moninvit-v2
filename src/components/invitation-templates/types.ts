import type { Ceremony, Couple } from "@/lib/wedding-store";

export interface TemplateProps {
  couple: Couple;
  ceremonies: Ceremony[];
  rsvpSlot: React.ReactNode;
  /** Livre d'or intégré à la page (thèmes V2) ; les anciens thèmes gardent le bouton flottant. */
  guestbookSlot?: React.ReactNode;
}
