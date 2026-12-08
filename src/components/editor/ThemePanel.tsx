import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { EditorEvent, EditorTheme } from "@/lib/event.functions";
import { updateEvent } from "@/lib/event.functions";

interface Props {
  event: EditorEvent;
  themes: EditorTheme[];
  onDirty: () => void;
  onSaved: () => void;
}

const MOOD_FILTERS = ["Toutes", "Classique", "Botanique", "Héritage africain", "Moderne", "Festif", "Doux"];

export function ThemePanel({ event, themes, onDirty, onSaved }: Props) {
  const [mood, setMood] = useState("Toutes");
  const [selectedTheme, setSelectedTheme] = useState(event.theme);

  const familyThemes = themes.filter((t) => t.families.includes(event.family));
  const standardThemes = familyThemes.filter((t) => t.tier === "standard");
  const premiumThemes = familyThemes.filter((t) => t.tier === "premium");

  const filterByMood = (list: EditorTheme[]) =>
    mood === "Toutes" ? list : list.filter((t) => t.moods?.includes(mood));

  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "";

  const applyTheme = async (themeId: string) => {
    setSelectedTheme(themeId);
    onDirty();
    await updateEvent({ data: { eventId: event.id, updates: { theme: themeId } } });
    onSaved();
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Mood filters */}
      <div className="flex gap-2 overflow-x-auto scrollbar-none">
        {MOOD_FILTERS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMood(m)}
            className={`whitespace-nowrap rounded-pilule border px-3 py-1.5 text-[12px] font-bold transition ${
              mood === m
                ? "border-encre-900 bg-encre-900 text-white"
                : "border-encre-200 bg-white text-encre-500 hover:border-framboise-500"
            }`}
          >
            {m === "Toutes" ? `Toutes · ${familyThemes.length}` : m}
          </button>
        ))}
      </div>

      {/* Standard themes */}
      <div>
        <p className="mb-2.5 font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
          Inclus en Standard · {filterByMood(standardThemes).length}
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          {filterByMood(standardThemes).map((t) => (
            <ThemeCard
              key={t.id}
              theme={t}
              title={title}
              selected={selectedTheme === t.id}
              onSelect={() => applyTheme(t.id)}
            />
          ))}
        </div>
      </div>

      {/* Premium themes */}
      <div>
        <p className="mb-1 font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
          Premium · {filterByMood(premiumThemes).length}
        </p>
        <p className="mb-2.5 text-[12px] text-encre-500">S'essaient dans l'aperçu</p>
        <div className="grid grid-cols-3 gap-2.5">
          {filterByMood(premiumThemes).map((t) => (
            <ThemeCard
              key={t.id}
              theme={t}
              title={title}
              selected={selectedTheme === t.id}
              onSelect={() => applyTheme(t.id)}
              premium
            />
          ))}
        </div>
      </div>

      {/* Applied theme info */}
      {selectedTheme && (
        <div className="flex items-center justify-between rounded-carte bg-white px-3.5 py-2.5 ring-1 ring-encre-100">
          <span className="text-[13px]">
            <strong>{themes.find((t) => t.id === selectedTheme)?.name}</strong> est appliqué à votre page.
          </span>
          {selectedTheme !== event.theme && (
            <button
              type="button"
              onClick={() => applyTheme(event.theme)}
              className="text-[13px] font-bold text-encre-700"
            >
              Revenir à {themes.find((t) => t.id === event.theme)?.name}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ThemeCard({
  theme,
  title,
  selected,
  onSelect,
  premium,
}: {
  theme: EditorTheme;
  title: string;
  selected: boolean;
  onSelect: () => void;
  premium?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`relative flex flex-col overflow-hidden rounded-carte text-left transition ${
        selected
          ? "ring-2 ring-framboise-500 ring-offset-2 ring-offset-greige"
          : premium
            ? "ring-1 ring-champagne-500/40"
            : "ring-1 ring-encre-200"
      }`}
    >
      <div className="relative flex aspect-[3/4] flex-col items-center justify-center bg-rose-poudre px-2 py-3 text-center">
        {premium && (
          <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-pilule bg-champagne-500 px-1.5 py-0.5 text-[8px] font-bold text-white">
            <Sparkles className="size-2.5" /> Premium
          </span>
        )}
        <p className="font-titre text-[15px] font-semibold leading-tight">{title || "Aperçu"}</p>
      </div>
      <div className="bg-white p-2">
        <p className="text-[11px] font-bold leading-snug">{theme.name}</p>
        {selected && <p className="text-[10px] text-framboise-500">appliqué</p>}
      </div>
    </button>
  );
}
