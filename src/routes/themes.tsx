import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Crown } from "lucide-react";
import {
  SiteHeader,
  SiteFooter,
  MobileStickyCta,
} from "@/components/site/SiteChrome";

interface ThemeItem {
  id: string;
  name: string;
  families: string[];
  tier: string;
  moods: string[] | null;
  status: string;
  position: number | null;
}

const FALLBACK_THEMES: ThemeItem[] = [
  { id: "rose-elegance", name: "Rose Élégance", families: ["mariage"], tier: "standard", moods: ["romantique"], status: "published", position: 0 },
  { id: "ivoire-epure", name: "Ivoire Épuré", families: ["mariage", "bapteme"], tier: "standard", moods: ["sobre"], status: "published", position: 1 },
  { id: "or-antique", name: "Or Antique", families: ["mariage"], tier: "standard", moods: ["classique"], status: "published", position: 2 },
  { id: "wax-dore", name: "Wax Doré", families: ["mariage"], tier: "standard", moods: ["africain"], status: "published", position: 3 },
  { id: "kente-royal", name: "Kenté Royal", families: ["mariage"], tier: "premium", moods: ["africain"], status: "published", position: 4 },
  { id: "vert-sauge", name: "Vert Sauge", families: ["mariage", "anniversaire"], tier: "standard", moods: ["nature"], status: "published", position: 5 },
  { id: "terracotta-boheme", name: "Terracotta Bohème", families: ["mariage"], tier: "standard", moods: ["bohème"], status: "published", position: 6 },
  { id: "bleu-nuit", name: "Bleu Nuit", families: ["mariage", "entreprise"], tier: "premium", moods: ["moderne"], status: "published", position: 7 },
  { id: "monochrome", name: "Monochrome", families: ["entreprise", "inauguration"], tier: "standard", moods: ["sobre"], status: "published", position: 8 },
  { id: "confetti", name: "Confetti", families: ["anniversaire"], tier: "standard", moods: ["festif"], status: "published", position: 9 },
  { id: "sahel-dore", name: "Sahel Doré", families: ["mariage", "hommage"], tier: "premium", moods: ["africain"], status: "published", position: 10 },
  { id: "aquarelle", name: "Aquarelle", families: ["bapteme", "anniversaire"], tier: "standard", moods: ["doux"], status: "published", position: 11 },
];

const fetchThemes = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { db } = await import("@/db/index.server");
    const schema = await import("../../drizzle/schema");
    const { eq, asc } = await import("drizzle-orm");
    const rows = await db
      .select()
      .from(schema.themes)
      .where(eq(schema.themes.status, "published"))
      .orderBy(asc(schema.themes.position));
    return rows.length > 0 ? (rows as ThemeItem[]) : FALLBACK_THEMES;
  } catch {
    return FALLBACK_THEMES;
  }
});

const FAMILY_FILTERS = [
  { key: "all", label: "Tous" },
  { key: "mariage", label: "Mariage" },
  { key: "entreprise", label: "Entreprise" },
  { key: "anniversaire", label: "Anniversaire" },
  { key: "bapteme", label: "Baptême" },
  { key: "inauguration", label: "Inauguration" },
  { key: "hommage", label: "Hommage" },
] as const;

export const Route = createFileRoute("/themes")({
  head: () => ({
    meta: [
      { title: "Galerie de thèmes — MonInvit" },
      {
        name: "description",
        content:
          "Parcourez notre collection de thèmes d'invitation : mariage, anniversaire, entreprise, baptême. Standard et Premium, pour chaque occasion.",
      },
      { property: "og:title", content: "Galerie de thèmes — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://moninvit.com/themes" }],
  }),
  loader: () => fetchThemes(),
  component: ThemesPage,
});

function ThemesPage() {
  const themes = Route.useLoaderData();
  const [family, setFamily] = useState<string>("all");
  const [tier, setTier] = useState<string>("all");

  const filtered = themes.filter((t) => {
    if (family !== "all" && !t.families.includes(family)) return false;
    if (tier !== "all" && t.tier !== tier) return false;
    return true;
  });

  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-encre-900">
      <SiteHeader />
      <main id="main">
        {/* Hero */}
        <section className="border-b border-encre-100 bg-gradient-to-b from-rose-poudre to-white">
          <div className="mx-auto max-w-4xl px-4 pb-10 pt-10 text-center sm:pb-14 sm:pt-14 lg:px-5">
            <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-framboise-700">
              Galerie de thèmes
            </p>
            <h1 className="mt-3 font-site text-[36px] font-extrabold uppercase leading-[1.06] tracking-tight sm:text-[48px]">
              Trouvez le thème qui vous ressemble.
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-[15.5px] leading-relaxed text-encre-500">
              Chaque thème s'adapte à votre événement. Filtrez par famille et par formule pour trouver votre style.
            </p>
          </div>
        </section>

        {/* Filters */}
        <div className="sticky top-0 z-30 border-b border-encre-100 bg-white/95 py-3 backdrop-blur">
          <div className="mx-auto max-w-6xl px-4 lg:px-5">
            <div className="flex items-center gap-4">
              <div className="flex gap-2 overflow-x-auto scrollbar-none">
                {FAMILY_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFamily(f.key)}
                    className={
                      "whitespace-nowrap rounded-pilule border px-3.5 py-1.5 text-[12px] font-bold transition " +
                      (family === f.key
                        ? "border-encre-900 bg-encre-900 text-white"
                        : "border-encre-100 bg-white text-encre-500 hover:border-framboise-500 hover:text-framboise-600")
                    }
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="ml-auto flex gap-2">
                {[
                  { key: "all", label: "Tous" },
                  { key: "standard", label: "Standard" },
                  { key: "premium", label: "Premium" },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTier(t.key)}
                    className={
                      "whitespace-nowrap rounded-pilule border px-3.5 py-1.5 text-[12px] font-bold transition " +
                      (tier === t.key
                        ? "border-encre-900 bg-encre-900 text-white"
                        : "border-encre-100 bg-white text-encre-500 hover:border-framboise-500 hover:text-framboise-600")
                    }
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Grid */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-6xl">
            {filtered.length === 0 ? (
              <p className="py-16 text-center text-[15px] text-encre-500">
                Aucun thème ne correspond à ces filtres.
              </p>
            ) : (
              <>
                <p className="mb-6 text-[14px] text-encre-500">
                  {filtered.length} thème{filtered.length > 1 ? "s" : ""}
                </p>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {filtered.map((theme) => (
                    <ThemeCard key={theme.id} theme={theme} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 pb-10 lg:px-5">
          <div
            className="mx-auto max-w-3xl overflow-hidden rounded-[32px] px-6 py-14 text-center text-white"
            style={{ background: "radial-gradient(60% 60% at 50% 100%, rgba(232,32,80,.4), transparent 70%), #161012" }}
          >
            <h2 className="mx-auto max-w-md font-site text-[28px] font-extrabold leading-[1.1] tracking-tight sm:text-[36px]">
              Vous avez trouvé votre style ?
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] text-white/60">
              Créez votre page en 10 minutes. Gratuit jusqu'à la publication.
            </p>
            <Link
              to="/signup"
              className="mt-6 inline-flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 px-7 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600"
            >
              Créer mon invitation
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
      <MobileStickyCta />
    </div>
  );
}

function ThemeCard({ theme }: { theme: ThemeItem }) {
  const isPremium = theme.tier === "premium";
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-carte border border-encre-100 bg-white transition hover:shadow-md">
      <div className="relative flex aspect-[3/4] items-center justify-center bg-rose-poudre">
        <span className="text-[14px] font-bold text-encre-300">{theme.id}</span>
        {isPremium && (
          <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-pilule bg-champagne-500 px-2 py-0.5 text-[10px] font-bold text-white">
            <Crown className="size-3" /> Premium
          </span>
        )}
      </div>
      <div className="p-3">
        <h3 className="text-[14px] font-bold leading-snug">{theme.name}</h3>
        <div className="mt-1 flex flex-wrap gap-1">
          {theme.families.slice(0, 3).map((f) => (
            <span key={f} className="rounded-pilule bg-encre-100 px-2 py-0.5 text-[10px] text-encre-500">
              {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
