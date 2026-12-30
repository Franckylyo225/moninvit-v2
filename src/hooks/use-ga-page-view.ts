import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { isPreviewRoute, trackPageView } from "@/lib/analytics";

/**
 * Signale chaque changement de page à Google Analytics (site public et espace
 * client). `trackPageView` écarte lui-même l'administration et les adresses d'essai.
 */
export function useGaPageView() {
  const path = useRouterState({
    select: (s) => s.location.pathname,
  });

  useEffect(() => {
    if (isPreviewRoute(path)) return;
    // Laisse le titre de la page se mettre à jour avant l'envoi.
    const t = window.setTimeout(() => trackPageView(), 50);
    return () => window.clearTimeout(t);
  }, [path]);
}
