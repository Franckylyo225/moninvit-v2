import { useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  GUIDE_PATHS,
  GUIDE_PATH_INFO,
  GUIDE_TOPIC_LABELS,
  fold,
  pathPosts,
  type GuidePost,
  type GuideTopic,
} from "@/lib/guide";

/**
 * Le haut du Guide de l'organisatrice, branché sur les articles publiés depuis
 * l'administration (rubrique « Guide ») : recherche, parcours et « Les plus
 * lus ». La mise en page reprend la maquette du site vitrine V3.
 */

const ARROW = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const STEP_NUM = {
  width: "24px",
  height: "24px",
  flex: "none",
  borderRadius: "24px",
  background: "#F6F3EF",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: "700",
  fontSize: "12px",
} as const;

function topicLabel(p: GuidePost) {
  return p.guide_topic ? GUIDE_TOPIC_LABELS[p.guide_topic] : "Guide";
}

function GuideCard({ post }: { post: GuidePost }) {
  return (
    <Link
      to="/guide/$slug"
      params={{ slug: post.slug }}
      className="card"
      style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}
    >
      <div className="row" style={{ justifyContent: "space-between", gap: "10px" }}>
        <span className="pill" style={{ background: "#FCE6EC", color: "#C2163F" }}>
          {topicLabel(post)}
        </span>
        <span className="mut" style={{ fontSize: "13px" }}>
          {`${post.reading_time_minutes} min de lecture`}
        </span>
      </div>
      <b style={{ fontSize: "19px", lineHeight: "1.3", letterSpacing: "-.01em" }}>{post.title}</b>
      <span
        className="row"
        style={{
          gap: "6px",
          color: "#E82050",
          fontWeight: "700",
          fontSize: "14.5px",
          marginTop: "auto",
        }}
      >
        {"Lire"}
        {ARROW}
      </span>
    </Link>
  );
}

export function GuideLive({ posts }: { posts: GuidePost[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<GuideTopic | "all">("all");
  const listRef = useRef<HTMLElement>(null);

  const q = fold(query.trim());
  const results = useMemo(
    () =>
      q
        ? posts.filter((p) => fold(`${p.title} ${p.excerpt ?? ""} ${topicLabel(p)}`).includes(q))
        : [],
    [posts, q],
  );

  // Filtres : les thèmes réellement présents, du plus fourni au moins fourni.
  const topics = useMemo(() => {
    const count = new Map<GuideTopic, number>();
    for (const p of posts)
      if (p.guide_topic) count.set(p.guide_topic, (count.get(p.guide_topic) ?? 0) + 1);
    return [...count.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([t]) => t);
  }, [posts]);

  // `posts` arrive déjà trié du plus lu au moins lu.
  const popular = (topic === "all" ? posts : posts.filter((p) => p.guide_topic === topic)).slice(
    0,
    6,
  );

  const paths = GUIDE_PATHS.map((path) => ({ path, steps: pathPosts(posts, path) }));
  const readyPaths = paths.filter((p) => p.steps.length > 0).length;

  return (
    <>
      <section className="s3guide1" style={{ padding: "70px 0 70px" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div style={{ margin: "0 auto", maxWidth: "860px" }}>
            <span className="eb">{"Gratuit · pas à pas"}</span>
            <h1 className="h1" style={{ marginTop: "18px" }}>
              {"Le guide de l'organisatrice."}
            </h1>
            <p className="lead" style={{ margin: "20px auto 0", maxWidth: "680px" }}>
              {
                "Faire-part, liste d'invités, budget, déroulé du jour J : nos guides pratiques, écrits pour les événements d'ici."
              }
            </p>
            {posts.length > 0 ? (
              <form
                role="search"
                className="row"
                onSubmit={(e) => {
                  e.preventDefault();
                  listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                style={{
                  margin: "30px auto 0",
                  maxWidth: "560px",
                  height: "60px",
                  borderRadius: "999px",
                  background: "#FFFFFF",
                  border: "1px solid #E6DFDA",
                  padding: "0 8px 0 22px",
                  gap: "10px",
                  color: "#8A807B",
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-4-4" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher un guide : budget, dot, relances…"
                  aria-label="Rechercher un guide"
                  style={{
                    flex: "1",
                    minWidth: 0,
                    height: "44px",
                    border: 0,
                    outline: "none",
                    background: "transparent",
                    font: "inherit",
                    fontSize: "16px",
                    color: "#16110F",
                  }}
                />
                <button type="submit" className="btn b-ink sm" style={{ height: "44px" }}>
                  {"Rechercher"}
                </button>
              </form>
            ) : null}
          </div>
        </div>
      </section>

      <section className="s3guide2" style={{ paddingBottom: "100px" }}>
        <div className="wrap">
          <div style={{ maxWidth: "760px" }}>
            <div className="eb">{"Par où commencer ?"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {readyPaths === 3 ? "Trois parcours complets." : "Des parcours pas à pas."}
            </h2>
            <p className="lead" style={{ margin: "18px 0 0" }}>
              {"Dans l'ordre où vous en aurez besoin."}
            </p>
          </div>
          <div className="g c3" style={{ marginTop: "36px" }}>
            {paths.map(({ path, steps }) => {
              const info = GUIDE_PATH_INFO[path];
              const minutes = steps.reduce((t, p) => t + p.reading_time_minutes, 0);
              return (
                <div
                  key={path}
                  className="card"
                  style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
                >
                  <div
                    className={`ph ${info.ph}`}
                    style={{ height: "160px", position: "relative" }}
                  >
                    <span
                      className="pill"
                      style={{
                        position: "absolute",
                        left: "16px",
                        bottom: "14px",
                        background: "#FFFFFF",
                        color: "#16110F",
                      }}
                    >
                      {steps.length > 0
                        ? `${steps.length} guide${steps.length > 1 ? "s" : ""} · ${minutes} min`
                        : "En préparation"}
                    </span>
                  </div>
                  <div
                    style={{ padding: "24px", display: "flex", flexDirection: "column", flex: "1" }}
                  >
                    <h3 className="h3">{info.title}</h3>
                    {steps.length > 0 ? (
                      <>
                        <div style={{ marginTop: "14px" }}>
                          {steps.slice(0, 3).map((p, i) => (
                            <Link
                              key={p.id}
                              to="/guide/$slug"
                              params={{ slug: p.slug }}
                              className="row"
                              style={{
                                padding: "10px 0",
                                borderTop: "1px solid #F1ECE8",
                                fontSize: "14.5px",
                                minHeight: "44px",
                              }}
                            >
                              <span style={STEP_NUM}>{String(i + 1)}</span>
                              {p.title}
                            </Link>
                          ))}
                          {steps.length > 3 ? (
                            <div
                              className="mut"
                              style={{
                                padding: "10px 0",
                                borderTop: "1px solid #F1ECE8",
                                fontSize: "14px",
                              }}
                            >
                              {`Et ${steps.length - 3} autre${steps.length - 3 > 1 ? "s" : ""} étape${steps.length - 3 > 1 ? "s" : ""}`}
                            </div>
                          ) : null}
                        </div>
                        <div style={{ marginTop: "auto", paddingTop: "14px" }}>
                          <Link
                            to="/guide/$slug"
                            params={{ slug: steps[0].slug }}
                            className="btn b-ink sm"
                          >
                            {"Commencer le parcours"}
                          </Link>
                        </div>
                      </>
                    ) : (
                      <p className="mut" style={{ margin: "14px 0 0", fontSize: "14.5px" }}>
                        {"Les guides de ce parcours arrivent bientôt."}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {posts.length > 0 ? (
        <section
          ref={listRef}
          id="guides"
          className="s3guide3"
          style={{ paddingBottom: "100px", scrollMarginTop: "90px" }}
        >
          <div className="wrap">
            <div
              className="row stack"
              style={{ justifyContent: "space-between", alignItems: "flex-end", gap: "16px" }}
            >
              <div style={{ maxWidth: "760px" }}>
                <div className="eb">{q ? "Recherche" : "Les plus lus"}</div>
                <h2 className="h2" style={{ marginTop: "14px" }} aria-live="polite">
                  {q
                    ? `${results.length} guide${results.length > 1 ? "s" : ""} pour « ${query.trim()} »`
                    : "Les guides que tout le monde lit."}
                </h2>
              </div>
              {q ? (
                <button
                  type="button"
                  className="chip"
                  style={{ height: "44px", fontSize: "13.5px" }}
                  onClick={() => setQuery("")}
                >
                  {"Effacer la recherche"}
                </button>
              ) : topics.length > 1 ? (
                <div
                  className="row"
                  style={{ gap: "8px", flexWrap: "wrap" }}
                  role="group"
                  aria-label="Filtrer par thème"
                >
                  {(["all", ...topics] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={topic === t}
                      className={`chip${topic === t ? " on" : ""}`}
                      style={{ height: "44px", fontSize: "13.5px" }}
                      onClick={() => setTopic(t)}
                    >
                      {t === "all" ? "Tous" : GUIDE_TOPIC_LABELS[t]}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            {q && results.length === 0 ? (
              <p className="lead" style={{ margin: "28px 0 0" }}>
                {"Aucun guide ne correspond. Essayez « budget », « invités » ou « jour J »."}
              </p>
            ) : (
              <div className="g c3" style={{ marginTop: "36px" }}>
                {(q ? results : popular).map((p) => (
                  <GuideCard key={p.id} post={p} />
                ))}
              </div>
            )}
          </div>
        </section>
      ) : null}
    </>
  );
}
