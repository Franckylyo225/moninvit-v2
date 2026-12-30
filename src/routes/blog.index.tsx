import { SITE_ORIGIN } from "@/lib/site-origin";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site3/SiteShell";
import { BlogCss, BlogSections } from "@/components/site3/pages/Blog";
import { BlogLiveCss } from "@/components/site3/BlogLive";
import { fetchPosts } from "@/lib/blog";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Blog — Conseils et inspirations | MonInvit" },
      {
        name: "description",
        content:
          "Guides pratiques, checklists et idées pour organiser votre mariage, anniversaire ou événement en Afrique de l'Ouest.",
      },
      { property: "og:title", content: "Blog — MonInvit" },
      {
        property: "og:description",
        content: "Guides pratiques et inspirations pour organiser votre événement.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_ORIGIN}/blog` },
      { property: "og:site_name", content: "MonInvit" },
      { property: "og:locale", content: "fr_FR" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/blog` }],
  }),
  loader: () => fetchPosts().catch(() => []),
  component: BlogIndex,
});

function BlogIndex() {
  const posts = Route.useLoaderData();
  return (
    <SiteShell css={BlogCss + BlogLiveCss}>
      <BlogSections posts={posts} />
    </SiteShell>
  );
}
