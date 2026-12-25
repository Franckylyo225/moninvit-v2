import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { saveOwnStoryStep, saveOwnWedding } from "@/lib/dashboard.functions";
import { SaveQueue, type SaveStatus } from "@/lib/save-queue";
import { coupleToRow, useWedding, type Couple } from "@/lib/wedding-store";

/**
 * Enregistrement automatique de l'éditeur, partagé par l'éditeur (qui écrit)
 * et la barre du haut (qui affiche l'état). La mécanique est dans
 * `SaveQueue` : fusion des frappes, envois dans l'ordre, échecs remis en
 * attente. La sortie de l'éditeur attend `flush` (voir la page d'édition).
 */
export type { SaveStatus };

type Row = Record<string, unknown>;

interface AutosaveContextValue {
  status: SaveStatus;
  /** Envoie tout ce qui attend, y compris un envoi déjà parti. Vrai si tout est enregistré. */
  flush: () => Promise<boolean>;
  /** Vrai s'il reste des changements pas encore enregistrés. */
  hasUnsaved: () => boolean;
  /** Modifier la page en direct : l'aperçu change tout de suite. */
  persistCouple: (patch: Partial<Couple>) => void;
  /** Modifier une étape de « Notre histoire » (colonnes de la table `story_steps`). */
  persistStoryStep: (stepId: string, row: Row) => void;
  /** Une étape est supprimée : rend ses changements en attente, pour `restoreStoryStep`. */
  dropStoryStep: (stepId: string) => Record<string, unknown> | undefined;
  /** La suppression a échoué : l'étape et ses changements reviennent. */
  restoreStoryStep: (stepId: string, row?: Record<string, unknown>) => void;
  /** Suit une opération hors de la file (ajout d'étape, envoi de photo…) : la sortie l'attend. */
  track: <T>(p: Promise<T>) => Promise<T>;
  /** Renvoie ce qui a échoué. */
  retry: () => void;
  /** Abandonne ce qui attend (sortie sans enregistrer). */
  discard: () => void;
}

const Ctx = createContext<AutosaveContextValue | null>(null);

async function saveStep(stepId: string, row: Row) {
  const res = await saveOwnStoryStep({ data: { stepId, patch: row } });
  if (!res.ok) throw new Error("Étape non enregistrée");
}

export function AutosaveProvider({
  eventId,
  children,
}: {
  /** L'événement modifié : la file n'enregistre que lui. */
  eventId: string;
  children: ReactNode;
}) {
  const { previewCouple, saveCouple, eventId: activeId } = useWedding();
  const [status, setStatus] = useState<SaveStatus>("idle");
  const saveCoupleRef = useRef(saveCouple);
  saveCoupleRef.current = saveCouple;
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;

  const queueRef = useRef<SaveQueue<Partial<Couple>> | null>(null);
  if (!queueRef.current) {
    queueRef.current = new SaveQueue<Partial<Couple>>({
      savePage: async (patch) => {
        // D'ordinaire, par le store (même file que ses autres écritures). Si
        // le store est passé à un autre événement, directement vers le bon.
        if (activeIdRef.current === eventId) return saveCoupleRef.current(patch);
        const row = coupleToRow(patch);
        if (Object.keys(row).length === 0) return;
        const res = await saveOwnWedding({ data: { eventId, patch: row } });
        if (!res.ok) throw new Error("Modification non enregistrée");
      },
      saveStep,
      onStatus: setStatus,
      onError: (what, e) => console.error(`[autosave] ${what}`, e),
    });
  }
  const queue = queueRef.current;

  const flush = useCallback(() => queue.flush(), [queue]);
  const hasUnsaved = useCallback(() => queue.hasUnsaved(), [queue]);
  const persistCouple = useCallback(
    (patch: Partial<Couple>) => {
      previewCouple(patch);
      queue.setPage(patch);
    },
    [previewCouple, queue],
  );
  const persistStoryStep = useCallback(
    (stepId: string, row: Row) => queue.setStep(stepId, row),
    [queue],
  );
  const dropStoryStep = useCallback((stepId: string) => queue.dropStep(stepId), [queue]);
  const restoreStoryStep = useCallback(
    (stepId: string, row?: Row) => queue.restoreStep(stepId, row),
    [queue],
  );
  const track = useCallback(<T,>(p: Promise<T>) => queue.track(p), [queue]);
  const retry = useCallback(() => void queue.flush(), [queue]);
  const discard = useCallback(() => queue.discard(), [queue]);

  // La connexion revient : on renvoie ce qui attend.
  useEffect(() => {
    const onOnline = () => {
      if (queue.hasPending()) void queue.drain();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [queue]);

  // Fermer l'onglet avec un changement pas encore parti : on prévient.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!queue.hasUnsaved()) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [queue]);

  // Monté, démonté, remonté : React rejoue les effets en mode strict, la file
  // doit repartir après un `dispose`.
  useEffect(() => {
    queue.revive();
    return () => queue.dispose();
  }, [queue]);

  const value = useMemo(
    () => ({
      status,
      flush,
      hasUnsaved,
      persistCouple,
      persistStoryStep,
      dropStoryStep,
      restoreStoryStep,
      track,
      retry,
      discard,
    }),
    [
      status,
      flush,
      hasUnsaved,
      persistCouple,
      persistStoryStep,
      dropStoryStep,
      restoreStoryStep,
      track,
      retry,
      discard,
    ],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Hors de l'éditeur : chaque modification d'étape part tout de suite. */
const FALLBACK: AutosaveContextValue = {
  status: "idle",
  flush: async () => true,
  hasUnsaved: () => false,
  persistCouple: () => {},
  persistStoryStep: (stepId, row) => {
    void saveStep(stepId, row).catch((e) => console.error("[autosave] étape", e));
  },
  dropStoryStep: () => undefined,
  restoreStoryStep: () => {},
  track: (p) => p,
  retry: () => {},
  discard: () => {},
};

export function useAutosaveContext(): AutosaveContextValue {
  return useContext(Ctx) ?? FALLBACK;
}

/** Raccourci : la fonction d'enregistrement en direct de la page. */
export function useCouplePersist() {
  return useAutosaveContext().persistCouple;
}
