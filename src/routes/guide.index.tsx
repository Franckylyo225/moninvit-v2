import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site3/SiteShell";
import { GuideCss, GuideSections } from "@/components/site3/pages/Guide";

export const Route = createFileRoute("/guide")({
  head: () => ({
    meta: [
      { title: "Le guide de l'organisatrice — MonInvit" },
      {
        name: "description",
        content:
          "Calendrier, budget, checklist, déroulé de la journée : tout ce qu'il faut savoir pour organiser un événement serein.",
      },
      { property: "og:title", content: "Le guide de l'organisatrice — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://moninvit.com/guide" }],
  }),

  component: Page,
});

function Page() {
  return (
    <SiteShell css={GuideCss}>
      <GuideSections />
    </SiteShell>
  );
}
