import { useEffect, useRef, useState, type ComponentType } from "react";
import { Loader2 } from "lucide-react";
import { reloadIfOnline } from "@/lib/import-again";
import type { ThemeId } from "@/lib/wedding-store";
import { loadTemplate, loadedTemplate } from "./index";
import type { TemplateProps } from "./types";

interface TemplateState {
  /** Le gabarit à afficher : celui du thème, ou le précédent pendant le téléchargement. */
  Template: ComponentType<TemplateProps> | null;
  /** Le thème réellement affiché (différent de `theme` pendant le téléchargement). */
  shown: ThemeId;
  /** Le gabarit du thème demandé n'a pas pu être téléchargé. */
  failed: boolean;
  retry: () => void;
}

/**
 * Le gabarit d'un thème, téléchargé à la demande. Au changement de thème,
 * l'ancien reste affiché jusqu'à l'arrivée du nouveau : jamais de page blanche.
 */
export function useTemplate(theme: ThemeId): TemplateState {
  const [, refresh] = useState(0);
  const [failedTheme, setFailedTheme] = useState<ThemeId | null>(null);
  const [attempt, setAttempt] = useState(0);
  // Un second échec demandé à la main : seule une page neuve peut l'obtenir.
  const asked = useRef(false);
  const last = useRef<{ theme: ThemeId; Template: ComponentType<TemplateProps> } | null>(null);
  const ready = loadedTemplate(theme);
  if (ready) last.current = { theme, Template: ready };

  useEffect(() => {
    if (loadedTemplate(theme)) return;
    let alive = true;
    setFailedTheme(null);
    loadTemplate(theme).then(
      () => {
        asked.current = false;
        if (alive) refresh((n) => n + 1);
      },
      (e) => {
        console.error("[theme]", theme, e);
        if (!alive) return;
        setFailedTheme(theme);
        if (asked.current) reloadIfOnline();
        asked.current = false;
      },
    );
    return () => {
      alive = false;
    };
  }, [theme, attempt]);

  const failed = !ready && failedTheme === theme;
  // La connexion revient : on réessaie sans rien demander.
  useEffect(() => {
    if (!failed) return;
    const again = () => setAttempt((n) => n + 1);
    window.addEventListener("online", again);
    return () => window.removeEventListener("online", again);
  }, [failed]);

  return {
    Template: last.current?.Template ?? null,
    shown: last.current?.theme ?? theme,
    failed,
    retry: () => {
      asked.current = true;
      setAttempt((n) => n + 1);
    },
  };
}

/** À la place du gabarit tant qu'il n'est pas arrivé, ou s'il n'arrive pas. */
export function TemplatePending({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  return (
    <div className="grid min-h-[60vh] place-items-center px-6 text-center font-site" role="status">
      {failed ? (
        <div>
          <p className="text-[15px] font-semibold">
            La page n'a pas pu s'afficher en entier. Vérifiez votre connexion.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 h-11 rounded-pilule bg-v3-ink px-6 text-[14px] font-bold text-white"
          >
            Réessayer
          </button>
        </div>
      ) : (
        <>
          <Loader2 className="size-6 animate-spin opacity-50" />
          <span className="sr-only">Chargement</span>
        </>
      )}
    </div>
  );
}
