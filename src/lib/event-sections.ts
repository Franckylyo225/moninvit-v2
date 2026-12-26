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

/** Pages qui prennent tout l'écran, même sur ordinateur : pas de menu à gauche. */
export function hasSidebar(
  pathname: string,
  { editing, premium }: { editing: boolean; premium: boolean },
): boolean {
  if (eventSection(pathname) === "page") return !editing;
  // L'accueil des invités, le jour J. Sans Premium, c'est la présentation qui
  // s'affiche : le menu reste, pour pouvoir en sortir.
  return !(premium && pathname.includes("/plan-de-table/accueil"));
}

/**
 * Largeur du contenu sur ordinateur. Les pages de travail occupent l'écran, avec
 * leur colonne de droite ; l'offre et la confirmation gardent leur colonne,
 * faite pour être lue d'un trait.
 */
export function mainWidth(pathname: string): string {
  const section = eventSection(pathname) || "accueil";
  // Ma page et son éditeur placent eux-mêmes l'aperçu et les réglages.
  if (section === "page") return "lg:max-w-none";
  if (section === "offre" || section === "en-ligne") return "";
  if (pathname.includes("/plan-de-table/accueil")) return "";
  if (pathname.includes("/plan-de-table/impressions")) return "lg:max-w-3xl lg:pt-4";
  return "lg:max-w-[1240px]";
}
