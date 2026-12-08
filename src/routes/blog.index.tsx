import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteFooter, SiteHeader, MobileStickyCta } from "@/components/site/SiteChrome";
import { BlogCard, AuthorMeta, CategoryBadge, FeaturedBadge, PostVisual } from "@/components/blog/BlogCard";
import { CATEGORIES, fetchPosts, type BlogCategory } from "@/lib/blog";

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
        content:
          "Guides pratiques et inspirations pour organiser votre événement.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://moninvit.com/blog" },
      { property: "og:site_name", content: "MonInvit" },
      { property: "og:locale", content: "fr_FR" },
    ],
    links: [{ rel: "canonical", href: "https://moninvit.com/blog" }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const [active, setActive] = useState<BlogCategory | "all">("all");
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: fetchPosts,
  });

  const categoriesCount = useMemo(
    () => new Set(posts.map((p) => p.category)).size,
    [posts],
  );

  const filtered = useMemo(
    () =>
      posts
        .filter((p) => p.category !== "histoires")
        .filter((p) => (active === "all" ? true : p.category === active)),
    [posts, active],
  );

  const featured =
    active === "all" ? posts.find((p) => p.is_featured) ?? posts[0] : undefined;
  const rest = filtered.filter((p) => p.id !== featured?.id);
  const first = rest.slice(0, 6);
  const later = rest.slice(6);

  return (
    <div className="min-h-dvh overflow-x-clip bg-greige text-encre-900">
      <SiteHeader />
      <main id="main">
        {/* Hero */}
        <section className="border-b border-encre-100 bg-gradient-to-b from-rose-poudre to-greige">
          <div className="mx-auto max-w-4xl px-4 pb-10 pt-10 text-center sm:pb-14 sm:pt-14 lg:px-5">
            <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-framboise-700">
              Le journal
            </p>
            <h1 className="mt-3 font-site text-[36px] font-extrabold uppercase leading-[1.06] tracking-tight sm:text-[48px]">
              Inspirations et conseils pour vos événements.
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-[15.5px] leading-relaxed text-encre-500">
              Des guides pratiques et des idées pour organiser sereinement votre mariage, anniversaire ou événement. Chaque semaine, une nouvelle lecture.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <Pill>{posts.length} articles</Pill>
              <Pill>{categoriesCount} catégories</Pill>
              <Pill>Mis à jour chaque semaine</Pill>
            </div>
          </div>
        </section>

        {/* Sticky filters */}
        <div className="sticky top-0 z-30 border-b border-encre-100 bg-greige/95 py-3 backdrop-blur">
          <div className="mx-auto max-w-6xl px-4 lg:px-5">
            <div className="flex gap-2 overflow-x-auto scrollbar-none">
              {CATEGORIES.map((c) => {
                const isActive = active === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setActive(c.key)}
                    aria-pressed={isActive}
                    className={
                      "whitespace-nowrap rounded-pilule border px-4 py-1.5 text-[12px] font-bold transition " +
                      (isActive
                        ? "border-encre-900 bg-encre-900 text-white"
                        : "border-encre-100 bg-white text-encre-500 hover:border-framboise-500 hover:text-framboise-600")
                    }
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 lg:px-5">
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-carte bg-encre-100"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-16 text-center text-[14px] text-encre-500">
              Aucun article dans cette catégorie pour le moment.
            </p>
          ) : (
            <div key={active} className="animate-in fade-in duration-300">
              {/* Featured */}
              {featured ? (
                <Link
                  to="/blog/$slug"
                  params={{ slug: featured.slug }}
                  className="group grid items-center gap-8 md:grid-cols-2"
                >
                  <PostVisual
                    post={featured}
                    ratio="4 / 3"
                    className="rounded-feuille"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <CategoryBadge category={featured.category} />
                      <FeaturedBadge />
                    </div>
                    <h2 className="mt-4 font-titre text-[28px] leading-tight text-encre-900 transition group-hover:text-framboise-600 sm:text-[32px]">
                      {featured.title}
                    </h2>
                    <p className="mt-3 text-[15px] leading-relaxed text-encre-500">
                      {featured.excerpt}
                    </p>
                    <div className="mt-5">
                      <AuthorMeta post={featured} size="md" />
                    </div>
                    <span className="mt-6 inline-flex items-center rounded-bouton bg-framboise-500 px-6 py-3 text-[14px] font-extrabold text-white transition group-hover:bg-framboise-600">
                      Lire l'article
                    </span>
                  </div>
                </Link>
              ) : null}

              {/* First grid */}
              {first.length > 0 ? (
                <div
                  className={
                    "grid gap-6 md:grid-cols-2 lg:grid-cols-3 " +
                    (featured ? "mt-12" : "")
                  }
                >
                  {first.map((p) => (
                    <BlogCard key={p.id} post={p} />
                  ))}
                </div>
              ) : null}

              {/* CTA */}
              <div className="my-10 overflow-hidden rounded-[28px] bg-framboise-500 px-6 py-10 text-center sm:px-12">
                <h3 className="font-site text-[24px] font-extrabold leading-[1.2] text-white sm:text-[28px]">
                  Votre invitation est déjà en train de s'écrire.
                </h3>
                <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-white/70">
                  Rejoignez les organisateurs qui ont choisi MonInvit pour partager leur événement avec leurs proches.
                </p>
                <Link
                  to="/signup"
                  className="mt-6 inline-flex rounded-pilule bg-white px-7 py-3 text-[14px] font-extrabold text-framboise-500 transition hover:bg-white/90"
                >
                  Créer mon invitation
                </Link>
              </div>

              {/* Others */}
              {later.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {later.map((p) => (
                    <BlogCard key={p.id} post={p} />
                  ))}
                </div>
              ) : null}
            </div>
          )}

          {/* Newsletter */}
          <div className="mt-16 overflow-hidden rounded-[28px] bg-nuit px-6 py-10 text-center text-white sm:px-10">
            <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-champagne-500">
              Newsletter
            </p>
            <h3 className="mt-3 font-site text-[24px] font-extrabold leading-[1.15] tracking-tight sm:text-[30px]">
              Un e-mail par mois. Des idées pour votre événement.
            </h3>
            <form
              className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="email"
                required
                placeholder="votre@email.com"
                className="flex-1 rounded-pilule border border-white/20 bg-white/10 px-5 py-3 text-[14px] text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-framboise-500"
              />
              <button
                type="submit"
                className="rounded-pilule bg-framboise-500 px-6 py-3 text-[14px] font-extrabold text-white hover:bg-framboise-600"
              >
                S'inscrire
              </button>
            </form>
            <p className="mt-4 text-[11px] text-white/40">
              Pas de spam. Désabonnement en un clic.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
      <MobileStickyCta />
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-pilule bg-white px-3 py-1 text-[11px] font-bold text-framboise-600">
      {children}
    </span>
  );
}
