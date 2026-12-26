import { useEffect, useRef, useState, type RefObject } from "react";
import { setPreviewPaused } from "@/lib/preview-pause";

const NO_KEYBOARD = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

function isTypingField(el: Element | null): boolean {
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) return !NO_KEYBOARD.has(el.type);
  return el instanceof HTMLElement && el.isContentEditable;
}

/**
 * Met en pause ce qui bouge dans l'aperçu tant qu'un champ de texte est actif,
 * pour laisser le téléphone à la frappe. Seules les animations sans fin sont
 * arrêtées : une section qui apparaît termine son apparition. `drawn` change
 * quand l'aperçu est redessiné : ses nouvelles animations sont arrêtées aussi.
 */
export function usePreviewPause(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  drawn: unknown,
): boolean {
  const [typing, setTyping] = useState(false);
  const paused = enabled && typing;
  const held = useRef(new Set<Animation>());

  useEffect(() => {
    if (!enabled) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      clearTimeout(t);
      // Passer d'un champ à l'autre ne relance pas tout pour un instant.
      t = setTimeout(() => setTyping(isTypingField(document.activeElement)), 120);
    };
    check();
    document.addEventListener("focusin", check);
    document.addEventListener("focusout", check);
    return () => {
      clearTimeout(t);
      document.removeEventListener("focusin", check);
      document.removeEventListener("focusout", check);
      setTyping(false);
    };
  }, [enabled]);

  useEffect(() => {
    setPreviewPaused(paused);
    return () => setPreviewPaused(false);
  }, [paused]);

  useEffect(() => {
    const root = rootRef.current;
    if (!paused || !root) return;
    for (const a of root.getAnimations?.({ subtree: true }) ?? []) {
      if (a.playState !== "running" || a.effect?.getTiming().iterations !== Infinity) continue;
      a.pause();
      held.current.add(a);
    }
    root.querySelectorAll("svg").forEach((svg) => svg.pauseAnimations?.());
  }, [paused, drawn, rootRef]);

  useEffect(() => {
    if (!paused) return;
    const root = rootRef.current;
    const animations = held.current;
    return () => {
      animations.forEach((a) => {
        const target = (a.effect as KeyframeEffect | null)?.target;
        if (target?.isConnected) a.play();
      });
      animations.clear();
      root?.querySelectorAll("svg").forEach((svg) => svg.unpauseAnimations?.());
    };
  }, [paused, rootRef]);

  return paused;
}
