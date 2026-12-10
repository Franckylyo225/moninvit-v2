/**
 * Rubriques de l'espace événement qui gardent l'en-tête et le menu du bas.
 *
 * Seules les pages-carrefours (Accueil, Organisation) les affichent. Les pages
 * où l'on agit (invités, budget, plan de table, livre d'or, partage...) passent
 * en plein écran, avec un simple bouton de retour en haut à gauche, pour
 * laisser toute la place au travail en cours.
 */
const HUB_SECTIONS = new Set(["", "accueil", "organisation"]);

/** Rubrique courante : `/app/e/<id>/<rubrique>/...` → `<rubrique>`. */
export function eventSection(pathname: string): string {
  return pathname.split("/")[4] ?? "";
}

export function showsEventChrome(pathname: string): boolean {
  return HUB_SECTIONS.has(eventSection(pathname));
}
