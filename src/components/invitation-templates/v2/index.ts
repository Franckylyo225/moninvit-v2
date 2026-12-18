// Thèmes V2 : un gabarit par maquette, générés dans ./themes (voir scripts/convert-dc-theme.mjs).
import type { ComponentType } from "react";
import type { TemplateProps } from "../types";
import { createV2Template, type V2Family, type V2ThemeModule } from "./runtime";
import { V2_EXTRAS } from "./extras";
import * as bordeaux from "./themes/bordeaux";
import * as citronVert from "./themes/citron-vert";
import * as filDesAnnees from "./themes/fil-des-annees";
import * as foret from "./themes/foret";
import * as grace from "./themes/grace";
import * as hibiscus from "./themes/hibiscus";
import * as hublot from "./themes/hublot";
import * as lagune from "./themes/lagune";
import * as lumiere from "./themes/lumiere";
import * as monochromeEdito from "./themes/monochrome-edito";
import * as monogramme from "./themes/monogramme";
import * as orangeVif from "./themes/orange-vif";
import * as organique from "./themes/organique";
import * as pruneVelours from "./themes/prune-velours";
import * as roseCinema from "./themes/rose-cinema";
import * as roseEleganceRemix from "./themes/rose-elegance-remix";
import * as summitBleu from "./themes/summit-bleu";
import * as vague from "./themes/vague";
import * as waxBogolan from "./themes/wax-bogolan";
import * as waxKorhogo from "./themes/wax-korhogo";
import * as waxRoyal from "./themes/wax-royal";
import * as waxSoleils from "./themes/wax-soleils";

const MODULES: Array<[V2ThemeModule, V2Family]> = [
  [bordeaux as unknown as V2ThemeModule, "mariage"],
  [citronVert as unknown as V2ThemeModule, "entreprise"],
  [filDesAnnees as unknown as V2ThemeModule, "mariage"],
  [foret as unknown as V2ThemeModule, "mariage"],
  [grace as unknown as V2ThemeModule, "mariage"],
  [hibiscus as unknown as V2ThemeModule, "mariage"],
  [hublot as unknown as V2ThemeModule, "mariage"],
  [lagune as unknown as V2ThemeModule, "mariage"],
  [lumiere as unknown as V2ThemeModule, "entreprise"],
  [monochromeEdito as unknown as V2ThemeModule, "mariage"],
  [monogramme as unknown as V2ThemeModule, "mariage"],
  [orangeVif as unknown as V2ThemeModule, "entreprise"],
  [organique as unknown as V2ThemeModule, "entreprise"],
  [pruneVelours as unknown as V2ThemeModule, "entreprise"],
  [roseCinema as unknown as V2ThemeModule, "mariage"],
  [roseEleganceRemix as unknown as V2ThemeModule, "mariage"],
  [summitBleu as unknown as V2ThemeModule, "entreprise"],
  [vague as unknown as V2ThemeModule, "mariage"],
  [waxBogolan as unknown as V2ThemeModule, "mariage"],
  [waxKorhogo as unknown as V2ThemeModule, "mariage"],
  [waxRoyal as unknown as V2ThemeModule, "mariage"],
  [waxSoleils as unknown as V2ThemeModule, "mariage"],
];

export const V2_TEMPLATES: Record<string, ComponentType<TemplateProps>> = Object.fromEntries(
  MODULES.map(([m, family]) => [m.slug, createV2Template(m, family, V2_EXTRAS[m.slug])]),
);
