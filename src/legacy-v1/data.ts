/**
 * Ce que la page V1 attend, au format de la V1 (bride_name, wedding_date…).
 * Écrit côté serveur par `src/lib/legacy-page.server.ts`.
 */
// La page V1 lit ses colonnes une à une, avec ses propres conversions.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export interface LegacyPageData {
  wedding: Row & { id: string };
  ceremonies: Row[];
  storySteps: Row[];
  rsvpCount: number;
}
