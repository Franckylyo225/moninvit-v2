import type { ComponentType } from "react";
import type { TemplateId, ThemeId } from "@/lib/wedding-store";
import { importAgain } from "@/lib/import-again";
import { templateForTheme } from "@/lib/wedding-theme";
import type { TemplateProps } from "./types";
import { V2_LOADERS } from "./v2";

type Template = ComponentType<TemplateProps>;
type Load = () => Promise<Template>;

// Un fichier par gabarit, téléchargé seulement quand une page l'utilise. Une
// seule fonction par gabarit : deux thèmes qui le partagent ne le chargent qu'une fois.
const loadTerracotta: Load = () =>
  importAgain(() => import("./terracotta")).then((m) => m.TerracottaTemplate);
const loadNoirMinimal: Load = () =>
  importAgain(() => import("./noir-minimal")).then((m) => m.NoirMinimalTemplate);
const loadBotaniqueDore: Load = () =>
  importAgain(() => import("./botanique-dore")).then((m) => m.BotaniqueDoreTemplate);
const loadTropical: Load = () =>
  importAgain(() => import("./tropical")).then((m) => m.TropicalTemplate);
const loadArtDeco: Load = () =>
  importAgain(() => import("./art-deco")).then((m) => m.ArtDecoTemplate);
const loadRoseElegance: Load = () =>
  importAgain(() => import("./rose-elegance")).then((m) => m.RoseEleganceTemplate);
const loadIvoireEpure: Load = () =>
  importAgain(() => import("./ivoire-epure")).then((m) => m.IvoireEpureTemplate);
const loadOrAntique: Load = () =>
  importAgain(() => import("./or-antique")).then((m) => m.OrAntiqueTemplate);
const loadVertSauge: Load = () =>
  importAgain(() => import("./vert-sauge")).then((m) => m.VertSaugeTemplate);
const loadJardinSauvage: Load = () =>
  importAgain(() => import("./jardin-sauvage")).then((m) => m.JardinSauvageTemplate);
const loadTerracottaBoheme: Load = () =>
  importAgain(() => import("./terracotta-boheme")).then((m) => m.TerracottaBohemeTemplate);
const loadWaxDore: Load = () =>
  importAgain(() => import("./wax-dore")).then((m) => m.WaxDoreTemplate);
const loadKenteRoyal: Load = () =>
  importAgain(() => import("./kente-royal")).then((m) => m.KenteRoyalTemplate);
const loadSahelDore: Load = () =>
  importAgain(() => import("./sahel-dore")).then((m) => m.SahelDoreTemplate);
const loadBleuNuit: Load = () =>
  importAgain(() => import("./bleu-nuit")).then((m) => m.BleuNuitTemplate);
const loadBilletEnvol: Load = () =>
  importAgain(() => import("./billet-envol")).then((m) => m.BilletEnvolTemplate);
const loadMonochrome: Load = () =>
  importAgain(() => import("./monochrome")).then((m) => m.MonochromeTemplate);
const loadAquarelle: Load = () =>
  importAgain(() => import("./aquarelle")).then((m) => m.AquarelleTemplate);
const loadConfetti: Load = () =>
  importAgain(() => import("./confetti")).then((m) => m.ConfettiTemplate);
const loadPapierKraft: Load = () =>
  importAgain(() => import("./papier-kraft")).then((m) => m.PapierKraftTemplate);
const loadOrnate: Load = () => importAgain(() => import("./ornate")).then((m) => m.OrnateTemplate);

const templateLoaders: Record<TemplateId, Load> = {
  terracotta: loadTerracotta,
  "noir-minimal": loadNoirMinimal,
  "botanique-dore": loadBotaniqueDore,
  tropical: loadTropical,
  "art-deco": loadArtDeco,
};

export const templateRsvpTone: Record<TemplateId, "warm" | "dark" | "gold" | "tropical" | "deco"> =
  {
    terracotta: "warm",
    "noir-minimal": "dark",
    "botanique-dore": "gold",
    tropical: "tropical",
    "art-deco": "deco",
  };

/**
 * Phase 3: some themes have dedicated designs and bypass the template
 * mapping in wedding-theme.ts. Any theme absent here still resolves via
 * the Phase-2 fallback (templateForTheme). Add a theme here as soon as
 * its dedicated component ships.
 */
const themeLoaders: Partial<Record<ThemeId, Load>> = {
  "rose-elegance": loadRoseElegance,
  "ivoire-epure": loadIvoireEpure,
  "or-antique": loadOrAntique,
  "vert-sauge": loadVertSauge,
  "jardin-sauvage": loadJardinSauvage,
  "terracotta-boheme": loadTerracottaBoheme,
  "wax-dore": loadWaxDore,
  "kente-royal": loadKenteRoyal,
  "sahel-dore": loadSahelDore,
  "bleu-nuit": loadBleuNuit,
  manuscrit: loadBilletEnvol,
  monochrome: loadMonochrome,
  aquarelle: loadAquarelle,
  confetti: loadConfetti,
  "papier-kraft": loadPapierKraft,
  // Familles africaine & orientale : gabarit ornemental piloté par theme-decor.ts
  "indigo-adinkra": loadOrnate,
  "kente-souverain": loadOrnate,
  "bogolan-bordeaux": loadOrnate,
  "wax-ivoire": loadOrnate,
  "nuit-ebene": loadOrnate,
  "zellige-emeraude": loadOrnate,
  "mashrabiya-sable": loadOrnate,
  "arabesque-bordeaux": loadOrnate,
  "nacre-girih": loadOrnate,
  "calligraphie-nuit": loadOrnate,
  // Botanique / Illustré (nouveaux) : réutilisent un gabarit existant avec une nouvelle palette,
  // comme le fait déjà le gabarit ornemental pour les 10 thèmes africain/oriental ci-dessus.
  "mangrove-emeraude": loadVertSauge,
  "frangipanier-blush": loadJardinSauvage,
  bougainvillier: loadTerracottaBoheme,
  "encre-aquarelle": loadAquarelle,
  "carnaval-dore": loadConfetti,
};

function loaderFor(theme: ThemeId): Load {
  return V2_LOADERS[theme] ?? themeLoaders[theme] ?? templateLoaders[templateForTheme(theme)];
}

/** Le thème d'un des cinq gabarits de base (page de démonstration `/invitation`). */
export function loadBaseTemplate(id: TemplateId): Promise<Template> {
  return fetchTemplate(templateLoaders[id]);
}
export function loadedBaseTemplate(id: TemplateId): Template | undefined {
  return ready.get(templateLoaders[id]);
}

const ready = new Map<Load, Template>();
const pending = new Map<Load, Promise<Template>>();

function fetchTemplate(load: Load): Promise<Template> {
  const done = ready.get(load);
  if (done) return Promise.resolve(done);
  let p = pending.get(load);
  if (!p) {
    p = load()
      .then((t) => {
        ready.set(load, t);
        return t;
      })
      // Un échec (connexion coupée) n'est pas gardé : le suivant réessaie.
      .finally(() => pending.delete(load));
    pending.set(load, p);
  }
  return p;
}

/** Télécharge le gabarit d'un thème ; immédiat s'il l'est déjà. */
export function loadTemplate(theme: ThemeId): Promise<Template> {
  return fetchTemplate(loaderFor(theme));
}

/** Le gabarit s'il est déjà téléchargé (rendu serveur, première image dans le navigateur). */
export function loadedTemplate(theme: ThemeId): Template | undefined {
  return ready.get(loaderFor(theme));
}
