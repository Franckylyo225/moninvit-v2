/**
 * Les affichages de « Notre histoire » sur les thèmes V2.
 *
 * - `tabs` : une carte par étape, choisie par des onglets d'années (le bloc
 *   des thèmes mariage V2) ;
 * - `stories` : un cadre en portrait, plein écran, où les étapes défilent
 *   comme des stories.
 *
 * `left`, `center` et `cards` sont les anciennes dispositions des thèmes
 * classiques : elles restent valables pour les pages qui les utilisent, et
 * valent `tabs` sur un thème V2.
 */
export const STORY_MODES = ["tabs", "stories"] as const;
export type StoryMode = (typeof STORY_MODES)[number];

export function normalizeStoryMode(v: unknown): StoryMode {
  return v === "stories" ? "stories" : "tabs";
}
