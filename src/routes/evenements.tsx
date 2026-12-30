import { SITE_ORIGIN } from "@/lib/site-origin";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site3/SiteShell";
import { EvenementsCss, EvenementsSections } from "@/components/site3/pages/Evenements";
import { fetchSitePrices } from "@/components/site3/prices";

export const Route = createFileRoute("/evenements")({
  head: () => ({
    meta: [
      { title: "Invitations pour tous vos événements — MonInvit" },
      {
        name: "description",
        content:
          "Anniversaire, baptême, entreprise, inauguration, hommage : créez une invitation en ligne adaptée à chaque occasion. Partagez sur WhatsApp.",
      },
      { property: "og:title", content: "Invitations pour tous vos événements — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/evenements` }],
  }),
  loader: () => fetchSitePrices(),
  component: Page,
});

function Page() {
  const P = Route.useLoaderData();
  return (
    <SiteShell css={EvenementsCss}>
      <EvenementsSections P={P} />
    </SiteShell>
  );
}
