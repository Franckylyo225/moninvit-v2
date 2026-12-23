import type { Couple } from "@/lib/wedding-store";
import { dcAvailableFor, dcDefaultFor, dcModelsFor, isDcModelId } from "./dc/families";
import { OPENING_MODELS, openingModelMeta, type OpeningEffect, type OpeningModel } from "./types";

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
>;

/**
 * Mise en ligne des pages d'ouverture des maquettes. Une page publiée avant
 * cette date garde son ancien modèle tant qu'elle ne le change pas ; partout
 * ailleurs, un ancien modèle (y compris « classique », la valeur par défaut
 * en base) devient le modèle par défaut du type d'événement.
 */
export const LEGACY_OPENING_CUTOFF = "2026-12-24T00:00:00Z";

/** Cette page affiche encore un ancien modèle et peut en changer pour un autre ancien. */
export function legacyOpeningsAllowed(couple: OpeningCouple): boolean {
  const raw = couple.openingPageModel ?? "classique";
  if (isDcModelId(raw) || !couple.isPublished || !couple.publishedAt) return false;
  const at = Date.parse(couple.publishedAt);
  return Number.isFinite(at) && at < Date.parse(LEGACY_OPENING_CUTOFF);
}

/** Le modèle réellement affiché, selon le type d'événement. */
export function effectiveOpeningModel(couple: OpeningCouple, family?: string | null): OpeningModel {
  const raw = couple.openingPageModel ?? "classique";
  if (isDcModelId(raw))
    return (dcAvailableFor(raw, family) ? raw : dcDefaultFor(family)) as OpeningModel;
  if (legacyOpeningsAllowed(couple)) return openingModelMeta(raw).id;
  return dcDefaultFor(family) as OpeningModel;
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

export function resolveOpening(couple: OpeningCouple, family?: string | null): ResolvedOpening {
  const model = effectiveOpeningModel(couple, family);
  const meta = openingModelMeta(model);
  const config = couple.openingPageConfig ?? {};

  return {
    enabled: couple.splashEnabled !== false,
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
 * Ce que la galerie de l'éditeur propose : les modèles du type d'événement,
 * puis, pour une page publiée qui affiche encore un ancien modèle, les anciens.
 */
export function openingGallery(couple: OpeningCouple, family?: string | null) {
  return {
    designed: dcModelsFor(family).map((m) => openingModelMeta(m.id)),
    legacy: legacyOpeningsAllowed(couple) ? OPENING_MODELS : [],
  };
}
