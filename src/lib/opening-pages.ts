// Quels types d'événement ont une page d'ouverture.
//
// Chaque type aura ses propres pages d'ouverture. Pour l'instant seules celles
// du mariage existent (et vont être remplacées) : les événements d'entreprise
// n'en ont aucune, leur page s'ouvre directement sur le contenu.
const SANS_PAGE_D_OUVERTURE: readonly string[] = ["entreprise"];

export function hasOpeningPage(family: string | null | undefined): boolean {
  return !family || !SANS_PAGE_D_OUVERTURE.includes(family);
}
