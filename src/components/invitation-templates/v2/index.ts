// Thèmes V2 : un gabarit par maquette, générés dans ./themes (voir scripts/convert-dc-theme.mjs).
// Chaque thème est un fichier à part, téléchargé seulement quand une page l'utilise.
import type { ComponentType } from "react";
import { importAgain } from "@/lib/import-again";
import type { TemplateProps } from "../types";
import type { V2Family, V2ThemeModule } from "./runtime";

const V2_THEMES: Record<string, [V2Family, () => Promise<unknown>]> = {
  bordeaux: ["mariage", () => import("./themes/bordeaux")],
  "citron-vert": ["entreprise", () => import("./themes/citron-vert")],
  "fil-des-annees": ["mariage", () => import("./themes/fil-des-annees")],
  foret: ["mariage", () => import("./themes/foret")],
  grace: ["mariage", () => import("./themes/grace")],
  hibiscus: ["mariage", () => import("./themes/hibiscus")],
  hublot: ["mariage", () => import("./themes/hublot")],
  lagune: ["mariage", () => import("./themes/lagune")],
  lumiere: ["entreprise", () => import("./themes/lumiere")],
  "monochrome-edito": ["mariage", () => import("./themes/monochrome-edito")],
  monogramme: ["mariage", () => import("./themes/monogramme")],
  "orange-vif": ["entreprise", () => import("./themes/orange-vif")],
  organique: ["entreprise", () => import("./themes/organique")],
  "prune-velours": ["entreprise", () => import("./themes/prune-velours")],
  "rose-cinema": ["mariage", () => import("./themes/rose-cinema")],
  "rose-elegance-remix": ["mariage", () => import("./themes/rose-elegance-remix")],
  "summit-bleu": ["entreprise", () => import("./themes/summit-bleu")],
  vague: ["mariage", () => import("./themes/vague")],
  "wax-bogolan": ["mariage", () => import("./themes/wax-bogolan")],
  "wax-korhogo": ["mariage", () => import("./themes/wax-korhogo")],
  "wax-royal": ["mariage", () => import("./themes/wax-royal")],
  "wax-soleils": ["mariage", () => import("./themes/wax-soleils")],
  "anniv-cadre-verre": ["anniversaire", () => import("./themes/anniv-cadre-verre")],
  "anniv-chiffres-photo": ["anniversaire", () => import("./themes/anniv-chiffres-photo")],
  "anniv-diner-marine": ["anniversaire", () => import("./themes/anniv-diner-marine")],
  "anniv-emeraude-or": ["anniversaire", () => import("./themes/anniv-emeraude-or")],
  "anniv-etoile-doree": ["anniversaire", () => import("./themes/anniv-etoile-doree")],
  "anniv-fete-carmin": ["anniversaire", () => import("./themes/anniv-fete-carmin")],
  "anniv-fleur-cobalt": ["anniversaire", () => import("./themes/anniv-fleur-cobalt")],
  "anniv-lys-bordeaux": ["anniversaire", () => import("./themes/anniv-lys-bordeaux")],
  "anniv-noeud-citron": ["anniversaire", () => import("./themes/anniv-noeud-citron")],
  "anniv-nuit-saphir": ["anniversaire", () => import("./themes/anniv-nuit-saphir")],
  "anniv-polaroid-menthe": ["anniversaire", () => import("./themes/anniv-polaroid-menthe")],
  "anniv-rouge-edito": ["anniversaire", () => import("./themes/anniv-rouge-edito")],
  "anniv-sceau-dore": ["anniversaire", () => import("./themes/anniv-sceau-dore")],
  "anniv-soie-rose": ["anniversaire", () => import("./themes/anniv-soie-rose")],
  "bapteme-menthe-douce": ["bapteme", () => import("./themes/bapteme-menthe-douce")],
  "bapteme-petite-etoile": ["bapteme", () => import("./themes/bapteme-petite-etoile")],
  "bapteme-ivoire-dore": ["bapteme", () => import("./themes/bapteme-ivoire-dore")],
  "bapteme-rose-poudre": ["bapteme", () => import("./themes/bapteme-rose-poudre")],
  "bapteme-sakina": ["bapteme", () => import("./themes/bapteme-sakina")],
  "bapteme-initiale": ["bapteme", () => import("./themes/bapteme-initiale")],
  "bapteme-etoile-doree": ["bapteme", () => import("./themes/bapteme-etoile-doree")],
  "bapteme-dejeuner-marine": ["bapteme", () => import("./themes/bapteme-dejeuner-marine")],
  "bapteme-cadre-verre": ["bapteme", () => import("./themes/bapteme-cadre-verre")],
  "hommage-ange-dore": ["hommage", () => import("./themes/hommage-ange-dore")],
  "hommage-arche-gravee": ["hommage", () => import("./themes/hommage-arche-gravee")],
  "hommage-lin-eucalyptus": ["hommage", () => import("./themes/hommage-lin-eucalyptus")],
  "hommage-couronne-verte": ["hommage", () => import("./themes/hommage-couronne-verte")],
  "hommage-roses-ivoire": ["hommage", () => import("./themes/hommage-roses-ivoire")],
  "hommage-arche-bleue": ["hommage", () => import("./themes/hommage-arche-bleue")],
  "hommage-colombe-lumiere": ["hommage", () => import("./themes/hommage-colombe-lumiere")],
  "hommage-lys-bougie": ["hommage", () => import("./themes/hommage-lys-bougie")],
  "hommage-medaillon-kente": ["hommage", () => import("./themes/hommage-medaillon-kente")],
  "hommage-diptyque-souvenir": ["hommage", () => import("./themes/hommage-diptyque-souvenir")],
  "brunch-terracotta": ["entreprise", () => import("./themes/brunch-terracotta")],
  "cocktail-mangue": ["entreprise", () => import("./themes/cocktail-mangue")],
  "cocktails-olive": ["entreprise", () => import("./themes/cocktails-olive")],
  "cuvee-sable": ["entreprise", () => import("./themes/cuvee-sable")],
  "table-emeraude": ["entreprise", () => import("./themes/table-emeraude")],
  "cadre-verre": ["mariage", () => import("./themes/cadre-verre")],
  nikah: ["mariage", () => import("./themes/nikah")],
  noor: ["mariage", () => import("./themes/noor")],
  orientale: ["mariage", () => import("./themes/orientale")],
};

export const V2_LOADERS: Record<string, () => Promise<ComponentType<TemplateProps>>> =
  Object.fromEntries(
    Object.entries(V2_THEMES).map(([slug, [family, load]]) => [
      slug,
      async () => {
        const [mod, { createV2Template }, { V2_EXTRAS }] = await Promise.all([
          importAgain(load),
          importAgain(() => import("./runtime")),
          importAgain(() => import("./extras")),
        ]);
        return createV2Template(mod as V2ThemeModule, family, V2_EXTRAS[slug]);
      },
    ]),
  );
