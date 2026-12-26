import { startTransition, useEffect, useRef, useState } from "react";

/** Silence attendu avant de suivre une frappe continue, et retard maximum. */
const CALM_MS = 160;
const MAX_LAG_MS = 700;

/**
 * Suit `value` sans le suivre à chaque lettre : un changement isolé (un
 * interrupteur, une couleur) passe tout de suite, une rafale est regroupée. Sert
 * à l'aperçu de l'éditeur, bien plus long à redessiner que le champ.
 */
export function useCalmValue<T>(value: T): T {
  const [shown, setShown] = useState(value);
  const lastChange = useRef(0);
  const lateSince = useRef<number | null>(null);

  useEffect(() => {
    if (Object.is(shown, value)) {
      lateSince.current = null;
      return;
    }
    const now = Date.now();
    const alone = now - lastChange.current > CALM_MS;
    lastChange.current = now;
    lateSince.current ??= now;
    const left = MAX_LAG_MS - (now - lateSince.current);
    const show = () => {
      lateSince.current = null;
      // Le champ reste prioritaire si la frappe reprend pendant le dessin.
      startTransition(() => setShown(() => value));
    };
    const wait = alone ? 0 : Math.max(0, Math.min(CALM_MS, left));
    if (wait === 0) {
      show();
      return;
    }
    const t = setTimeout(show, wait);
    return () => clearTimeout(t);
    // Seul un nouveau `value` relance l'attente, pas l'arrivée de `shown`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return shown;
}
