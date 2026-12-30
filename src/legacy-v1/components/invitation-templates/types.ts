import type { Ceremony, Couple } from "@/legacy-v1/lib/wedding-store";

export interface TemplateProps {
  couple: Couple;
  ceremonies: Ceremony[];
  rsvpSlot: React.ReactNode;
}
