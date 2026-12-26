import { useSyncExternalStore } from "react";

/** Largeur à partir de laquelle l'espace utilisateur passe en version ordinateur (`lg`). */
const QUERY = "(min-width: 1024px)";

const subscribe = (notify: () => void) => {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", notify);
  return () => mql.removeEventListener("change", notify);
};

/**
 * Pour ce que le CSS ne peut pas faire seul : ne monter, et ne charger, que la
 * mise en page affichée. Rendu serveur : version mobile.
 */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
