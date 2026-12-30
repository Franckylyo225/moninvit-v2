import { SITE_ORIGIN } from "@/lib/site-origin";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site3/SiteShell";
import { CommentCss, CommentSections } from "@/components/site3/pages/Comment";
import { fetchSitePrices } from "@/components/site3/prices";

export const Route = createFileRoute("/comment-ca-marche")({
  head: () => ({
    meta: [
      { title: "Comment ça marche — MonInvit" },
      {
        name: "description",
        content:
          "De l'idée au jour J, en 4 étapes. Une dizaine de minutes pour créer votre invitation, un seul lien pour vos invités.",
      },
      { property: "og:title", content: "Comment ça marche — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/comment-ca-marche` }],
  }),
  loader: () => fetchSitePrices(),
  component: Page,
});

function Page() {
  const P = Route.useLoaderData();
  return (
    <SiteShell css={CommentCss}>
      <CommentSections P={P} />
    </SiteShell>
  );
}
