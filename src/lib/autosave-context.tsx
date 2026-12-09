import { createContext, useCallback, useContext, useMemo, useRef, type ReactNode } from "react";
import { useAutosave, type SaveStatus } from "@/hooks/use-autosave";
import { useWedding, type Couple } from "@/lib/wedding-store";

/**
 * Shared autosave state at dashboard scope so both the editor (writer) and
 * the top bar (reader) see the same status.
 */
interface AutosaveContextValue {
  status: SaveStatus;
  schedule: (fn: () => Promise<void>) => void;
  /** Enregistre tout de suite ce qui attend encore. */
  flush: () => Promise<void>;
  /**
   * Modifier la page en direct : l'aperçu change immédiatement, l'enregistrement
   * part une demi-seconde après la dernière modification. Les changements
   * rapprochés sont fusionnés (quel que soit le panneau qui les envoie), aucun
   * n'est perdu ; si l'envoi échoue, ils sont remis en attente.
   */
  persistCouple: (patch: Partial<Couple>) => void;
  /** Renvoie ce qui a échoué. */
  retry: () => void;
}

const Ctx = createContext<AutosaveContextValue | null>(null);

export function AutosaveProvider({ children }: { children: ReactNode }) {
  const { status, schedule, flush } = useAutosave(500);
  const { previewCouple, saveCouple } = useWedding();
  const pending = useRef<Partial<Couple>>({});

  const scheduleCoupleSave = useCallback(() => {
    schedule(async () => {
      const batch = pending.current;
      pending.current = {};
      if (Object.keys(batch).length === 0) return;
      try {
        await saveCouple(batch);
      } catch (e) {
        pending.current = { ...batch, ...pending.current };
        throw e;
      }
    });
  }, [schedule, saveCouple]);

  const persistCouple = useCallback(
    (patch: Partial<Couple>) => {
      previewCouple(patch);
      pending.current = { ...pending.current, ...patch };
      scheduleCoupleSave();
    },
    [previewCouple, scheduleCoupleSave],
  );

  const retry = useCallback(() => {
    scheduleCoupleSave();
    void flush();
  }, [scheduleCoupleSave, flush]);

  const value = useMemo(
    () => ({ status, schedule, flush, persistCouple, retry }),
    [status, schedule, flush, persistCouple, retry],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const FALLBACK: AutosaveContextValue = {
  status: "idle",
  schedule: () => {},
  flush: async () => {},
  persistCouple: () => {},
  retry: () => {},
};

export function useAutosaveContext(): AutosaveContextValue {
  return useContext(Ctx) ?? FALLBACK;
}

/** Raccourci : la fonction d'enregistrement en direct de la page. */
export function useCouplePersist() {
  return useAutosaveContext().persistCouple;
}
