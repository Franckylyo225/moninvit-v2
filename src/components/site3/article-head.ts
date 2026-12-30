import { SITE_ORIGIN } from "@/lib/site-origin";
import type { BlogPost } from "@/lib/blog";

// À part de la page d'article : l'en-tête part avec toutes les pages, la page non.
export const SITE = SITE_ORIGIN;
export type ArticleKind = "blog" | "guide";

/** Balises <head> d'un article : titre, description, Open Graph, JSON-LD. */
export function articleHead(post: BlogPost | undefined, kind: ArticleKind) {
  if (!post) return {};
  // Un article des deux rubriques a deux adresses : l'adresse de référence est
  // celle du blog, pour que Google n'y voie pas un contenu en double.
  const url = `${SITE}/${post.show_in_blog ? "blog" : "guide"}/${post.slug}`;
  const desc = post.seo_description ?? post.excerpt ?? "";
  const suffix = kind === "guide" ? "Guide MonInvit" : "MonInvit Blog";
  const meta: Array<Record<string, string>> = [
    { title: `${post.seo_title ?? post.title} · ${suffix}` },
    { name: "description", content: desc },
    { property: "og:title", content: post.title },
    { property: "og:description", content: post.excerpt ?? desc },
    { property: "og:url", content: url },
    { property: "og:type", content: "article" },
    { property: "og:site_name", content: "MonInvit.com" },
    { property: "og:locale", content: "fr_FR" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: post.title },
    { name: "twitter:description", content: post.excerpt ?? desc },
  ];
  if (post.cover_image_url) {
    const img = post.cover_image_url.startsWith("http")
      ? post.cover_image_url
      : `${SITE}${post.cover_image_url}`;
    meta.push({ property: "og:image", content: img });
    meta.push({ name: "twitter:image", content: img });
  }
  return {
    meta,
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt ?? desc,
          image: post.cover_image_url ?? undefined,
          author: { "@type": "Organization", name: "MonInvit" },
          publisher: { "@type": "Organization", name: "MonInvit", url: SITE },
          datePublished: post.published_at,
          dateModified: post.updated_at,
          mainEntityOfPage: url,
        }),
      },
    ],
  };
}
