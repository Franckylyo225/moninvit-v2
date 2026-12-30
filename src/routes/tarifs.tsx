import { SITE_ORIGIN } from "@/lib/site-origin";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site3/SiteShell";
import { TarifsCss, TarifsSections } from "@/components/site3/pages/Tarifs";
import { fetchSitePrices } from "@/components/site3/prices";

export const Route = createFileRoute("/tarifs")({
  head: () => ({
    meta: [
      { title: "Tarifs — MonInvit" },
      {
        name: "description",
        content:
          "Un seul paiement, aucun abonnement. Publiez votre invitation par Wave, Orange Money ou carte. Tarifs à partir de 4 500 F.",
      },
      { property: "og:title", content: "Tarifs — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/tarifs` }],
  }),
  loader: () => fetchSitePrices(),
  component: Page,
});

function Page() {
  const P = Route.useLoaderData();
  return (
    <SiteShell css={TarifsCss}>
      <TarifsSections P={P} />
    </SiteShell>
  );
}
