import { SITE_ORIGIN } from "@/lib/site-origin";
import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

const BASE_URL = SITE_ORIGIN;

interface SitemapEntry {
  path: string;
  /** Jour de publication, pour les articles. */
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const entries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/mariages", changefreq: "monthly", priority: "0.9" },
  { path: "/evenements", changefreq: "monthly", priority: "0.9" },
  { path: "/tarifs", changefreq: "monthly", priority: "0.9" },
  { path: "/evenements/entreprise", changefreq: "monthly", priority: "0.8" },
  { path: "/modeles", changefreq: "weekly", priority: "0.8" },
  { path: "/comment-ca-marche", changefreq: "monthly", priority: "0.8" },
  { path: "/guide", changefreq: "weekly", priority: "0.7" },
  { path: "/blog", changefreq: "weekly", priority: "0.7" },
  { path: "/contact", changefreq: "yearly", priority: "0.4" },
  { path: "/mentions-legales", changefreq: "yearly", priority: "0.2" },
  { path: "/conditions-generales-de-vente", changefreq: "yearly", priority: "0.2" },
  { path: "/politique-de-confidentialite", changefreq: "yearly", priority: "0.2" },
];

const article = (path: string, publishedAt: string | null): SitemapEntry => ({
  path,
  lastmod: publishedAt?.slice(0, 10),
  changefreq: "monthly",
  priority: "0.6",
});

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const all: SitemapEntry[] = [...entries];
        try {
          const { readPublishedPosts, readGuidePosts } = await import("@/lib/admin-content.server");
          for (const p of await readPublishedPosts()) {
            all.push(article(`/blog/${p.slug}`, p.published_at));
          }
          // Un article présent dans les deux rubriques garde une seule adresse
          // dans le sitemap : celle du blog, déjà listée.
          for (const p of await readGuidePosts()) {
            if (all.some((e) => e.path === `/blog/${p.slug}`)) continue;
            all.push(article(`/guide/${p.slug}`, p.published_at));
          }
        } catch (error) {
          console.error("[sitemap] articles illisibles", error);
          /* sitemap stays static if the blog cannot be read */
        }

        const urls = all

          .map((e) =>
            [
              `  <url>`,
              `    <loc>${BASE_URL}${e.path}</loc>`,
              e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
              e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
              e.priority ? `    <priority>${e.priority}</priority>` : null,
              `  </url>`,
            ]
              .filter(Boolean)
              .join("\n"),
          )
          .join("\n");

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
