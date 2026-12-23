import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { SiteShell } from "@/components/site3/SiteShell";
import { sanitizeBlogHtml } from "@/lib/sanitize-blog-html";
import {
  CATEGORY_GRADIENTS,
  CATEGORY_LABELS,
  fetchGuidePosts,
  fetchPosts,
  formatDate,
  initials,
  type BlogPost,
} from "@/lib/blog";
import { GUIDE_PATH_INFO, GUIDE_TOPIC_LABELS, pathPosts } from "@/lib/guide";
import { recordArticleView } from "@/lib/public-content.functions";

/**
 * La page d'un article, pour le Blog (/blog/…) comme pour le Guide (/guide/…).
 * Même contenu, même mise en page ; changent le lien de retour, l'étiquette
 * (catégorie du blog ou thème du guide), les suggestions et, dans le Guide, la
 * navigation dans le parcours.
 */

export const SITE = "https://moninvit.com";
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

type CoverSource = { title: string; cover_image_url: string | null; fallback: string };

function Cover({ src, height, radius }: { src: CoverSource; height: string; radius: string }) {
  return (
    <div
      className="s3art-cover"
      role={src.cover_image_url ? "img" : undefined}
      aria-label={src.cover_image_url ? src.title : undefined}
      style={{
        height,
        borderRadius: radius,
        backgroundColor: "#D8CFC6",
        backgroundImage: src.cover_image_url ? `url(${src.cover_image_url})` : src.fallback,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    />
  );
}

// Les titres d'étape peuvent être longs : le bouton passe à la ligne.
const NAV_BTN = {
  minHeight: "44px",
  height: "auto",
  padding: "10px 18px",
  whiteSpace: "normal",
  textAlign: "left",
  lineHeight: 1.3,
} as const;

const GUIDE_GRADIENT = "linear-gradient(135deg, #E82050, #7A1030)";

const ART_CSS =
  "@media (max-width:760px){.site3 .s3art-top{padding:28px 0 24px !important}.site3 .s3art-h1{font-size:34px !important}.site3 .s3art-cover{height:220px !important;border-radius:22px !important}.site3 .s3art-cta{padding:26px 22px !important}.site3 .s3art-sug .s3art-cover{height:180px !important}}";

type Suggestion = {
  id: string;
  slug: string;
  title: string;
  minutes: number;
  label: string;
  cover: CoverSource;
};

export function ArticleView({ post, kind }: { post: BlogPost; kind: ArticleKind }) {
  const [copied, setCopied] = useState(false);
  const url = `${SITE}/${kind}/${post.slug}`;
  const isGuide = kind === "guide";

  // Une lecture comptée par affichage de l'article (le serveur dédoublonne).
  const countView = useServerFn(recordArticleView);
  const counted = useRef<string | null>(null);
  useEffect(() => {
    if (counted.current === post.slug) return;
    counted.current = post.slug;
    void countView({ data: { slug: post.slug } }).catch(() => undefined);
  }, [post.slug, countView]);

  const { data: blogPosts = [] } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: fetchPosts,
    enabled: !isGuide,
  });
  const { data: guidePosts = [] } = useQuery({
    queryKey: ["guide-posts"],
    queryFn: fetchGuidePosts,
    enabled: isGuide,
  });

  const label = isGuide
    ? post.guide_topic
      ? GUIDE_TOPIC_LABELS[post.guide_topic]
      : "Guide"
    : CATEGORY_LABELS[post.category];

  // Parcours : l'étape courante et ses voisines.
  const steps = isGuide && post.guide_path ? pathPosts(guidePosts, post.guide_path) : [];
  const stepIndex = steps.findIndex((p) => p.id === post.id);
  const prev = stepIndex > 0 ? steps[stepIndex - 1] : null;
  const next = stepIndex >= 0 && stepIndex < steps.length - 1 ? steps[stepIndex + 1] : null;

  const suggested: Suggestion[] = isGuide
    ? guidePosts
        .filter((p) => p.id !== post.id && p.id !== next?.id)
        .sort((a, b) =>
          a.guide_topic === post.guide_topic ? -1 : b.guide_topic === post.guide_topic ? 1 : 0,
        )
        .slice(0, 3)
        .map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          minutes: p.reading_time_minutes,
          label: p.guide_topic ? GUIDE_TOPIC_LABELS[p.guide_topic] : "Guide",
          cover: { title: p.title, cover_image_url: p.cover_image_url, fallback: GUIDE_GRADIENT },
        }))
    : blogPosts
        .filter((p) => p.id !== post.id)
        .sort((a, b) => (a.category === post.category ? -1 : b.category === post.category ? 1 : 0))
        .slice(0, 3)
        .map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          minutes: p.reading_time_minutes,
          label: CATEGORY_LABELS[p.category],
          cover: {
            title: p.title,
            cover_image_url: p.cover_image_url,
            fallback: CATEGORY_GRADIENTS[p.category],
          },
        }));

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const updated = post.updated_at ? new Date(post.updated_at) : null;

  return (
    <SiteShell css={ART_CSS}>
      <article>
        <header className="s3art-top" style={{ padding: "56px 0 36px" }}>
          <div className="wrap">
            <div className="narrow">
              <Link
                to={isGuide ? "/guide" : "/blog"}
                className="mut"
                style={{ fontWeight: 700, fontSize: "14.5px" }}
              >
                {isGuide ? "← Retour au guide" : "← Retour au blog"}
              </Link>
              <div className="row" style={{ gap: "10px", marginTop: "22px", flexWrap: "wrap" }}>
                <span className="pill" style={{ background: "#FCE6EC", color: "#C2163F" }}>
                  {label}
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
                  {updated && !Number.isNaN(updated.getTime()) ? (
                    <div className="mut" style={{ fontSize: "13px" }}>
                      Mis à jour le {updated.toLocaleDateString("fr-FR")}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="wrap">
          <div style={{ maxWidth: "1040px", margin: "0 auto" }}>
            <Cover
              src={{
                title: post.title,
                cover_image_url: post.cover_image_url,
                fallback: isGuide ? GUIDE_GRADIENT : CATEGORY_GRADIENTS[post.category],
              }}
              height="480px"
              radius="32px"
            />
          </div>
          <div className="narrow" style={{ paddingTop: "40px" }}>
            <div>{renderMarkdown(post.content ?? "")}</div>

            {post.guide_path && stepIndex >= 0 ? (
              <nav
                aria-label="Parcours"
                className="card"
                style={{ marginTop: "40px", padding: "22px 24px" }}
              >
                <div className="eb">{`Parcours · ${GUIDE_PATH_INFO[post.guide_path].title}`}</div>
                <div className="mut" style={{ fontSize: "14px", marginTop: "6px" }}>
                  {`Étape ${stepIndex + 1} sur ${steps.length}`}
                </div>
                <div
                  className="row"
                  style={{
                    gap: "10px",
                    marginTop: "16px",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                  }}
                >
                  {prev ? (
                    <Link
                      to="/guide/$slug"
                      params={{ slug: prev.slug }}
                      className="btn b-line sm"
                      style={NAV_BTN}
                    >
                      {`← ${prev.title}`}
                    </Link>
                  ) : (
                    <span />
                  )}
                  {next ? (
                    <Link
                      to="/guide/$slug"
                      params={{ slug: next.slug }}
                      className="btn b-ink sm"
                      style={NAV_BTN}
                    >
                      {`Étape suivante : ${next.title} →`}
                    </Link>
                  ) : (
                    <Link to="/guide" className="btn b-ink sm" style={NAV_BTN}>
                      {"Parcours terminé · Retour au guide"}
                    </Link>
                  )}
                </div>
              </nav>
            ) : null}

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
                  to={isGuide ? "/guide/$slug" : "/blog/$slug"}
                  params={{ slug: p.slug }}
                  style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                >
                  <Cover src={p.cover} height="220px" radius="24px" />
                  <div className="row" style={{ gap: "8px", fontSize: "13px", flexWrap: "wrap" }}>
                    <span
                      className="pill"
                      style={{ background: "#FCE6EC", color: "#C2163F", height: "26px" }}
                    >
                      {p.label}
                    </span>
                    <span className="mut">{`${p.minutes} min`}</span>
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
