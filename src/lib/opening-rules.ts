// Quelles pages d'ouverture MonInvit propose, et lesquelles demandent Premium.
//
// Module pur : l'administration change ces réglages (table `app_flags`, une
// ligne par ouverture changée), le serveur les lit et les passe à l'éditeur.
// Sans ligne en base, les valeurs de départ ci-dessous s'appliquent.
//
// - **Retirée** : l'ouverture n'est plus proposée. Une page qui l'a choisie la
//   garde.
// - **Premium** : on peut l'essayer dans l'aperçu ; en ligne, une page sans
//   Premium montre une ouverture Standard à la place.

import {
  THEMED_OPENING_ID,
  THEMED_OPENING_THEMES,
  hasThemedOpening,
} from "@/components/public/opening/themed";
import { DC_CATALOG } from "@/components/public/opening/dc/catalog.gen";
import type { OfferTier } from "@/lib/offers";

export interface OpeningRules {
  /** Clés des ouvertures retirées. */
  off: string[];
  /** Clés des ouvertures réservées à Premium. */
  premium: string[];
}

export interface OpeningSetting {
  on: boolean;
  tier: OfferTier;
}

const THEMED = "theme:";

/** La clé de réglage : `o07`, ou `theme:grace` pour une ouverture assortie. */
export function openingKey(model: string, theme?: string | null): string {
  return model === THEMED_OPENING_ID ? `${THEMED}${theme ?? ""}` : model;
}

/** Le thème d'une clé `theme:…`, sinon `null`. */
export const themeOfKey = (key: string) =>
  key.startsWith(THEMED) ? key.slice(THEMED.length) : null;

/** Toutes les ouvertures réglables, dans l'ordre du catalogue. */
export const OPENING_KEYS: string[] = [
  ...THEMED_OPENING_THEMES.map((t) => openingKey(THEMED_OPENING_ID, t)),
  ...DC_CATALOG.map((m) => m.id),
];

export function isOpeningKey(key: string): boolean {
  const theme = themeOfKey(key);
  return theme != null ? hasThemedOpening(theme) : DC_CATALOG.some((m) => m.id === key);
}

/** Départ : les ouvertures assorties et les plus réussies de chaque type d'événement. */
const OFF_AT_START = new Set([
  ...["o03", "o04", "o06", "o09", "o10", "o15", "o16", "o17", "o38", "o39", "o40"], // mariage
  ...["o22", "o23"], // anniversaire, baptême
  ...["o18", "o28", "o29", "o31", "o34"], // entreprise, inauguration, autres
  ...["o44", "o46"], // hommage
]);
const STANDARD_AT_START = new Set([
  ...["o01", "o05"], // mariage
  ...["o11", "o24", "o26"], // anniversaire, baptême
  ...["o32", "o33"], // entreprise, inauguration, autres
  ...["o13", "o43"], // hommage
]);

/**
 * Une ouverture assortie part en Standard : si son thème est Premium, c'est le
 * thème qui demande l'offre.
 */
export function startSetting(key: string): OpeningSetting {
  return {
    on: !OFF_AT_START.has(key),
    tier: themeOfKey(key) != null || STANDARD_AT_START.has(key) ? "standard" : "premium",
  };
}

/** Lit une valeur enregistrée ; `null` si elle est illisible. */
export function parseOpeningSetting(value: string): OpeningSetting | null {
  const [state, tier] = value.split(":");
  if (state !== "on" && state !== "off") return null;
  if (tier !== "standard" && tier !== "premium") return null;
  return { on: state === "on", tier };
}

export const formatOpeningSetting = (s: OpeningSetting) => `${s.on ? "on" : "off"}:${s.tier}`;

export function buildOpeningRules(saved: ReadonlyMap<string, OpeningSetting>): OpeningRules {
  const rules: OpeningRules = { off: [], premium: [] };
  for (const key of OPENING_KEYS) {
    const s = saved.get(key) ?? startSetting(key);
    if (!s.on) rules.off.push(key);
    if (s.tier === "premium") rules.premium.push(key);
  }
  return rules;
}

/** Les réglages de départ, quand la base ne répond pas. */
export const START_OPENING_RULES: OpeningRules = buildOpeningRules(new Map());

export const isOpeningOn = (rules: OpeningRules, key: string) => !rules.off.includes(key);
export const isOpeningPremium = (rules: OpeningRules, key: string) => rules.premium.includes(key);
