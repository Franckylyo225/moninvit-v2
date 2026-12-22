import { NotFoundPage } from "./NotFoundPage";

/**
 * Écran « invitation introuvable » de la page publique. Déclaré dans son propre
 * module (et non dans la route) pour que le découpage de route puisse
 * l'extraire sans conflit entre notFoundComponent et errorComponent.
 */
export function InvitationNotFound() {
  return <NotFoundPage variant="invitation" />;
}
