import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { ImageIcon, LayoutList, Palette, Pencil, Sparkles, SwatchBook, Type } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EditorTab } from "./types";

const TABS: Array<{ id: EditorTab; label: string; icon: typeof Palette }> = [
  { id: "theme", label: "Thème", icon: SwatchBook },
  { id: "colors", label: "Couleurs", icon: Palette },
  { id: "photos", label: "Photos", icon: ImageIcon },
  { id: "sections", label: "Sections", icon: LayoutList },
  { id: "texts", label: "Textes", icon: Type },
  { id: "effects", label: "Effets", icon: Sparkles },
];

interface Props {
  tab: EditorTab;
  collapsed: boolean;
  onTabChange: (tab: EditorTab) => void;
  onCollapsedChange: (collapsed: boolean) => void;
  children: ReactNode;
}

/**
 * Dock d'édition V3-17 : une feuille non modale posée en bas de l'écran.
 * L'aperçu reste visible et réagit en direct au-dessus. Repliée, elle ne
 * montre que les onglets ; on la déplie en touchant un onglet ou en tirant la
 * poignée vers le haut, on la replie en la tirant vers le bas.
 */
export function EditorDock({ tab, collapsed, onTabChange, onCollapsedChange, children }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; id: number } | null>(null);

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

  // Nouvel onglet : on repart du haut et on garde l'onglet actif visible.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    const active = tabsRef.current?.querySelector<HTMLElement>(`[data-tab="${tab}"]`);
    active?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  }, [tab]);

  const selectTab = (id: EditorTab) => {
    if (id === tab && !collapsed) {
      onCollapsedChange(true);
      return;
    }
    onTabChange(id);
    onCollapsedChange(false);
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
    if (dy > 24) onCollapsedChange(true);
    else if (dy < -24) onCollapsedChange(false);
    else if (Math.abs(dy) < 8) onCollapsedChange(!collapsed);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
      <div
        ref={rootRef}
        className="pointer-events-auto mx-auto max-w-xl animate-dock-in rounded-t-[30px] bg-white pt-1 pb-[calc(12px+env(safe-area-inset-bottom))] font-site text-v3-ink"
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
            }
          }}
          className="cursor-grab touch-none select-none outline-none active:cursor-grabbing"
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
          ref={tabsRef}
          role="tablist"
          aria-label="Réglages de la page"
          className="flex gap-1.5 overflow-x-auto px-4 pb-0.5 scrollbar-none"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = id === tab && !collapsed;
            const iconOnly = !collapsed && !active;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                data-tab={id}
                aria-selected={active}
                aria-label={label}
                onClick={() => selectTab(id)}
                className={cn(
                  "inline-flex h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-pilule text-[14px] font-bold transition-all duration-300 ease-[cubic-bezier(.16,1,.3,1)] active:scale-[0.96]",
                  active ? "bg-v3-ink px-[15px] text-white" : "bg-v3-bg text-[#4A423E]",
                  iconOnly ? "w-11 px-0" : "px-[15px]",
                )}
              >
                <Icon size={17} strokeWidth={1.9} className="shrink-0" />
                {!iconOnly && <span>{label}</span>}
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
              ref={scrollRef}
              role="tabpanel"
              className="max-h-[min(46dvh,440px)] overflow-y-auto overscroll-contain pt-4 pb-2"
            >
              <div key={tab} className="animate-panel-in">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
