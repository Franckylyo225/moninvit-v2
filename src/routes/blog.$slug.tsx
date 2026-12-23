import { sanitizeBlogHtml } from "@/lib/sanitize-blog-html";
import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site3/SiteShell";
import {
  CATEGORY_GRADIENTS,
  CATEGORY_LABELS,
  fetchPost,
  fetchPosts,
  formatDate,
  initials,
  type BlogPost,
} from "@/lib/blog";

const SITE = "https://moninvit.com";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await fetchPost(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ params, loaderData }) => {
    const post = loaderData as BlogPost | undefined;
    if (!post) return {};
    const url = `${SITE}/blog/${params.slug}`;
    const desc = post.seo_description ?? post.excerpt ?? "";
    const meta: Array<Record<string, string>> = [
      { title: `${post.seo_title ?? post.title} · MonInvit Blog` },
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
            publisher: {
              "@type": "Organization",
              name: "MonInvit",
              url: SITE,
            },
            datePublished: post.published_at,
            dateModified: post.updated_at,
            mainEntityOfPage: url,
          }),
        },
      ],
    };
  },
  component: BlogArticle,
});

function renderMarkdown(content: string) {
  // Content authored with the WYSIWYG admin editor is stored as HTML.
  if (/^\s*<(p|h[1-6]|ul|ol|blockquote|figure|img|div)\b/i.test(content)) {
    const safe = sanitizeBlogHtml(content);
    return (
      <div
        className="blog-html text-[16px] leading-[1.75] text-[#3A322E]"
        dangerouslySetInnerHTML={{ __html: safe }}
      />
    );
  }
  const blocks = content.split(/\n{2,}/);
  return blocks.map((block, i) => {
    const trimmed = block.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("## ")) {
      return (
        <h2
          key={i}
          className="mt-10 mb-3 font-extrabold tracking-tight text-[24px] leading-tight text-[#16110F]"
        >
          {trimmed.slice(3)}
        </h2>
      );
    }
    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={i} className="mt-8 mb-2 font-extrabold tracking-tight text-[19px] text-[#16110F]">
          {trimmed.slice(4)}
        </h3>
      );
    }
    const lines = trimmed.split("\n");
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
      return (
        <ul key={i} className="my-4 list-disc space-y-1.5 pl-5 text-[#3A322E]">
          {lines.map((l, j) => (
            <li key={j}>{l.replace(/^\s*[-*]\s+/, "")}</li>
          ))}
        </ul>
      );
    }
    if (lines.every((l) => /^\s*\d+\.\s+/.test(l))) {
      return (
        <ol key={i} className="my-4 list-decimal space-y-1.5 pl-5 text-[#3A322E]">
          {lines.map((l, j) => (
            <li key={j}>{l.replace(/^\s*\d+\.\s+/, "")}</li>
          ))}
        </ol>
      );
    }
    return (
      <p key={i} className="my-4 text-[16px] leading-[1.75] text-[#3A322E]">
        {trimmed}
      </p>
    );
  });
}

function Cover({ post, height, radius }: { post: BlogPost; height: string; radius: string }) {
  return (
    <div
      className="s3art-cover"
      role={post.cover_image_url ? "img" : undefined}
      aria-label={post.cover_image_url ? post.title : undefined}
      style={{
        height,
        borderRadius: radius,
        backgroundColor: "#D8CFC6",
        backgroundImage: post.cover_image_url
          ? `url(${post.cover_image_url})`
          : CATEGORY_GRADIENTS[post.category],
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    />
  );
}

const ART_CSS =
  "@media (max-width:760px){.site3 .s3art-top{padding:28px 0 24px !important}.site3 .s3art-h1{font-size:34px !important}.site3 .s3art-cover{height:220px !important;border-radius:22px !important}.site3 .s3art-cta{padding:26px 22px !important}.site3 .s3art-sug .s3art-cover{height:180px !important}}";

function BlogArticle() {
  const post = Route.useLoaderData();
  const [copied, setCopied] = useState(false);
  const url = `${SITE}/blog/${post.slug}`;

  const { data: all = [] } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: fetchPosts,
  });
  const suggested = all
    .filter((p) => p.id !== post.id)
    .sort((a, b) => (a.category === post.category ? -1 : b.category === post.category ? 1 : 0))
    .slice(0, 3);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <SiteShell css={ART_CSS}>
      <article>
        <header className="s3art-top" style={{ padding: "56px 0 36px" }}>
          <div className="wrap">
            <div className="narrow">
              <Link to="/blog" className="mut" style={{ fontWeight: 700, fontSize: "14.5px" }}>
                ← Retour au blog
              </Link>
              <div className="row" style={{ gap: "10px", marginTop: "22px", flexWrap: "wrap" }}>
                <span className="pill" style={{ background: "#FCE6EC", color: "#C2163F" }}>
                  {CATEGORY_LABELS[post.category]}
                </span>
                <span className="mut" style={{ fontSize: "14px" }}>
                  {[formatDate(post.published_at), `${post.reading_time_minutes} min de lecture`]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </div>
              <h1 className="h1 s3art-h1" style={{ marginTop: "16px", fontSize: "52px" }}>
                {post.title}
              </h1>
              {post.excerpt ? (
                <p className="lead" style={{ margin: "18px 0 0" }}>
                  {post.excerpt}
                </p>
              ) : null}
              <div className="row" style={{ marginTop: "24px" }}>
                {post.author_avatar_url ? (
                  <img
                    src={post.author_avatar_url}
                    alt=""
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "999px",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <div className="av" style={{ background: "#16110F" }} aria-hidden>
                    {initials(post.author_name)}
                  </div>
                )}
                <div>
                  <b>{post.author_name}</b>
                  <div className="mut" style={{ fontSize: "13px" }}>
                    Mis à jour le {new Date(post.updated_at).toLocaleDateString("fr-FR")}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="wrap">
          <div style={{ maxWidth: "1040px", margin: "0 auto" }}>
            <Cover post={post} height="480px" radius="32px" />
          </div>
          <div className="narrow" style={{ paddingTop: "40px" }}>
            <div>{renderMarkdown(post.content ?? "")}</div>

            <div className="row" style={{ gap: "10px", marginTop: "40px", flexWrap: "wrap" }}>
              <span
                className="mut"
                style={{ fontWeight: 700, fontSize: "14.5px", marginRight: "4px" }}
              >
                Partager
              </span>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(post.title + " " + url)}`}
                target="_blank"
                rel="noreferrer"
                className="chip"
                style={{ minHeight: "44px" }}
              >
                WhatsApp
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noreferrer"
                className="chip"
                style={{ minHeight: "44px" }}
              >
                Facebook
              </a>
              <button
                type="button"
                onClick={copyLink}
                className="chip"
                style={{ minHeight: "44px" }}
                aria-live="polite"
              >
                {copied ? "Lien copié" : "Copier le lien"}
              </button>
            </div>

            <div
              className="dark s3art-cta"
              style={{ borderRadius: "28px", padding: "36px", marginTop: "48px" }}
            >
              <h2 className="h3" style={{ fontSize: "24px" }}>
                Votre invitation, envoyée sur WhatsApp.
              </h2>
              <p style={{ margin: "8px 0 0", color: "#CFC7C2" }}>
                Créez votre page en 10 minutes, partagez le lien, recevez les confirmations en
                direct.
              </p>
              <Link to="/bienvenue" className="btn b-acc sm" style={{ marginTop: "20px" }}>
                Créer mon invitation
              </Link>
            </div>
          </div>
        </div>
      </article>

      {suggested.length > 0 ? (
        <section className="s3art-sug" style={{ padding: "90px 0 110px" }}>
          <div className="wrap">
            <h2 className="h3" style={{ fontSize: "26px", marginBottom: "24px" }}>
              À lire aussi
            </h2>
            <div className="g c3" style={{ gap: "34px 24px" }}>
              {suggested.map((p) => (
                <Link
                  key={p.id}
                  to="/blog/$slug"
                  params={{ slug: p.slug }}
                  style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                >
                  <Cover post={p} height="220px" radius="24px" />
                  <div className="row" style={{ gap: "8px", fontSize: "13px", flexWrap: "wrap" }}>
                    <span
                      className="pill"
                      style={{ background: "#FCE6EC", color: "#C2163F", height: "26px" }}
                    >
                      {CATEGORY_LABELS[p.category]}
                    </span>
                    <span className="mut">{`${p.reading_time_minutes} min`}</span>
                  </div>
                  <b style={{ fontSize: "19px", lineHeight: "1.3", letterSpacing: "-.015em" }}>
                    {p.title}
                  </b>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div style={{ height: "110px" }} />
      )}
    </SiteShell>
  );
}
