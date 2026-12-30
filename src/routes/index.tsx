import { SITE_ORIGIN } from "@/lib/site-origin";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site3/SiteShell";
import { AccueilCss, AccueilSections } from "@/components/site3/pages/Accueil";
import { fetchSitePrices } from "@/components/site3/prices";
import { OG_IMAGE_URL } from "@/lib/og-image";
import { fetchHomeTestimonials } from "@/components/site3/testimonials-data";
import { fetchCatalogueThemes, type CatalogueTheme } from "@/components/site3/ThemeCatalogue";

// Les questions affichées sur la page (maquette W01), reprises pour les moteurs de recherche.
const HOME_FAQS: { q: string; a: string }[] = [
  {
    q: "Faut-il installer une application ?",
    a: "Non, ni vous ni vos invités. MonInvit fonctionne dans le navigateur. Vous pouvez simplement l'ajouter à l'écran d'accueil de votre téléphone.",
  },
  {
    q: "Puis-je commencer sans payer ?",
    a: "Oui. Vous créez et personnalisez votre page gratuitement. Vous ne payez qu'au moment de la publier.",
  },
  {
    q: "Comment mes invités répondent-ils ?",
    a: "Ils ouvrent le lien, donnent leur prénom, leur nom et leur numéro, indiquent s'ils viennent et combien ils seront. Vous le voyez aussitôt.",
  },
  {
    q: "Puis-je passer en Premium après la publication ?",
    a: "Oui, à tout moment. Vous payez seulement la différence et votre lien ne change pas.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MonInvit — Créez votre invitation en ligne en 10 minutes" },
      {
        name: "description",
        content:
          "Créez une invitation en ligne pour vos mariages, anniversaires, baptêmes et événements d'entreprise. Partagez-la sur WhatsApp, suivez les réponses en direct.",
      },
      { property: "og:title", content: "MonInvit — Créez votre invitation en ligne en 10 minutes" },
      {
        property: "og:description",
        content:
          "Créez une invitation en ligne pour vos événements. Partagez-la sur WhatsApp, suivez les réponses en direct.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_ORIGIN}/` },
      { property: "og:image", content: OG_IMAGE_URL },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "MonInvit — Créez votre invitation en ligne en 10 minutes",
      },
      { name: "twitter:image", content: OG_IMAGE_URL },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "MonInvit",
          url: SITE_ORIGIN,
          inLanguage: "fr",
          description:
            "Invitations en ligne pour mariages et événements — RSVP en direct, partage WhatsApp.",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: HOME_FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  loader: async () => {
    const [prices, testimonials, themes] = await Promise.all([
      fetchSitePrices(),
      fetchHomeTestimonials(),
      // Sert aux filtres et à la mention Premium : la page s'en passe si la base tarde.
      Promise.race([
        fetchCatalogueThemes(),
        new Promise<CatalogueTheme[]>((ok) => setTimeout(() => ok([]), 5000)),
      ]),
    ]);
    return { prices, testimonials, themes };
  },
  component: Page,
});

function Page() {
  const { prices: P, testimonials, themes } = Route.useLoaderData();
  return (
    <SiteShell css={AccueilCss}>
      <AccueilSections P={P} T={testimonials} themes={themes} />
    </SiteShell>
  );
}
