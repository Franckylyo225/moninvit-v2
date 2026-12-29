import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { syncFacebookPixel } from "@/lib/facebook-pixel";

/** À chaque changement de page : vue comptée, ou pixel en pause (invitations). */
export function useFacebookPixelPageView() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    // Après le rendu : la page d'erreur 404 a signalé son adresse.
    const t = window.setTimeout(syncFacebookPixel, 50);
    return () => window.clearTimeout(t);
  }, [pathname]);
}
