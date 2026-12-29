import { importAgain } from "@/lib/import-again";
import type { OpeningScene } from "./kit";

/**
 * « Assortie au thème » : une scène par thème redessiné, téléchargée seulement
 * quand une page l'utilise. L'identifiant suit la forme « oNN » acceptée en base.
 */
export const THEMED_OPENING_ID = "o47";

const SCENES: Record<string, () => Promise<{ default: OpeningScene }>> = {
  aquarelle: () => import("./scenes/aquarelle"),
  "arabesque-bordeaux": () => import("./scenes/arabesque-bordeaux"),
  "bleu-nuit": () => import("./scenes/bleu-nuit"),
  "bogolan-bordeaux": () => import("./scenes/bogolan-bordeaux"),
  bordeaux: () => import("./scenes/bordeaux"),
  bougainvillier: () => import("./scenes/bougainvillier"),
  "cadre-verre": () => import("./scenes/cadre-verre"),
  "calligraphie-nuit": () => import("./scenes/calligraphie-nuit"),
  "carnaval-dore": () => import("./scenes/carnaval-dore"),
  confetti: () => import("./scenes/confetti"),
  "encre-aquarelle": () => import("./scenes/encre-aquarelle"),
  "frangipanier-blush": () => import("./scenes/frangipanier-blush"),
  grace: () => import("./scenes/grace"),
  "indigo-adinkra": () => import("./scenes/indigo-adinkra"),
  "ivoire-epure": () => import("./scenes/ivoire-epure"),
  "jardin-sauvage": () => import("./scenes/jardin-sauvage"),
  "kente-royal": () => import("./scenes/kente-royal"),
  "kente-souverain": () => import("./scenes/kente-souverain"),
  "mangrove-emeraude": () => import("./scenes/mangrove-emeraude"),
  manuscrit: () => import("./scenes/manuscrit"),
  "mashrabiya-sable": () => import("./scenes/mashrabiya-sable"),
  monochrome: () => import("./scenes/monochrome"),
  "nacre-girih": () => import("./scenes/nacre-girih"),
  noor: () => import("./scenes/noor"),
  "nuit-ebene": () => import("./scenes/nuit-ebene"),
  "or-antique": () => import("./scenes/or-antique"),
  orientale: () => import("./scenes/orientale"),
  "papier-kraft": () => import("./scenes/papier-kraft"),
  "rose-cinema": () => import("./scenes/rose-cinema"),
  "rose-elegance": () => import("./scenes/rose-elegance"),
  "sahel-dore": () => import("./scenes/sahel-dore"),
  "terracotta-boheme": () => import("./scenes/terracotta-boheme"),
  "vert-sauge": () => import("./scenes/vert-sauge"),
  "wax-dore": () => import("./scenes/wax-dore"),
  "wax-ivoire": () => import("./scenes/wax-ivoire"),
  "zellige-emeraude": () => import("./scenes/zellige-emeraude"),
};

/** Les thèmes qui ont leur ouverture. */
export const THEMED_OPENING_THEMES = Object.keys(SCENES);

/** Les anciennes invitations peuvent porter un slug de thème absent d'ici : pas d'ouverture assortie. */
export const hasThemedOpening = (theme: string | null | undefined): boolean =>
  !!theme && Object.prototype.hasOwnProperty.call(SCENES, theme);

export const loadThemedOpening = (theme: string) =>
  importAgain(SCENES[theme]).then((m) => m.default);
