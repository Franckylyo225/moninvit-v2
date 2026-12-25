// Les trois sections réservées aux événements d'entreprise Premium.
// Ce module est pur : types, lecture tolérante et plafonds.

export interface EventSpeaker {
  id: string;
  nom: string;
  role: string;
  /** Moment de la prise de parole, par exemple « 10 h 30 ». */
  quand: string;
}
export interface EventPerk {
  id: string;
  /** La valeur mise en avant : « -20 % », « Offert »… */
  v: string;
  /** Ce qu'elle recouvre. */
  t: string;
}
export interface EventPartner {
  id: string;
  nom: string;
  /** Logo envoyé par l'organisateur (adresse signée du stockage). */
  logoUrl?: string;
}

export const MAX_SPEAKERS = 30;
export const MAX_PERKS = 8;
export const MAX_PARTNERS = 12;

/** Lit une liste JSON venue de la base, sans jamais lever d'erreur. */
export function readList<T extends { id: string }>(value: unknown): T[] {
  if (!Array.isArray(value)) return [];
  return (
    value
      .filter((x): x is T => !!x && typeof x === "object" && typeof (x as T).id === "string")
      // Tous les champs sont des textes : une autre valeur est oubliée.
      .map(
        (x) => Object.fromEntries(Object.entries(x).filter(([, v]) => typeof v === "string")) as T,
      )
  );
}

export const newId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
