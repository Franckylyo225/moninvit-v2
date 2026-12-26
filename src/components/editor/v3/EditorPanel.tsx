import { useEffect, useRef, type ReactNode } from "react";
import { MousePointerClick } from "lucide-react";
import { cn } from "@/lib/utils";
import { EDITOR_TABS } from "./EditorDock";
import type { EditorTab } from "./types";

interface Props {
  tab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
  header?: ReactNode;
  contentKey: string;
  /** Un réglage est ouvert par-dessus la liste. */
  covered: boolean;
  /** L'endroit où s'affichent les fenêtres de réglage (voir `sheet-host`). */
  onHost: (el: HTMLElement | null) => void;
  children: ReactNode;
}

/**
 * Les réglages sur ordinateur : les mêmes onglets et le même contenu que le
 * dock du mobile, dans un panneau fixe à gauche. Il ne recouvre jamais
 * l'aperçu, et un réglage s'ouvre à sa place, pas par-dessus la page.
 */
export function EditorPanel({
  tab,
  onTabChange,
  header,
  contentKey,
  covered,
  onHost,
  children,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    // Au premier affichage, le modèle choisi se place lui-même sous les yeux.
    if (first.current) first.current = false;
    else scrollRef.current?.scrollTo({ top: 0 });
  }, [contentKey]);

  // La liste devient inactive sous un réglage : le navigateur y perd le focus.
  // On le rend à la ligne d'où l'on venait, sauf s'il est déjà ailleurs.
  const lastFocused = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (covered) return;
    const from = lastFocused.current;
    const now = document.activeElement;
    if (from?.isConnected && (!now || now === document.body)) from.focus({ preventScroll: true });
  }, [covered]);

  return (
    <aside
      aria-label="Réglages de la page"
      data-panel=""
      className="fixed top-16 bottom-0 left-0 z-30 flex w-[var(--editor-panel-w)] flex-col border-r border-v3-border bg-white font-site text-v3-ink"
    >
      <div
        role="tablist"
        aria-label="Réglages de la page"
        className="grid shrink-0 grid-cols-4 gap-1 border-b border-v3-border px-3 py-2"
      >
        {EDITOR_TABS.map(({ id, label, icon: Icon }) => {
          const active = id === tab;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              data-tab={id}
              aria-selected={active}
              onClick={() => onTabChange(id)}
              className={cn(
                "flex h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-bouton text-[12.5px] font-bold transition",
                active ? "bg-v3-ink text-white" : "text-[#4A423E] hover:bg-v3-bg",
              )}
            >
              <Icon size={18} strokeWidth={2} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      <div className="relative min-h-0 flex-1">
        <div
          className="absolute inset-0 flex flex-col"
          inert={covered}
          onFocusCapture={(e) => {
            lastFocused.current = e.target;
          }}
        >
          {header && <div className="shrink-0 px-4 pt-4">{header}</div>}
          <div
            ref={scrollRef}
            role="tabpanel"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-4 pb-6"
          >
            <div key={contentKey} className="animate-panel-in">
              {children}
            </div>
          </div>
          <p className="flex shrink-0 items-center gap-2 border-t border-v3-border px-5 py-3 text-[13px] font-semibold text-v3-muted">
            <MousePointerClick
              size={16}
              strokeWidth={1.9}
              className="shrink-0"
              aria-hidden="true"
            />
            Cliquez sur la page pour la modifier
          </p>
        </div>
        <div ref={onHost} className="contents" />
      </div>
    </aside>
  );
}
