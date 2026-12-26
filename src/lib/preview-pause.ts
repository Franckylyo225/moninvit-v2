/**
 * Aperçu de l'éditeur au repos : pendant une saisie, les comptes à rebours et
 * les défilements automatiques des thèmes ne redessinent plus rien. Toujours
 * faux en dehors de l'éditeur (voir `usePreviewPause`).
 */
let paused = false;

export const isPreviewPaused = () => paused;
export const setPreviewPaused = (on: boolean) => {
  paused = on;
};
