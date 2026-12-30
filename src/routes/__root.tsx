import { SITE_ORIGIN } from "@/lib/site-origin";
import { OG_IMAGE_ALT, OG_IMAGE_URL } from "@/lib/og-image";
import { markUnknownPath } from "@/lib/analytics";
import { NotFoundPage } from "@/components/public/NotFoundPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { LIGHT_DEVICE_SCRIPT } from "../lib/light-device";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { WeddingProvider } from "../lib/wedding-store";
import { Toaster } from "../components/ui/sonner";
import { ConsentProvider } from "../lib/consent";
import { ConsentManager } from "../components/consent/ConsentManager";
import { useFacebookPixelPageView } from "../hooks/use-facebook-pixel";
import { useGaPageView } from "../hooks/use-ga-page-view";
import { registerAppServiceWorker } from "../components/pwa/pwa-install";

/** Les pages qui proposent d'installer MonInvit : jamais celles des invités. */
const INSTALLABLE = /^\/(app|login|dashboard)(\/|$)/;

/** Les pages ouvertes par les invités gardent leur propre couleur de barre. */
const GUEST_PAGE = /^\/(\$slug|e\/|livre-or\/|table\/)/;

function NotFoundComponent() {
  useEffect(() => markUnknownPath(window.location.pathname), []);
  return <NotFoundPage variant="page" />;
}

// Router 1.170 widened the boundary's `error` to unknown; both the console
// and the reporter take it as-is.
function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-v3-bg px-5 font-site text-v3-ink">
      <div className="max-w-sm text-center">
        <h1 className="font-titre text-[24px] font-semibold">Un petit imprévu</h1>
        <p className="mt-2 text-[14px] text-v3-muted">
          Quelque chose n'a pas fonctionné. Réessayez ou revenez à l'accueil.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="flex h-12 items-center justify-center rounded-pilule bg-framboise-500 px-6 text-[15px] font-bold text-white"
          >
            Réessayer
          </button>
          <a
            href="/"
            className="flex h-12 items-center justify-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-6 text-[15px] font-bold"
          >
            Accueil
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "MonInvit — Invitations de mariage digitales" },
      {
        name: "description",
        content:
          "Créez votre invitation de mariage digitale en 10 minutes. RSVP, programme et partage WhatsApp — pensée pour l'Afrique de l'Ouest.",
      },
      { name: "author", content: "MonInvit.com" },
      {
        name: "keywords",
        content:
          "invitation mariage digitale, faire-part mariage en ligne, RSVP mariage, invitation dot Afrique, invitation mariage Côte d'Ivoire, invitation mariage Sénégal, invitation mariage Bénin, invitation mariage Togo, invitation mariage Mali, invitation mariage Burkina Faso, invitation mariage Afrique de l'Ouest, faire-part digital, invitation WhatsApp",
      },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      {
        name: "theme-color",
        content: GUEST_PAGE.test(matches.at(-1)?.fullPath ?? "") ? "#993556" : "#E82050",
      },
      // Geo targeting — Afrique de l'Ouest
      { name: "geo.region", content: "CI" },
      { name: "geo.placename", content: "Abidjan, Côte d'Ivoire" },
      // Open Graph defaults
      { property: "og:site_name", content: "MonInvit.com" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_FR" },
      { property: "og:locale:alternate", content: "fr_CI" },
      { property: "og:locale:alternate", content: "fr_SN" },
      { property: "og:locale:alternate", content: "fr_BJ" },
      { property: "og:locale:alternate", content: "fr_TG" },
      { property: "og:locale:alternate", content: "fr_ML" },
      { property: "og:locale:alternate", content: "fr_BF" },
      { property: "og:title", content: "MonInvit — Invitations de mariage digitales" },
      {
        property: "og:description",
        content:
          "Créez votre invitation de mariage digitale en 10 minutes. RSVP, programme et partage WhatsApp — pensée pour l'Afrique de l'Ouest.",
      },
      // Twitter defaults
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@moninvit" },
      { name: "twitter:title", content: "MonInvit — Invitations de mariage digitales" },
      {
        name: "twitter:description",
        content:
          "Créez votre invitation de mariage digitale en 10 minutes. RSVP, programme et partage WhatsApp — pensée pour l'Afrique de l'Ouest.",
      },
      { property: "og:image", content: OG_IMAGE_URL },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: OG_IMAGE_ALT },
      { name: "twitter:image", content: OG_IMAGE_URL },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "icon", type: "image/x-icon", href: "/favicon.ico?v=3" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png?v=3" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16.png?v=3" },
      { rel: "shortcut icon", href: "/favicon.ico?v=3" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png?v=3" },
      ...(INSTALLABLE.test(matches.at(-1)?.fullPath ?? "")
        ? [{ rel: "manifest", href: "/manifest.webmanifest" }]
        : []),
    ],
    scripts: [
      { children: LIGHT_DEVICE_SCRIPT },
      {
        // La clé d'une invitation à reprendre quitte la barre d'adresse avant tout
        // le reste : ni la mesure d'audience ni le pixel ne doivent la lire.
        children:
          "if(location.pathname==='/creer/reprendre'&&location.hash){window.__cleReprise=location.hash.slice(1);history.replaceState(history.state,'',location.pathname)}",
      },
      {
        children:
          "window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});",
      },

      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "MonInvit.com",
          url: SITE_ORIGIN,
          logo: `${SITE_ORIGIN}/favicon.png`,
          description:
            "Plateforme d'invitations de mariage digitales pour l'Afrique de l'Ouest : RSVP, partage WhatsApp, gestion des invités.",
          areaServed: [
            { "@type": "Country", name: "Côte d'Ivoire" },
            { "@type": "Country", name: "Sénégal" },
            { "@type": "Country", name: "Bénin" },
            { "@type": "Country", name: "Togo" },
            { "@type": "Country", name: "Mali" },
            { "@type": "Country", name: "Burkina Faso" },
            { "@type": "Country", name: "Guinée" },
            { "@type": "Country", name: "Niger" },
          ],
          sameAs: [
            "https://www.instagram.com/moninvit_web/",
            "https://www.tiktok.com/@moninvit.com",
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    // Le script d'en-tête pose « light-device » avant React.
    <html lang="fr" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  // `/theme-thumb/*` n'est pas une page visitée : c'est la route interne
  // capturée pour générer les vignettes de thèmes, et elle doit rester sans
  // aucun élément d'interface par-dessus le gabarit.
  const isThumbnailCapture = useRouterState({
    select: (s) => s.location.pathname.startsWith("/theme-thumb/"),
  });
  // Aperçu dans un cadre (choix du design) : la page autour gère déjà les cookies.
  const isFramed = useRouterState({
    select: (s) =>
      s.location.pathname.startsWith("/e/") &&
      "design" in (s.location.search as Record<string, unknown>),
  });
  const inClientSpace = useRouterState({
    select: (s) => /^\/app(\/|$)/.test(s.location.pathname),
  });
  useEffect(() => {
    if (inClientSpace) void registerAppServiceWorker();
  }, [inClientSpace]);
  useFacebookPixelPageView();
  useGaPageView();

  useEffect(() => {
    // Déconnexion : on quitte d'abord l'espace privé. Recharger la page en cours
    // sans session afficherait une erreur le temps que la connexion s'ouvre.
    // Ensuite seulement, le cache est vidé : il ne garde rien du compte précédent.
    const leave = async () => {
      const path = router.state.location.pathname;
      const to = /^\/admin(\/|$)/.test(path)
        ? "/admin/login"
        : /^\/(app|dashboard)(\/|$)/.test(path)
          ? "/login"
          : null;
      try {
        if (to && path !== to) await router.navigate({ to, replace: true });
      } finally {
        queryClient.clear();
        if (!to) router.invalidate();
      }
    };
    import("@/integrations/supabase/client").then(({ supabase }) => {
      const { data: sub } = supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") {
          void leave();
          return;
        }
        if (event !== "SIGNED_IN" && event !== "USER_UPDATED") return;
        router.invalidate();
        queryClient.invalidateQueries();
      });
      return () => sub.subscription.unsubscribe();
    });
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <ConsentProvider>
        <WeddingProvider>
          <Outlet />
          <Toaster position="top-center" richColors closeButton />
          {isThumbnailCapture || isFramed ? null : <ConsentManager />}
        </WeddingProvider>
      </ConsentProvider>
    </QueryClientProvider>
  );
}
