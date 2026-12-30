import { SITE_ORIGIN } from "@/lib/site-origin";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site3/SiteShell";
import { MariagesCss, MariagesSections } from "@/components/site3/pages/Mariages";
import { fetchSitePrices } from "@/components/site3/prices";

export const Route = createFileRoute("/mariages")({
  head: () => ({
    meta: [
      { title: "Invitation de mariage en ligne — MonInvit" },
      {
        name: "description",
        content:
          "Créez le faire-part de votre mariage en 10 minutes. Dot, civil, bénédiction, réception : vos invités répondent en un geste sur WhatsApp.",
      },
      { property: "og:title", content: "Invitation de mariage en ligne — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/mariages` }],
  }),
  loader: () => fetchSitePrices(),
  component: Page,
});

function Page() {
  const P = Route.useLoaderData();
  return (
    <SiteShell css={MariagesCss}>
      <MariagesSections P={P} />
    </SiteShell>
  );
}
