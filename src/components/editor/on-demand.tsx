import { useEffect, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { reloadIfOnline } from "@/lib/import-again";
import { useSheetHost } from "@/components/ui/sheet-host";

const prefetchers: Array<() => Promise<unknown>> = [];

/** Le code d'un écran, téléchargé une seule fois ; un échec n'est pas gardé. */
function once<P>(load: () => Promise<ComponentType<P>>) {
  const state: { ready: ComponentType<P> | null; pending: Promise<void> | null } = {
    ready: null,
    pending: null,
  };
  const fetch = () => {
    if (state.ready) return Promise.resolve();
    state.pending ??= load()
      .then((c) => {
        state.ready = c;
      })
      .finally(() => {
        state.pending = null;
      });
    return state.pending;
  };
  prefetchers.push(fetch);
  return { state, fetch };
}

interface SheetProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
}

/**
 * Une fenêtre de réglage dont le code arrive à la première ouverture. Elle
 * reste ensuite montée, comme avant : une photo qui finit de partir après la
 * fermeture retrouve sa liste à jour.
 */
export function sheetOnDemand<P extends SheetProps>(load: () => Promise<ComponentType<P>>) {
  const { state, fetch } = once(load);
  return function SheetOnDemand(props: P) {
    const { open } = props;
    const host = useSheetHost();
    const [, refresh] = useState(0);
    const opened = useRef(false);
    if (open) opened.current = true;
    const close = useRef<() => void>(() => {});
    close.current = () => (props.onOpenChange ? props.onOpenChange(false) : props.onClose?.());

    useEffect(() => {
      if (!open || state.ready) return;
      let alive = true;
      fetch().then(
        () => alive && refresh((n) => n + 1),
        (e) => {
          console.error("[éditeur] réglage", e);
          if (!alive) return;
          toast.error("Ce réglage n'a pas pu s'ouvrir. Vérifiez votre connexion, puis réessayez.", {
            action: { label: "Recharger", onClick: reloadIfOnline },
          });
          close.current();
        },
      );
      return () => {
        alive = false;
      };
    }, [open]);

    const Sheet = state.ready;
    if (Sheet) return opened.current ? <Sheet {...props} /> : null;
    if (!open) return null;
    if (host?.el)
      return createPortal(<Loading className="absolute inset-0 z-10 bg-white" />, host.el);
    return <Loading className="fixed inset-x-0 bottom-0 z-50 pb-10" />;
  };
}

/** Un onglet dont le code arrive au premier affichage. */
export function tabOnDemand<P extends object>(load: () => Promise<ComponentType<P>>) {
  const { state, fetch } = once(load);
  return function TabOnDemand(props: P) {
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [, refresh] = useState(0);
    useEffect(() => {
      if (state.ready) return;
      let alive = true;
      setFailed(false);
      fetch().then(
        () => alive && refresh((n) => n + 1),
        () => {
          if (!alive) return;
          setFailed(true);
          // Demandé à la main et encore en échec : seule une page neuve y peut quelque chose.
          if (attempt > 0) reloadIfOnline();
        },
      );
      return () => {
        alive = false;
      };
    }, [attempt]);
    const Tab = state.ready;
    if (Tab) return <Tab {...props} />;
    if (!failed) return <Loading className="py-8" />;
    return (
      <div className="px-5 py-4 text-center text-[13.5px] font-semibold text-v3-muted">
        <p>Ces réglages n'ont pas pu s'afficher. Vérifiez votre connexion.</p>
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="mt-2 h-11 rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-5 text-v3-ink"
        >
          Réessayer
        </button>
      </div>
    );
  };
}

function Loading({ className }: { className: string }) {
  return (
    <div className={`grid place-items-center ${className}`} role="status">
      <span className="grid size-12 place-items-center rounded-pilule bg-white shadow-lg">
        <Loader2 className="size-5 animate-spin text-v3-muted" />
      </span>
      <span className="sr-only">Chargement</span>
    </div>
  );
}

/**
 * L'éditeur est affiché : on prépare les autres écrans un par un, au repos.
 * Ils s'ouvrent alors tout de suite, même si la connexion tombe entre-temps.
 * Rien si l'utilisateur économise ses données.
 */
export function prefetchEditor(): () => void {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    ?.saveData;
  if (saveData) return () => {};
  let stopped = false;
  const t = setTimeout(async () => {
    for (const fetch of prefetchers) {
      if (stopped) return;
      await fetch().catch(() => undefined);
      await new Promise((r) => setTimeout(r, 60));
    }
  }, 2500);
  return () => {
    stopped = true;
    clearTimeout(t);
  };
}
