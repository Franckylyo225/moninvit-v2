// Règles des offres Standard et Premium, sans base ni réseau.
//
// Ce module est pur : il calcule, il ne lit rien. Le serveur lui passe la
// grille, les réglages de famille et l'état de l'événement ; l'interface s'en
// sert pour afficher les mêmes montants que ceux que le serveur encaissera.
//
// Les droits sont portés par l'événement (`events.tier`), jamais par le compte.

export type OfferTier = "standard" | "premium";

const RANG: Record<OfferTier, number> = { standard: 1, premium: 2 };

/** 0 sans offre, 1 Standard, 2 Premium. */
export function tierRank(tier: OfferTier | null | undefined): number {
  return tier ? RANG[tier] : 0;
}

export const isPremium = (tier: OfferTier | null | undefined) => tier === "premium";

/** L'offre la plus haute des deux. Un paiement ne fait jamais descendre. */
export function maxTier(a: OfferTier | null | undefined, b: OfferTier | null | undefined) {
  return tierRank(a) >= tierRank(b) ? (a ?? null) : (b ?? null);
}

/* ------------------------------------------------------------------ prix --- */

/**
 * Les prix catalogue au moment du premier achat. Gardés sur l'événement pour
 * que le passage en Premium coûte la différence d'alors, même si la grille
 * change ensuite.
 */
export interface PriceSnapshot {
  gridId: string;
  standard: number;
  premium: number;
  capturedAt: string;
}

export function readSnapshot(value: unknown): PriceSnapshot | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.standard !== "number" || typeof v.premium !== "number") return null;
  return {
    gridId: typeof v.gridId === "string" ? v.gridId : "",
    standard: v.standard,
    premium: v.premium,
    capturedAt: typeof v.capturedAt === "string" ? v.capturedAt : "",
  };
}

export interface Checkout {
  /** `publication` pour un premier achat, `upgrade` pour Standard → Premium. */
  kind: "publication" | "upgrade";
  target: OfferTier;
  amount: number;
}

/**
 * Ce que coûte l'offre visée, compte tenu de ce que l'événement possède déjà.
 *
 * - rien d'acquis : le prix de l'offre, promotions comprises (`quoted`) ;
 * - Standard acquis, Premium visé : la différence des prix catalogue relevés
 *   au premier achat, sans promotion ;
 * - offre déjà acquise ou dépassée : `null`, il n'y a rien à payer.
 */
export function checkoutFor(input: {
  current: OfferTier | null | undefined;
  target: OfferTier;
  /** Prix du moment, promotions comprises, par offre. */
  quoted: Record<OfferTier, number>;
  /** Prix catalogue du moment, pour le cas où l'instantané manque. */
  catalogue: Record<OfferTier, number>;
  snapshot: PriceSnapshot | null;
}): Checkout | null {
  const { current, target } = input;
  if (tierRank(current) >= tierRank(target)) return null;
  if (!current) {
    return { kind: "publication", target, amount: Math.max(0, input.quoted[target]) };
  }
  const ref = input.snapshot ?? input.catalogue;
  return { kind: "upgrade", target, amount: Math.max(0, ref.premium - ref.standard) };
}

/* ---------------------------------------------------------- mise en ligne --- */

export interface FamilyDurations {
  standardDaysAfterEvent: number;
  premiumMonthsOnline: number;
}

const JOUR = 86_400_000;

function addMonths(d: Date, months: number): Date {
  const out = new Date(d.getTime());
  const day = out.getUTCDate();
  out.setUTCMonth(out.getUTCMonth() + months);
  // 31 janvier + 1 mois : on s'arrête au dernier jour de février.
  if (out.getUTCDate() !== day) out.setUTCDate(0);
  return out;
}

/**
 * Jusqu'à quand la page reste en ligne.
 *
 * - Standard : N jours après la date de l'événement. Sans date, ou si elle est
 *   passée, N jours après la publication.
 * - Premium : M mois après la publication.
 *
 * Une durée acquise ne se perd pas : on garde la plus lointaine des deux.
 */
export function onlineUntilFor(input: {
  tier: OfferTier;
  publishedAt: Date;
  eventDate: string | null | undefined;
  durations: FamilyDurations;
  current?: string | null;
}): string {
  const { tier, publishedAt, durations } = input;
  let fin: Date;
  if (tier === "premium") {
    fin = addMonths(publishedAt, durations.premiumMonthsOnline);
  } else {
    const date = input.eventDate ? new Date(`${input.eventDate}T23:59:59Z`) : null;
    const depart = date && !Number.isNaN(date.getTime()) && date > publishedAt ? date : publishedAt;
    fin = new Date(depart.getTime() + durations.standardDaysAfterEvent * JOUR);
  }
  const actuel = input.current ? new Date(input.current) : null;
  if (actuel && !Number.isNaN(actuel.getTime()) && actuel > fin) fin = actuel;
  return fin.toISOString();
}

/* ------------------------------------------------- éléments Premium utilisés --- */

/**
 * Ce que Premium ajoute à la page publique. On peut tout essayer dans
 * l'aperçu ; une page en ligne sans Premium ne les montre pas.
 *
 * Les clés sont celles du schéma Drizzle (camelCase) ; `snake` donne le nom de
 * colonne, pour les lecteurs qui travaillent en snake_case.
 */
export const PREMIUM_FLAGS = [
  { key: "storyEnabled", label: "Notre histoire" },
  { key: "hasGuestbook", label: "Livre d'or" },
  { key: "galleryEnabled", label: "Galerie" },
  { key: "dressCodeEnabled", label: "Code vestimentaire" },
  { key: "registryEnabled", label: "Liste de cadeaux" },
  { key: "themeBlockEnabled", label: "Bloc thème" },
  { key: "hasOpeningEffect", label: "Effet d'ouverture" },
  { key: "hasEnvelopeAnimation", label: "Enveloppe animée" },
  { key: "musicEnabled", label: "Musique" },
] as const;

/** Les mêmes sections, nommées comme sur une page d'hommage. */
const HOMMAGE_LABELS: Record<string, string> = {
  storyEnabled: "Son parcours",
  hasGuestbook: "Registre de condoléances",
  registryEnabled: "Soutien à la famille",
  dressCodeEnabled: "Tenue souhaitée",
};

/** Réglages Premium qui ne sont pas des interrupteurs : on les vide. */
export const PREMIUM_VALUES = [
  { key: "particleEffectSlug", label: "Effet de particules" },
  { key: "openingEffectSlug", label: null },
  { key: "secondaryColor", label: "Couleurs avancées" },
  { key: "ornamentColor", label: "Couleurs avancées" },
  { key: "backgroundBase", label: "Couleurs avancées" },
  { key: "customFontTitle", label: "Typographie des titres" },
  { key: "speakers", label: "Intervenants" },
  { key: "perks", label: "Avantages invités" },
  { key: "partners", label: "Partenaires" },
] as const;

/**
 * Le thème qu'une page Standard affiche à la place d'un thème Premium, quand
 * on ne connaît pas mieux. Le serveur choisit d'abord un thème Standard du
 * même type d'événement (voir `readStandardFallback`).
 */
export const STANDARD_FALLBACK_THEME = "rose-elegance";

/** Le premier thème Standard publié de ce type d'événement : même ordre que `readStandardFallback`. */
export function pickStandardFallback(
  themes: ReadonlyArray<{
    id: string;
    tier: string;
    status: string;
    families: string[] | null;
    position: number | null;
  }>,
  family: string,
): string | null {
  const last = Number.MAX_SAFE_INTEGER;
  const [first] = themes
    .filter(
      (t) => t.tier === "standard" && t.status === "published" && t.families?.includes(family),
    )
    .sort((a, b) => (a.position ?? last) - (b.position ?? last) || (a.id < b.id ? -1 : 1));
  return first?.id ?? null;
}

export const snake = (k: string) => k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

type AnyRow = Record<string, unknown>;

function lire(row: AnyRow, key: string): unknown {
  return key in row ? row[key] : row[snake(key)];
}

const texte = (v: unknown) => typeof v === "string" && v.trim().length > 0;
const liste = (v: unknown) => Array.isArray(v) && v.length > 0;

/**
 * Une section Premium activée ne compte que si elle a du contenu : sans
 * contenu, la page ne l'affiche pas. `storySteps` vaut le nombre d'étapes de
 * « Notre histoire » ; absent, on suppose qu'il y en a.
 */
export function premiumSectionHasContent(
  key: string,
  row: AnyRow,
  extra: { storySteps?: number } = {},
): boolean {
  switch (key) {
    case "storyEnabled": {
      // Les thèmes d'hommage affichent aussi le texte seul, sans étape.
      const family = lire(row, "family") ?? lire(row, "eventType");
      if (family === "hommage" && texte(lire(row, "storyBody"))) return true;
      const steps = lire(row, "storySteps");
      if (Array.isArray(steps)) {
        return steps.some((st) => {
          const o = (st ?? {}) as AnyRow;
          return texte(o.title) || texte(o.text) || texte(o.year) || texte(o.photoUrl);
        });
      }
      return extra.storySteps == null || extra.storySteps > 0;
    }
    case "galleryEnabled":
      return liste(lire(row, "galleryImages"));
    case "dressCodeEnabled":
      return (
        texte(lire(row, "dressCodeNote")) ||
        liste(lire(row, "dressCodeColors")) ||
        liste(lire(row, "dressCodeImages"))
      );
    case "registryEnabled": {
      const stores = lire(row, "registryStores");
      const named = Array.isArray(stores) && stores.some((x) => texte(((x ?? {}) as AnyRow).name));
      return named || texte(lire(row, "registryNote"));
    }
    case "themeBlockEnabled":
      return texte(lire(row, "themeBlockTitle")) || texte(lire(row, "themeBlockBody"));
    default:
      return true;
  }
}

/**
 * Les éléments Premium qu'un événement utilise, en libellés lisibles, sans
 * doublon. Une section activée mais vide ne compte pas. `storyEnabled` vaut
 * vrai par défaut en base : une valeur absente compte comme activée.
 */
export function premiumItemsInUse(
  row: AnyRow,
  isPremiumTheme: (themeId: string) => boolean,
  extra: { storySteps?: number; premiumOpening?: boolean } = {},
): string[] {
  const out = new Set<string>();
  const family = lire(row, "family") ?? lire(row, "eventType");
  const theme = lire(row, "theme");
  if (typeof theme === "string" && isPremiumTheme(theme)) out.add("Thème Premium");
  for (const f of PREMIUM_FLAGS) {
    const v = lire(row, f.key);
    const on = v === true || (f.key === "storyEnabled" && v == null);
    if (on && premiumSectionHasContent(f.key, row, extra))
      out.add((family === "hommage" && HOMMAGE_LABELS[f.key]) || f.label);
  }
  for (const f of PREMIUM_VALUES) {
    const v = lire(row, f.key);
    if (f.label && (texte(v) || liste(v))) out.add(f.label);
  }
  // Calculé par l'appelant : la règle dépend des réglages de l'administration.
  if (extra.premiumOpening) out.add("Page d'ouverture Premium");
  return [...out];
}

/**
 * Retire d'une ligne publique ce que Premium ajoute, quand l'événement n'a pas
 * Premium. Fonctionne sur une ligne en camelCase comme en snake_case : seules
 * les clés présentes sont touchées. Un thème Premium est remplacé par
 * `fallbackTheme` ; avec `null` (aucun thème Standard pour ce type
 * d'événement), il est gardé.
 */
export function stripPremium<T extends AnyRow>(
  row: T,
  tier: OfferTier | null | undefined,
  isPremiumTheme: (themeId: string) => boolean,
  fallbackTheme: string | null = STANDARD_FALLBACK_THEME,
): T {
  if (isPremium(tier)) return row;
  const out: AnyRow = { ...row };
  const poser = (key: string, value: unknown) => {
    if (key in out) out[key] = value;
    const s = snake(key);
    if (s in out) out[s] = value;
  };
  for (const f of PREMIUM_FLAGS) poser(f.key, false);
  for (const f of PREMIUM_VALUES) poser(f.key, null);
  const theme = lire(out, "theme");
  if (typeof theme === "string" && isPremiumTheme(theme) && fallbackTheme) {
    poser("theme", fallbackTheme);
  }
  return out as T;
}

/* ------------------------------------------------------------- retour ------ */

/**
 * Le chemin où renvoyer l'utilisateur après le paiement. Seulement un chemin
 * interne à l'espace connecté : jamais une adresse complète, ni `//hôte`.
 */
export function safeReturnTo(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  if (!/^\/app\/[A-Za-z0-9/_\-?=&.%]*$/.test(value)) return fallback;
  if (value.startsWith("//") || value.includes("..")) return fallback;
  return value;
}
