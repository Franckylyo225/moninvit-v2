// Quels types d'événement ont une page d'ouverture.
//
// Depuis les maquettes de 2026-12, chaque type d'événement a ses propres pages
// d'ouverture (voir components/public/opening/dc/families.ts), entreprise et
// inauguration comprises. La liste ci-dessous reste le seul endroit où en
// retirer un type.
const SANS_PAGE_D_OUVERTURE: readonly string[] = [];

export function hasOpeningPage(family: string | null | undefined): boolean {
  return !family || !SANS_PAGE_D_OUVERTURE.includes(family);
}
