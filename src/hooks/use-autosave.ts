import { useCallback, useEffect, useRef, useState } from "react";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

/**
 * Debounced autosave with visual status.
 * saveFn should throw on failure.
 *
 * Only the last scheduled function runs: callers that need every change kept
 * must merge their changes themselves (see `useCouplePersist`). `flush` runs
 * the pending save right away, for when the user leaves the editor.
 */
export function useAutosave(delay = 500) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingFn = useRef<(() => Promise<void>) | null>(null);

  const run = useCallback(async () => {
    const fn = pendingFn.current;
    pendingFn.current = null;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    if (!fn) return;
    setStatus("saving");
    try {
      await fn();
      setStatus("saved");
      savedTimer.current = setTimeout(() => setStatus("idle"), 2000);
    } catch (err) {
      console.error("[autosave]", err);
      setStatus("error");
    }
  }, []);

  const schedule = useCallback(
    (saveFn: () => Promise<void>) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (savedTimer.current) clearTimeout(savedTimer.current);
      pendingFn.current = saveFn;
      timerRef.current = setTimeout(run, delay);
    },
    [delay, run],
  );

  const flush = useCallback(() => run(), [run]);

  // Quitter l'onglet avec un changement pas encore parti : on prévient.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!pendingFn.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  return { status, schedule, flush };
}
