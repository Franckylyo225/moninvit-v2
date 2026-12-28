import type { ComponentType } from "react";
import type { TemplateId, ThemeId } from "@/lib/wedding-store";
import { importAgain } from "@/lib/import-again";
import type { TemplateProps } from "./types";
import { V2_LOADERS } from "./v2";

type Template = ComponentType<TemplateProps>;
type Load = () => Promise<Template>;

// Les cinq gabarits de base de la page de démonstration `/invitation`.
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

// Tous les thèmes ont leur propre module (v2/) ; un identifiant inconnu prend
// le thème par défaut.
function loaderFor(theme: ThemeId): Load {
  return V2_LOADERS[theme] ?? V2_LOADERS["rose-elegance"]!;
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
