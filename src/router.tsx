import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        // Une page déjà vue s'affiche aussitôt depuis le cache ; au-delà de
        // 30 secondes, une mise à jour part en arrière-plan.
        staleTime: 30_000,
        // Côté serveur, aucun minuteur : il garderait le processus (rendu,
        // pré-rendu du build) en vie pendant toute la durée du cache.
        gcTime: typeof window === "undefined" ? Infinity : 10 * 60_000,
        // Un refus (session expirée, événement d'autrui) ne se répare pas en
        // insistant : un seul nouvel essai, pour les coupures réseau.
        retry: 1,
      },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Au survol ou au toucher d'un lien, le code et les données de la page
    // suivante partent déjà : la navigation paraît instantanée sur mobile.
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
  });

  return router;
};
