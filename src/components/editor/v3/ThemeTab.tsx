import { loadTemplate } from "@/components/invitation-templates";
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
import { Chip, Note, Rail } from "./ui";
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
        (id) =>
          THEMES[id] && (tierOf.size === 0 || tierOf.has(id)) && (fits(id) || id === couple.theme),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tierOf, familiesOf, eventFamily],
  );
  const isPremiumTheme = (id: ThemeId) => tierOf.get(id) === "premium";

  const filtered =
    family === "all" ? available : available.filter((id) => catalogFamilyOf(id) === family);
  const standard = filtered.filter((id) => !isPremiumTheme(id));
  const premium = filtered.filter((id) => isPremiumTheme(id));
  const families = THEME_FAMILIES.filter((f) =>
    available.some((id) => catalogFamilyOf(id) === f.id),
  );

  const current = THEMES[couple.theme] ? couple.theme : null;

  // À l'ouverture, le thème appliqué est visible dans sa rangée.
  useEffect(() => {
    if (!current) return;
    for (const rail of Object.values(railRefs.current)) {
      const el = rail?.querySelector<HTMLElement>(`[data-theme="${current}"]`);
      if (el && rail) {
        rail.scrollLeft = el.offsetLeft - rail.clientWidth / 2 + el.clientWidth / 2;
        if (rail.closest("[data-panel]")) el.scrollIntoView({ block: "center" });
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
      className="flex gap-3 overflow-x-auto px-4 pt-1.5 pb-1 scrollbar-none in-data-panel:grid in-data-panel:grid-cols-3 in-data-panel:gap-y-4 in-data-panel:overflow-visible"
    >
      {ids.map((id) => {
        const active = id === current;
        const prem = isPremiumTheme(id);
        return (
          <button
            key={id}
            type="button"
            data-theme={id}
            // Le téléchargement part dès le doigt posé.
            onPointerDown={() => void loadTemplate(id).catch(() => undefined)}
            onClick={() => select(id)}
            aria-pressed={active}
            className="w-[84px] shrink-0 text-left transition active:scale-[0.97] in-data-panel:w-full"
          >
            <span
              className="relative block h-[112px] w-[84px] overflow-hidden rounded-[16px] transition-shadow duration-200 in-data-panel:aspect-[3/4] in-data-panel:h-auto in-data-panel:w-full"
              style={{
                boxShadow: active ? "0 0 0 3px #fff, 0 0 0 5px #16110F" : "0 0 0 1px #EEE8E3",
              }}
            >
              <ThemeThumbnail theme={id} className="!aspect-auto h-full" />
              {prem && (
                <span className="absolute top-1.5 right-1.5">
                  <GoldDot size={18} />
                </span>
              )}
              {active && (
                <span className="absolute bottom-2 left-2 grid size-6 place-items-center rounded-pilule bg-v3-ink text-white">
                  <Check size={14} strokeWidth={3} />
                </span>
              )}
            </span>
            <span className="mt-1.5 block truncate text-[12.5px] leading-tight font-bold">
              {THEMES[id].name}
            </span>
          </button>
        );
      })}
    </div>
  );

  // Un seul rang : d'abord les modèles inclus, puis les Premium, à la pastille dorée.
  return (
    <div className="flex flex-col gap-3">
      {undo && undo.theme !== couple.theme && (
        <div className="mx-4 flex min-h-[52px] items-center gap-3 rounded-[18px] bg-v3-bg py-1 pr-1.5 pl-4">
          <p className="min-w-0 flex-1 truncate text-[13.5px] font-bold">{currentName}</p>
          <button
            type="button"
            onClick={revert}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-4 text-[13.5px] font-bold transition active:scale-[0.97]"
          >
            <RotateCcw size={15} strokeWidth={2.2} />
            Revenir
          </button>
        </div>
      )}
      {renderRail("all", [...standard, ...premium])}
      {families.length > 1 && (
        // Dans le panneau, les filtres passent avant une longue grille.
        <Rail className="in-data-panel:-order-1">
          <Chip active={family === "all"} onClick={() => setFamily("all")}>
            Tous · {available.length}
          </Chip>
          {families.map((f) => (
            <Chip key={f.id} active={family === f.id} onClick={() => setFamily(f.id)}>
              {f.label}
            </Chip>
          ))}
        </Rail>
      )}
      {!isPremium && premium.length > 0 && (
        <Note>
          {trying
            ? `${currentName} est un modèle Premium : visible dans l'aperçu, inclus si vous publiez en Premium.`
            : "La pastille dorée signale un modèle Premium. Essayez-les librement dans l'aperçu."}
        </Note>
      )}
    </div>
  );
}
