import type { OpeningOffer } from "@/components/public/opening/config";
import type { Couple } from "@/lib/wedding-store";

export type EditorTab = "infos" | "photos" | "style" | "sections";

/** Les trois parties de l'onglet Style. */
export type StylePart = "theme" | "colors" | "effects";

/** Feuilles de détail ouvertes par-dessus le dock. */
export type SheetKey =
  | "names"
  | "message"
  | "date"
  | "programme"
  | "replies"
  | "guestbook"
  | "hero"
  | "hero-crop"
  | "countdown"
  | "practical"
  | "dress"
  | "registry"
  | "story"
  | "themeblock"
  | "gallery"
  | "particles"
  | "music"
  | "splash"
  | "speakers"
  | "perks"
  | "partners"
  | "premium";

/** Ce que chaque onglet du dock reçoit pour lire et modifier la page. */
export interface EditorApi {
  couple: Couple;
  /** Aperçu immédiat, enregistrement groupé une demi-seconde plus tard. */
  persist: (patch: Partial<Couple>) => void;
  openSheet: (sheet: SheetKey) => void;
  /** Fait défiler l'aperçu jusqu'à une section (`data-editable`). */
  reveal: (key: string) => void;
  isPremium: boolean;
  /** Pages d'ouverture proposées et offre de l'événement. */
  openings: OpeningOffer;
  /** Famille de l'événement : les sections proposées en dépendent. */
  family: string;
  eventId: string | null;
  /** Prix affichés dans l'offre, ou null si la grille est indisponible. */
  prices: { standard: number | null; premium: number | null };
}
