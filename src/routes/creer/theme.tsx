import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Crown, Sparkles } from "lucide-react";
import { CreerShell, formatXOF } from "@/components/creer/creer-layout";
import type { EventFamily } from "@/server/types";

interface ThemeItem {
  id: string;
  name: string;
  families: string[];
  tier: string;
  moods: string[] | null;
}

const FALLBACK_THEMES: ThemeItem[] = [
  { id: "rose-elegance", name: "Rose Élégance", families: ["mariage"], tier: "standard", moods: ["Classique", "Romantique"] },
  { id: "ivoire-epure", name: "Ivoire Épuré", families: ["mariage", "bapteme"], tier: "standard", moods: ["Classique", "Sobre"] },
  { id: "or-antique", name: "Or Antique", families: ["mariage"], tier: "standard", moods: ["Classique", "Raffiné"] },
  { id: "vert-sauge", name: "Vert Sauge", families: ["mariage", "anniversaire"], tier: "standard", moods: ["Botanique", "Nature"] },
  { id: "wax-dore", name: "Wax Doré", families: ["mariage"], tier: "premium", moods: ["Héritage africain", "Festif"] },
  { id: "kente-royal", name: "Kenté Royal", families: ["mariage"], tier: "premium", moods: ["Héritage africain", "Royal"] },
  { id: "bleu-nuit", name: "Bleu Nuit", families: ["mariage", "entreprise"], tier: "premium", moods: ["Moderne", "Élégant"] },
  { id: "monochrome", name: "Monochrome", families: ["entreprise", "inauguration"], tier: "standard", moods: ["Moderne", "Sobre"] },
  { id: "confetti", name: "Confetti", families: ["anniversaire"], tier: "standard", moods: ["Festif", "Joyeux"] },
  { id: "aquarelle", name: "Aquarelle", families: ["bapteme", "anniversaire"], tier: "standard", moods: ["Doux", "Illustré"] },
  { id: "jardin-sauvage", name: "Jardin Sauvage", families: ["mariage"], tier: "premium", moods: ["Botanique", "Champêtre"] },
  { id: "sahel-dore", name: "Sahel Doré", families: ["mariage", "hommage"], tier: "premium", moods: ["Héritage africain", "Sobre"] },
];

const fetchThemesForFamily = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { db } = await import("@/db/index.server");
    const schema = await import("../../../drizzle/schema");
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

const MOOD_FILTERS = ["Tous", "Classique", "Botanique", "Héritage africain", "Moderne", "Festif", "Doux"];

export const Route = createFileRoute("/creer/theme")({
  head: () => ({ meta: [{ title: "Choisissez un thème — MonInvit" }] }),
  validateSearch: (search: Record<string, unknown>) => ({
    family: (search.family as EventFamily) ?? "mariage",
    name1: (search.name1 as string) ?? "",
    name2: (search.name2 as string) ?? "",
    date: (search.date as string) ?? "",
    city: (search.city as string) ?? "",
    familyName: (search.familyName as string) ?? undefined,
    brandColor: (search.brandColor as string) ?? undefined,
    venue: (search.venue as string) ?? undefined,
    time: (search.time as string) ?? undefined,
    rsvpDate: (search.rsvpDate as string) ?? undefined,
  }),
  loader: () => fetchThemesForFamily(),
  component: CreerTheme,
});

function CreerTheme() {
  const allThemes = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { family, name1, name2, date, city } = search;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mood, setMood] = useState("Tous");

  const familyThemes = allThemes.filter((t) => t.families.includes(family));
  const filtered = mood === "Tous" ? familyThemes : familyThemes.filter((t) => t.moods?.some((m) => m === mood));
  const selectedTheme = allThemes.find((t) => t.id === selectedId);
  const isPremium = selectedTheme?.tier === "premium";

  const title = name1 && name2 ? `${name1} & ${name2}` : name1 || "Votre événement";

  const isGridA = family === "mariage" || family === "entreprise";
  const premPrice = isGridA ? 14900 : 6900;

  const eventDate = date
    ? new Date(date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "";

  const next = () => {
    if (!selectedId) return;
    navigate({
      to: "/creer/pret",
      search: { ...search, themeId: selectedId },
    });
  };

  return (
    <CreerShell
      step="/creer/theme"
      back={`/creer/date?family=${family}&name1=${encodeURIComponent(name1)}&name2=${encodeURIComponent(name2 ?? "")}`}
      footer={
        <div className="flex flex-col gap-2.5">
          {selectedTheme && (
            <div className="flex items-center justify-between text-[13px]">
              <span className="flex items-center gap-1.5">
                {isPremium && (
                  <span className="inline-flex items-center gap-1 rounded-pilule bg-champagne-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    <Sparkles className="size-3" /> Premium
                  </span>
                )}
                <span className="font-bold text-encre-900">{selectedTheme.name}</span>
              </span>
              <span className="text-encre-500">
                {isPremium ? `inclus dans ${formatXOF(premPrice)}` : "inclus"}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={next}
            disabled={!selectedId}
            className="flex h-[52px] items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-40"
          >
            {selectedId ? `Continuer avec ${selectedTheme?.name ?? "ce thème"}` : "Choisissez un thème"}
          </button>
        </div>
      }
    >
      <div className="mt-4 flex flex-col gap-2">
        <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
          {family === "mariage" ? `Mariage · ${title}` : title}
        </p>
        <h1 className="font-titre text-[28px] font-semibold leading-[1.2]">Choisissez un thème</h1>
        <p className="text-[14px] leading-relaxed text-encre-500">
          Aperçus réels, avec vos prénoms. Les thèmes Premium s'essaient librement.
        </p>
      </div>

      {/* Mood filters */}
      <div className="mt-5 flex gap-2 overflow-x-auto scrollbar-none">
        {MOOD_FILTERS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMood(m)}
            className={`whitespace-nowrap rounded-pilule border px-3.5 py-1.5 text-[12px] font-bold transition ${
              mood === m
                ? "border-encre-900 bg-encre-900 text-white"
                : "border-encre-200 bg-white text-encre-500 hover:border-framboise-500 hover:text-framboise-600"
            }`}
          >
            {m === "Tous" ? `Tous · ${familyThemes.length}` : m}
          </button>
        ))}
      </div>

      {/* Theme grid */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        {filtered.map((theme) => {
          const isSelected = selectedId === theme.id;
          const themeIsPremium = theme.tier === "premium";
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => setSelectedId(theme.id)}
              className={`relative flex flex-col overflow-hidden rounded-carte text-left transition ${
                isSelected
                  ? "ring-2 ring-framboise-500 ring-offset-2 ring-offset-greige"
                  : themeIsPremium
                    ? "ring-1 ring-champagne-500/40"
                    : "ring-1 ring-encre-200"
              }`}
            >
              {/* Theme preview placeholder */}
              <div className="relative flex aspect-[3/4] flex-col items-center justify-center bg-rose-poudre px-3 py-4 text-center">
                {themeIsPremium && (
                  <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-pilule bg-champagne-500 px-2 py-0.5 text-[9px] font-bold text-white">
                    <Sparkles className="size-3" /> Premium
                  </span>
                )}
                <p className="font-marque text-[8px] font-bold uppercase tracking-[0.08em] text-encre-500">
                  {family === "mariage" ? "Le mariage de" : ""}
                </p>
                <p className="mt-1 font-titre text-[20px] font-semibold leading-[1.15] text-encre-900">
                  {title}
                </p>
                {eventDate && (
                  <p className="mt-1 text-[11px] text-encre-500">{eventDate}</p>
                )}
                {city && <p className="text-[11px] text-encre-500">{city}</p>}
              </div>
              <div className="bg-white p-2.5">
                <p className={`text-[13px] font-bold leading-snug ${isSelected ? "text-framboise-600" : "text-encre-900"}`}>
                  {theme.name}
                  {isSelected && " · sélectionné"}
                </p>
                <p className="mt-0.5 text-[11px] text-encre-500">
                  {(theme.moods ?? []).join(" · ")}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="py-10 text-center text-[14px] text-encre-500">
          Aucun thème pour ce filtre. Essayez "Tous".
        </p>
      )}
    </CreerShell>
  );
}
