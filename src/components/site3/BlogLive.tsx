import * as React from "react";
import { Link } from "@tanstack/react-router";
import {
  CATEGORIES,
  CATEGORY_GRADIENTS,
  CATEGORY_LABELS,
  formatDate,
  type BlogCategory,
  type BlogPost,
} from "@/lib/blog";

function Cover({
  post,
  style,
  className,
}: {
  post: BlogPost;
  style: React.CSSProperties;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        ...style,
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

const meta = (p: BlogPost) =>
  [CATEGORY_LABELS[p.category], formatDate(p.published_at), `${p.reading_time_minutes} min`]
    .filter(Boolean)
    .join(" · ");

/** En-tête, article à la une et liste du blog (maquette W08), avec les vrais articles. */
export function BlogLive({ posts }: { posts: BlogPost[] }) {
  const [cat, setCat] = React.useState<BlogCategory | "all">("all");
  const cats = CATEGORIES.filter((c) => c.key === "all" || posts.some((p) => p.category === c.key));
  const list = cat === "all" ? posts : posts.filter((p) => p.category === cat);
  const featured = list.find((p) => p.is_featured) ?? list[0];
  const rest = list.filter((p) => p !== featured);

  return (
    <>
      <section className="s3blog1" style={{ padding: "70px 0 70px" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div style={{ margin: "0 auto", maxWidth: "820px" }}>
            <span className="eb">Blog</span>
            <h1 className="h1" style={{ marginTop: "18px" }}>
              Idées, conseils et nouveautés.
            </h1>
            <p className="lead" style={{ margin: "20px auto 0", maxWidth: "640px" }}>
              Pour préparer vos événements sereinement, avec ce qui marche vraiment chez nous.
            </p>
            <div
              className="row"
              style={{ justifyContent: "center", gap: "8px", flexWrap: "wrap", marginTop: "30px" }}
            >
              {cats.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  aria-pressed={cat === c.key}
                  className={cat === c.key ? "chip on" : "chip"}
                  style={{ minHeight: "44px" }}
                  onClick={() => setCat(c.key)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {featured && (
        <section className="s3blog2" style={{ paddingBottom: "70px" }}>
          <div className="wrap">
            <Link
              to="/blog/$slug"
              params={{ slug: featured.slug }}
              className="card s3blog3"
              style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", overflow: "hidden" }}
            >
              <Cover post={featured} className="s3blog4" style={{ minHeight: "420px" }} />
              <div
                className="s3blog5"
                style={{
                  padding: "48px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <div className="row" style={{ gap: "10px", flexWrap: "wrap" }}>
                  <span className="pill" style={{ background: "#E82050", color: "#FFFFFF" }}>
                    À la une
                  </span>
                  <span className="mut" style={{ fontSize: "14px" }}>
                    {meta(featured)}
                  </span>
                </div>
                <h2 className="h2 s3blog6" style={{ marginTop: "18px", fontSize: "40px" }}>
                  {featured.title}
                </h2>
                {featured.excerpt && (
                  <p className="lead" style={{ margin: "16px 0 0" }}>
                    {featured.excerpt}
                  </p>
                )}
                <div className="row" style={{ marginTop: "24px" }}>
                  <div className="av" style={{ background: "#16110F" }}>
                    MI
                  </div>
                  <div>
                    <b>{featured.author_name || "L'équipe MonInvit"}</b>
                    <div className="mut" style={{ fontSize: "13px" }}>
                      Abidjan
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <section className="s3blog7" style={{ paddingBottom: "100px" }}>
          <div className="wrap">
            <h2 className="h3" style={{ fontSize: "26px", marginBottom: "24px" }}>
              Derniers articles
            </h2>
            <div className="g c3 s3bloglist" style={{ gap: "34px 24px" }}>
              {rest.map((p) => (
                <Link
                  key={p.id}
                  to="/blog/$slug"
                  params={{ slug: p.slug }}
                  style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                >
                  <Cover
                    post={p}
                    className="s3blogcover"
                    style={{ height: "240px", borderRadius: "24px" }}
                  />
                  <div className="row" style={{ gap: "8px", fontSize: "13px", flexWrap: "wrap" }}>
                    <span
                      className="pill"
                      style={{ background: "#FCE6EC", color: "#C2163F", height: "26px" }}
                    >
                      {CATEGORY_LABELS[p.category]}
                    </span>
                    <span className="mut">
                      {[formatDate(p.published_at), `${p.reading_time_minutes} min`]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </div>
                  <b style={{ fontSize: "20px", lineHeight: "1.3", letterSpacing: "-.015em" }}>
                    {p.title}
                  </b>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {posts.length === 0 && (
        <p className="mut" style={{ textAlign: "center", padding: "0 0 80px" }}>
          Les premiers articles arrivent bientôt.
        </p>
      )}
    </>
  );
}

export const BlogLiveCss =
  "@media (max-width:760px){.site3 .s3bloglist{grid-template-columns:1fr !important;gap:28px !important}.site3 .s3blogcover{height:200px !important}}";
