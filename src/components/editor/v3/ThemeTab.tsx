import { useEffect, useMemo, useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import type { Couple, ThemeId } from "@/lib/wedding-store";
import {
  THEMES,
  THEME_FAMILIES,
  THEME_ORDER,
  catalogFamilyOf,
  themeFitsFamily,
  type ThemeFamilyId,
} from "@/lib/wedding-theme";
import type { EditorTheme } from "@/lib/event.functions";
import { ThemeThumbnail } from "../ThemeThumbnail";
import { GoldDot } from "@/components/organisation/ui";
import { themeFamiliesFor } from "@/lib/event-family";
import { cn } from "@/lib/utils";
import { Chip, GroupLabel, Rail } from "./ui";
import type { EditorApi } from "./types";

/** Ce qu'un changement de thème efface : on le garde pour pouvoir revenir. */
export type ThemeSnapshot = Pick<
  Couple,
  "theme" | "accentColor" | "backgroundBase" | "secondaryColor" | "ornamentColor" | "textColor"
>;

function snapshotTheme(c: Couple): ThemeSnapshot {
  return {
    theme: c.theme,
    accentColor: c.accentColor ?? "",
    backgroundBase: c.backgroundBase ?? "",
    secondaryColor: c.secondaryColor ?? "",
    ornamentColor: c.ornamentColor ?? "",
    textColor: c.textColor ?? "",
  };
}

interface Props {
  api: EditorApi;
  /** Thèmes publiés en base, avec leur niveau d'offre. */
  dbThemes: EditorTheme[] | null;
  undo: ThemeSnapshot | null;
  onUndoChange: (s: ThemeSnapshot | null) => void;
  /** Famille de l'événement : un mariage ne voit pas les thèmes d'entreprise. */
  eventFamily?: string;
}

export function ThemeTab({ api, dbThemes, undo, onUndoChange, eventFamily }: Props) {
  const { couple, persist, isPremium } = api;
  const [family, setFamily] = useState<ThemeFamilyId | "all">("all");
  const railRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const tierOf = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of dbThemes ?? []) map.set(t.id, t.tier);
    return map;
  }, [dbThemes]);
  const familiesOf = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const t of dbThemes ?? []) map.set(t.id, t.families ?? []);
    return map;
  }, [dbThemes]);
  // La base fait foi ; à défaut, la fiche du thème.
  const fits = (id: ThemeId) => {
    const fams = familiesOf.get(id);
    if (fams && fams.length && eventFamily)
      return themeFamiliesFor(eventFamily).some((f) => fams.includes(f));
    return themeFitsFamily(id, eventFamily);
  };

  // Les thèmes que l'administration a publiés ; tous si la liste manque.
  const available = useMemo(
    () =>
      THEME_ORDER.filter(
        (id) => THEMES[id] && (tierOf.size === 0 || tierOf.has(id)) && (fits(id) || id === couple.theme),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tierOf, familiesOf, eventFamily],
  );
  const isPremiumTheme = (id: ThemeId) => tierOf.get(id) === "premium";

  const filtered =
    family === "all" ? available : available.filter((id) => catalogFamilyOf(id) === family);
  const standard = filtered.filter((id) => !isPremiumTheme(id));
  const premium = filtered.filter((id) => isPremiumTheme(id));
  const families = THEME_FAMILIES.filter((f) => available.some((id) => catalogFamilyOf(id) === f.id));

  const current = THEMES[couple.theme] ? couple.theme : null;

  // À l'ouverture, le thème appliqué est visible dans sa rangée.
  useEffect(() => {
    if (!current) return;
    for (const rail of Object.values(railRefs.current)) {
      const el = rail?.querySelector<HTMLElement>(`[data-theme="${current}"]`);
      if (el && rail) {
        rail.scrollLeft = el.offsetLeft - rail.clientWidth / 2 + el.clientWidth / 2;
      }
    }
    // Seulement au montage : ensuite, c'est l'utilisateur qui fait défiler.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = (id: ThemeId) => {
    if (id === couple.theme) return;
    // On garde le tout premier état pour « Revenir », même après plusieurs essais.
    if (!undo) onUndoChange(snapshotTheme(couple));
    // Le thème est une mise en page : la palette reste, seules les retouches
    // de couleur sont effacées pour qu'elle s'applique proprement.
    persist({
      theme: id,
      accentColor: "",
      backgroundBase: "",
      secondaryColor: "",
      ornamentColor: "",
      textColor: "",
    });
  };

  const revert = () => {
    if (!undo) return;
    persist(undo);
    onUndoChange(null);
  };

  const currentName = current ? THEMES[current].name : "Thème personnalisé";
  const trying = current != null && isPremiumTheme(current) && !isPremium;

  const renderRail = (key: string, ids: ThemeId[]) => (
    <div
      ref={(el) => {
        railRefs.current[key] = el;
      }}
      className="flex gap-3 overflow-x-auto px-4 pt-1.5 pb-2 scrollbar-none"
    >
      {ids.map((id) => {
        const active = id === current;
        const prem = isPremiumTheme(id);
        return (
          <button
            key={id}
            type="button"
            data-theme={id}
            onClick={() => select(id)}
            aria-pressed={active}
            className="w-[104px] shrink-0 text-left transition active:scale-[0.97]"
          >
            <span
              className="relative block h-[150px] w-[104px] overflow-hidden rounded-[18px] transition-shadow duration-200"
              style={{
                boxShadow: active ? "0 0 0 3px #fff, 0 0 0 5px #16110F" : "0 0 0 1px #EEE8E3",
              }}
            >
              <ThemeThumbnail theme={id} className="!aspect-auto h-full" />
              {prem && (
                <span className="absolute top-2 right-2">
                  <GoldDot size={22} />
                </span>
              )}
              {active && (
                <span className="absolute bottom-2 left-2 grid size-6 place-items-center rounded-pilule bg-v3-ink text-white">
                  <Check size={14} strokeWidth={3} />
                </span>
              )}
            </span>
            <span className="mt-2 block truncate text-[13px] leading-tight font-bold">
              {THEMES[id].name}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-4">
      <Rail>
        <Chip active={family === "all"} onClick={() => setFamily("all")}>
          Toutes · {available.length}
        </Chip>
        {families.map((f) => (
          <Chip key={f.id} active={family === f.id} onClick={() => setFamily(f.id)}>
            {f.label}
          </Chip>
        ))}
      </Rail>

      {standard.length > 0 && (
        <section>
          <GroupLabel>Standard · {standard.length}</GroupLabel>
          {renderRail("standard", standard)}
        </section>
      )}

      {premium.length > 0 && (
        <section>
          <GroupLabel>
            Premium · {premium.length}
            {!isPremium && " · À essayer"}
          </GroupLabel>
          {renderRail("premium", premium)}
        </section>
      )}

      {/* Toujours visible : le thème appliqué et le retour en arrière. */}
      <div className="sticky bottom-0 z-10 -mb-2 bg-white px-4 pt-1 pb-2">
        <div
          className={cn(
            "flex min-h-[56px] items-center gap-3 rounded-[18px] px-4 py-2",
            trying ? "bg-v3-ink text-white" : "bg-v3-bg",
          )}
        >
          <p className="min-w-0 flex-1 text-[14px] leading-snug font-bold">
            {currentName}
            <span className={cn("font-semibold", trying ? "text-v3-gold" : "text-v3-muted")}>
              {trying ? " · Premium à l'essai" : " appliqué"}
            </span>
          </p>
          {undo && undo.theme !== couple.theme && (
            <button
              type="button"
              onClick={revert}
              className={cn(
                "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pilule px-4 text-[14px] font-bold transition active:scale-[0.97]",
                trying ? "bg-white/12 text-white" : "border-[1.5px] border-v3-border-soft bg-white",
              )}
            >
              <RotateCcw size={15} strokeWidth={2.2} />
              Revenir
            </button>
          )}
        </div>
      </div>
      {trying && (
        <p className="px-4 text-[12.5px] font-semibold text-v3-muted">
          Vous pouvez tout essayer librement : le thème reste visible dans l'aperçu et sera inclus
          si vous publiez en Premium.
        </p>
      )}
    </div>
  );
}
