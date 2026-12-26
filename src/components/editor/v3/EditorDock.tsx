import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ClipboardList, ImageIcon, LayoutList, Palette, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EditorTab } from "./types";

export const EDITOR_TABS: Array<{ id: EditorTab; label: string; icon: typeof Palette }> = [
  { id: "infos", label: "Infos", icon: ClipboardList },
  { id: "photos", label: "Photos", icon: ImageIcon },
  { id: "style", label: "Style", icon: Palette },
  { id: "sections", label: "Sections", icon: LayoutList },
];

interface Props {
  tab: EditorTab;
  collapsed: boolean;
  onTabChange: (tab: EditorTab) => void;
  onCollapsedChange: (collapsed: boolean) => void;
  /** Reste en place au-dessus de la partie qui défile. */
  header?: ReactNode;
  /** Change quand le contenu change : on repart du haut. */
  contentKey: string;
  children: ReactNode;
}

/**
 * Dock d'édition : une feuille non modale posée en bas de l'écran. L'aperçu
 * reste visible et réagit en direct au-dessus. Trois hauteurs : repliée (les
 * onglets seuls), ouverte (autour d'un tiers de l'écran) et haute, en tirant
 * la poignée vers le haut une seconde fois, pour parcourir une longue liste.
 */
export function EditorDock({
  tab,
  collapsed,
  onTabChange,
  onCollapsedChange,
  header,
  contentKey,
  children,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; id: number } | null>(null);
  const [tall, setTall] = useState(false);

  // La page réserve sous l'aperçu la hauteur réelle du dock.
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty("--editor-dock-h", `${el.offsetHeight}px`);
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--editor-dock-h");
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [contentKey]);

  // Replié : la prochaine ouverture reprend la hauteur normale.
  useEffect(() => {
    if (collapsed) setTall(false);
  }, [collapsed]);

  const selectTab = (id: EditorTab) => {
    if (id === tab && !collapsed) {
      onCollapsedChange(true);
      return;
    }
    onTabChange(id);
    onCollapsedChange(false);
  };

  const grow = () => {
    if (collapsed) onCollapsedChange(false);
    else setTall(true);
  };
  const shrink = () => {
    if (tall) setTall(false);
    else onCollapsedChange(true);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { y: e.clientY, id: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    const dy = e.clientY - start.y;
    if (dy > 24) shrink();
    else if (dy < -24) grow();
    else if (Math.abs(dy) < 8) onCollapsedChange(!collapsed);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
      <div
        ref={rootRef}
        className="pointer-events-auto mx-auto max-w-xl animate-dock-in rounded-t-[26px] bg-white pb-[calc(10px+env(safe-area-inset-bottom))] font-site text-v3-ink"
        style={{ boxShadow: "0 -18px 40px rgba(22,17,15,.12)" }}
      >
        <div
          role="button"
          tabIndex={0}
          aria-label={collapsed ? "Afficher les réglages" : "Réduire les réglages"}
          aria-expanded={!collapsed}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onCollapsedChange(!collapsed);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              grow();
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              shrink();
            }
          }}
          // La poignée est fine, sa zone tactile déborde sur l'aperçu : 44 px.
          className="relative cursor-grab touch-none select-none outline-none before:absolute before:inset-x-0 before:-top-5 before:h-5 active:cursor-grabbing"
        >
          <div className="flex h-6 items-center justify-center">
            <span className="h-[5px] w-10 rounded-[5px] bg-[#E0D8D2]" />
          </div>
          <div
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)]",
              collapsed ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
            )}
          >
            <p className="flex min-h-0 items-center gap-1.5 overflow-hidden px-4 text-[13px] font-semibold text-v3-muted">
              <Pencil size={14} strokeWidth={2} className="shrink-0" />
              <span className="pb-2.5">Touchez un élément de la page pour le modifier</span>
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Réglages de la page"
          className="grid grid-cols-4 gap-1.5 px-3"
        >
          {EDITOR_TABS.map(({ id, label, icon: Icon }) => {
            const active = id === tab && !collapsed;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                data-tab={id}
                aria-selected={active}
                onClick={() => selectTab(id)}
                className={cn(
                  "inline-flex h-11 min-w-0 items-center justify-center gap-1 rounded-pilule text-[13px] font-bold transition active:scale-[0.96]",
                  active ? "bg-v3-ink text-white" : "bg-v3-bg text-[#4A423E]",
                )}
              >
                <Icon size={15} strokeWidth={2.1} className="shrink-0 max-[359px]:hidden" />
                {label}
              </button>
            );
          })}
        </div>

        <div
          className={cn(
            "grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(.16,1,.3,1)]",
            collapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]",
          )}
          aria-hidden={collapsed}
          inert={collapsed}
        >
          <div className="min-h-0 overflow-hidden">
            <div
              role="tabpanel"
              className="flex flex-col transition-[max-height] duration-300 ease-[cubic-bezier(.16,1,.3,1)]"
              style={{ maxHeight: tall ? "min(62dvh, 560px)" : "clamp(180px, 25dvh, 250px)" }}
            >
              {header && <div className="shrink-0 px-4 pt-3">{header}</div>}
              <div
                ref={scrollRef}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-3 pb-2"
              >
                <div key={contentKey} className="animate-panel-in">
                  {children}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
