/**
 * Lien entre le lecteur d'ambiance de la page et le bouton « musique » que
 * certains thèmes dessinent dans leur haut de page : un seul son, deux boutons.
 */
import { useMemo, useSyncExternalStore } from "react";

let playing = false;
let handler: (() => void) | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

/** Le lecteur annonce s'il joue. */
export function setAmbientPlaying(on: boolean) {
  if (playing === on) return;
  playing = on;
  emit();
}

/** Le lecteur s'enregistre ; renvoie de quoi se retirer. */
export function registerAmbientToggle(fn: () => void) {
  handler = fn;
  return () => {
    if (handler !== fn) return;
    handler = null;
    setAmbientPlaying(false);
  };
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
const toggle = () => handler?.();

export function useAmbientMusic() {
  const on = useSyncExternalStore(
    subscribe,
    () => playing,
    () => false,
  );
  return useMemo(() => ({ on, toggle }), [on]);
}
