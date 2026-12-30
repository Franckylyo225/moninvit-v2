import { SITE_ORIGIN } from "@/lib/site-origin";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site3/SiteShell";
import { ModelesCss, ModelesSections } from "@/components/site3/pages/Modeles";
import { fetchCatalogueThemes, ThemeCatalogueCss } from "@/components/site3/ThemeCatalogue";

export const Route = createFileRoute("/modeles")({
  head: () => ({
    meta: [
      { title: "Modèles d'invitation — MonInvit" },
      {
        name: "description",
        content:
          "Des modèles d'invitation pour mariages, anniversaires, baptêmes, événements d'entreprise et hommages. Choisissez, personnalisez, partagez sur WhatsApp.",
      },
      { property: "og:title", content: "Modèles d'invitation — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/modeles` }],
  }),
  loader: () => fetchCatalogueThemes(),
  component: Page,
});

function Page() {
  const themes = Route.useLoaderData();
  return (
    <SiteShell css={ModelesCss + ThemeCatalogueCss}>
      <ModelesSections themes={themes} />
    </SiteShell>
  );
}
