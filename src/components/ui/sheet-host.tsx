import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft } from "lucide-react";

/**
 * Où s'ouvrent les fenêtres de réglage. Sans hôte, elles montent du bas de
 * l'écran (mobile, et toutes les pages hors éditeur). Avec un hôte, elles
 * prennent place dans un panneau : la page derrière reste visible et active.
 */
export interface SheetHost {
  el: HTMLElement | null;
  /** Fenêtres ouvertes dont la saisie attend un bouton « Enregistrer ». */
  drafts: { current: number };
}

const SheetHostCtx = createContext<SheetHost | null>(null);
export const SheetHostProvider = SheetHostCtx.Provider;
export const useSheetHost = () => useContext(SheetHostCtx);

/** Le cadre d'une fenêtre dans le panneau : place, focus et touche Échap. */
export function HostedPanel({
  host,
  label,
  draft = false,
  onClose,
  children,
}: {
  host: SheetHost;
  label: string;
  draft?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  const { el, drafts } = host;

  useEffect(() => {
    if (!draft) return;
    drafts.current++;
    return () => {
      drafts.current--;
    };
  }, [draft, drafts]);

  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const before = document.activeElement as HTMLElement | null;
    if (!panel.contains(before)) panel.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      // Une confirmation posée par-dessus répond la première.
      if (document.querySelector('[role="alertdialog"]')) return;
      if (panel.parentElement?.lastElementChild === panel) close.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const now = document.activeElement;
      if ((!now || now === document.body || panel.contains(now)) && before?.isConnected) {
        before.focus({ preventScroll: true });
      }
    };
  }, [el]);

  if (!el) return null;
  return createPortal(
    <section
      ref={ref}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      className="absolute inset-0 z-10 flex animate-panel-in flex-col bg-white font-site text-v3-ink outline-none"
    >
      {children}
    </section>,
    el,
  );
}

/** Flèche de retour vers la liste des réglages. */
export function PanelBack({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Revenir aux réglages"
      className="-ml-2 grid size-11 shrink-0 place-items-center rounded-pilule transition hover:bg-v3-bg"
    >
      <ChevronLeft size={22} strokeWidth={2} />
    </button>
  );
}
