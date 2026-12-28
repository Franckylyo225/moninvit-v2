import type { Couple } from "@/lib/wedding-store";
import { dcAvailableFor, dcModelsFor, isDcModelId } from "./dc/families";
import { hasThemedOpening, THEMED_OPENING_ID } from "./themed";
import { OPENING_MODELS, openingModelMeta, type OpeningEffect, type OpeningModel } from "./types";
import { isOpeningOn, isOpeningPremium, openingKey, type OpeningRules } from "@/lib/opening-rules";
import { isPremium, type OfferTier } from "@/lib/offers";

/**
 * Les réglages de la page d'ouverture vivent sur deux générations de champs :
 * les colonnes `splash_*` (historique, modèle « classique ») et le JSON
 * `opening_page_config` (modèles récents). Ce module est le seul endroit qui
 * connaît les deux : tout le reste — rendu public, éditeur, miniatures — lit
 * `resolveOpening()` et écrit via `openingPatch()`, pour que les priorités de
 * repli et les effets de bord ne divergent plus d'un appelant à l'autre.
 */
export type OpeningCouple = Pick<
  Couple,
  | "splashEnabled"
  | "splashBgMode"
  | "splashBgColor"
  | "splashBgImageUrl"
  | "splashKicker"
  | "splashTapLabel"
  | "splashShowDate"
  | "openingPageModel"
  | "openingPageEffect"
  | "openingPageConfig"
  | "heroImageUrl"
  | "isPublished"
  | "publishedAt"
  | "theme"
>;

/**
 * Mise en ligne des pages d'ouverture des maquettes. Une page publiée avant
 * cette date garde son ancien modèle tant qu'elle ne le change pas ; partout
 * ailleurs, un ancien modèle (y compris « classique », la valeur par défaut
 * en base) devient le modèle par défaut du type d'événement.
 */
export const LEGACY_OPENING_CUTOFF = "2026-12-24T00:00:00Z";

/** Cette page affiche encore un ancien modèle et peut en changer pour un autre ancien. */
export function legacyOpeningsAllowed(couple: OpeningChoice): boolean {
  const raw = couple.openingPageModel ?? "classique";
  if (raw === THEMED_OPENING_ID || isDcModelId(raw) || !couple.isPublished || !couple.publishedAt)
    return false;
  const at = Date.parse(couple.publishedAt);
  return Number.isFinite(at) && at < Date.parse(LEGACY_OPENING_CUTOFF);
}

/** Le thème de cette invitation a-t-il son ouverture assortie ? */
export const themedOpeningFor = (couple: OpeningChoice): boolean => hasThemedOpening(couple.theme);

/** Ce qu'il faut d'une page pour savoir quelle ouverture elle montre. */
export type OpeningChoice = {
  splashEnabled?: boolean | null;
  openingPageModel?: string | null;
  isPublished?: boolean | null;
  publishedAt?: string | null;
  theme?: string | null;
};

/** Ce que l'administration propose, et l'offre de l'événement. */
export interface OpeningOffer {
  rules: OpeningRules;
  tier: OfferTier | null | undefined;
  /** Le thème que la page aura en Standard, si le sien est Premium. */
  standardTheme?: string;
}

/** Les ouvertures de cette invitation, l'assortie au thème d'abord. */
const candidates = (couple: OpeningChoice, family?: string | null): OpeningModel[] => [
  ...(themedOpeningFor(couple) ? [THEMED_OPENING_ID as OpeningModel] : []),
  ...dcModelsFor(family).map((m) => m.id as OpeningModel),
];

/**
 * L'ouverture d'une page qui n'en a pas choisi : la première proposée que son
 * offre comprend. `null` quand il n'y en a aucune.
 */
function defaultOpening(
  couple: OpeningChoice,
  family: string | null | undefined,
  offer: OpeningOffer | undefined,
): OpeningModel | null {
  const all = candidates(couple, family);
  if (!offer) return all[0];
  return (
    all.find((m) => {
      const key = openingKey(m, couple.theme);
      return (
        isOpeningOn(offer.rules, key) &&
        (isPremium(offer.tier) || !isOpeningPremium(offer.rules, key))
      );
    }) ?? null
  );
}

/** Le modèle choisi par l'organisateur, s'il existe encore pour cette page. */
function chosenOpening(couple: OpeningChoice, family?: string | null): OpeningModel | null {
  const raw = couple.openingPageModel ?? "classique";
  if (isDcModelId(raw)) return dcAvailableFor(raw, family) ? (raw as OpeningModel) : null;
  // Le thème a pu changer depuis : une ouverture assortie n'existe que pour les thèmes redessinés.
  if (raw === THEMED_OPENING_ID) return themedOpeningFor(couple) ? raw : null;
  return legacyOpeningsAllowed(couple) ? openingModelMeta(raw).id : null;
}

/** L'organisateur essaie une ouverture que son offre ne comprend pas. */
export function triesPremiumOpening(
  couple: OpeningChoice,
  family: string | null | undefined,
  offer: OpeningOffer,
): boolean {
  if (couple.splashEnabled === false || isPremium(offer.tier)) return false;
  const chosen = chosenOpening(couple, family);
  return chosen != null && isOpeningPremium(offer.rules, openingKey(chosen, couple.theme));
}

/**
 * Le modèle réellement affiché, selon le thème et le type d'événement ; `null`
 * quand la page n'a droit à aucune ouverture. Une ouverture retirée reste sur
 * les pages qui l'ont choisie.
 */
export function effectiveOpeningModel(
  couple: OpeningChoice,
  family?: string | null,
  offer?: OpeningOffer,
): OpeningModel | null {
  return chosenOpening(couple, family) ?? defaultOpening(couple, family, offer);
}

/** L'ouverture telle que les invités la voient, une fois l'offre appliquée. */
export function publishedOpening(
  couple: OpeningChoice,
  family: string | null | undefined,
  offer: OpeningOffer,
): OpeningModel | null {
  return triesPremiumOpening(couple, family, offer)
    ? defaultOpening(couple, family, offer)
    : effectiveOpeningModel(couple, family, offer);
}

export interface ResolvedOpening {
  enabled: boolean;
  model: OpeningModel;
  effect: OpeningEffect;
  /** Couleur du modèle, déjà repliée sur la valeur par défaut du modèle. */
  color: string | null;
  /** Photo plein écran, commune à tous les modèles. */
  photoUrl: string | null;
  bgMode: "theme" | "color" | "image";
  bgColor: string | null;
  kicker: string | null;
  tapLabel: string | null;
  showDate: boolean;
  quote: string | null;
  textTone: "auto" | "light" | "dark";
}

export function resolveOpening(
  couple: OpeningCouple,
  family?: string | null,
  offer?: OpeningOffer,
): ResolvedOpening {
  const found = effectiveOpeningModel(couple, family, offer);
  const model = found ?? candidates(couple, family)[0];
  const meta = openingModelMeta(model);
  const config = couple.openingPageConfig ?? {};

  return {
    enabled: found != null && couple.splashEnabled !== false,
    model: meta.id,
    // Les modèles des maquettes ont leur propre animation, ouverte d'un toucher.
    effect: meta.designed
      ? "tap"
      : ((couple.openingPageEffect as OpeningEffect) ?? meta.defaultEffect),
    color: config.color || meta.defaultColor || null,
    photoUrl: config.photoUrl || couple.splashBgImageUrl || couple.heroImageUrl || null,
    bgMode: couple.splashBgMode ?? "theme",
    bgColor: couple.splashBgColor ?? null,
    kicker: couple.splashKicker ?? null,
    tapLabel: couple.splashTapLabel ?? null,
    showDate: couple.splashShowDate !== false,
    quote: config.quote ?? null,
    textTone: config.textTone ?? "auto",
  };
}

export type OpeningChange = Partial<{
  enabled: boolean;
  model: OpeningModel;
  effect: OpeningEffect;
  color: string;
  photoUrl: string | null;
  bgMode: "theme" | "color" | "image";
  bgColor: string;
  kicker: string;
  tapLabel: string;
  showDate: boolean;
  quote: string;
  textTone: "auto" | "light" | "dark";
}>;

/**
 * Traduit un changement de l'éditeur vers les champs de stockage. La photo est
 * écrite dans les deux générations : le JSON fait autorité, la colonne reste
 * juste — sans quoi retirer une photo ferait réapparaître l'ancienne par repli.
 */
export function openingPatch(couple: OpeningCouple, change: OpeningChange): Partial<Couple> {
  const patch: Partial<Couple> = {};
  const config = { ...(couple.openingPageConfig ?? {}) };
  let configTouched = false;

  if (change.enabled !== undefined) patch.splashEnabled = change.enabled;
  if (change.model !== undefined) {
    patch.openingPageModel = change.model;
    // Chaque modèle a le geste pour lequel il a été dessiné.
    patch.openingPageEffect = change.effect ?? openingModelMeta(change.model).defaultEffect;
  } else if (change.effect !== undefined) {
    patch.openingPageEffect = change.effect;
  }
  if (change.bgMode !== undefined) patch.splashBgMode = change.bgMode;
  if (change.bgColor !== undefined) patch.splashBgColor = change.bgColor;
  if (change.kicker !== undefined) patch.splashKicker = change.kicker;
  if (change.tapLabel !== undefined) patch.splashTapLabel = change.tapLabel;
  if (change.showDate !== undefined) patch.splashShowDate = change.showDate;

  if (change.photoUrl !== undefined) {
    config.photoUrl = change.photoUrl;
    configTouched = true;
    patch.splashBgImageUrl = change.photoUrl;
    // Seul le modèle classique peut afficher autre chose que la photo : lui
    // seul a besoin de basculer son mode de fond quand on en ajoute une.
    const model = change.model ?? couple.openingPageModel ?? "classique";
    if (model === "classique" && change.photoUrl) patch.splashBgMode = "image";
  }

  if (change.color !== undefined) {
    config.color = change.color;
    configTouched = true;
  }
  if (change.quote !== undefined) {
    config.quote = change.quote;
    configTouched = true;
  }
  if (change.textTone !== undefined) {
    config.textTone = change.textTone;
    configTouched = true;
  }

  if (configTouched) patch.openingPageConfig = config;
  return patch;
}

/**
 * Ce que la galerie de l'éditeur propose : l'ouverture assortie au thème, les
 * modèles du type d'événement (Standard d'abord), puis, pour une page publiée
 * qui affiche encore un ancien modèle, les anciens. Une ouverture retirée par
 * l'administration n'apparaît que si la page l'a déjà choisie.
 */
export function openingGallery(
  couple: OpeningChoice,
  family: string | null | undefined,
  offer: OpeningOffer,
) {
  const chosen = chosenOpening(couple, family);
  const designed = candidates(couple, family)
    .map((id) => {
      const key = openingKey(id, couple.theme);
      return {
        ...openingModelMeta(id),
        on: isOpeningOn(offer.rules, key) || id === chosen,
        premium: isOpeningPremium(offer.rules, key),
      };
    })
    .filter((m) => m.on);
  return {
    // Le tri est stable : l'ordre du catalogue reste à l'intérieur de chaque offre.
    designed: designed.sort(
      (a, b) =>
        Number(b.id === THEMED_OPENING_ID) - Number(a.id === THEMED_OPENING_ID) ||
        Number(a.premium) - Number(b.premium),
    ),
    legacy: legacyOpeningsAllowed(couple) ? OPENING_MODELS : [],
  };
}
