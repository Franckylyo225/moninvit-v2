import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { loadTemplate } from "@/components/invitation-templates";
import { loadLegacyInvitation } from "@/legacy-v1";
import type { ThemeId } from "@/lib/wedding-store";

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
    // Les thèmes sont téléchargés à la demande. Le serveur dit lequel il a
    // affiché ; le navigateur l'attend avant de prendre la main sur la page,
    // qui reste visible pendant ce temps. Un échec n'empêche pas la page de
    // démarrer : `useTemplate` réessaie.
    dehydrate: (): { themes: ThemeId[]; legacy: boolean } => ({
      themes: router.state.matches.flatMap((m) => {
        const theme = (m.loaderData as { templateTheme?: ThemeId } | undefined)?.templateTheme;
        return theme ? [theme] : [];
      }),
      // Même chose pour une invitation gardée avec son design d'origine.
      legacy: router.state.matches.some(
        (m) => !!(m.loaderData as { legacy?: unknown } | undefined)?.legacy,
      ),
    }),
    hydrate: async ({ themes, legacy }: { themes: ThemeId[]; legacy: boolean }) => {
      await Promise.allSettled([
        ...themes.map((t) => loadTemplate(t)),
        ...(legacy ? [loadLegacyInvitation()] : []),
      ]);
    },
  });

  return router;
};
