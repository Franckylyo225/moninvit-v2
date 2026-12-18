import type { ComponentType } from "react";
import type { TemplateId, ThemeId } from "@/lib/wedding-store";
import { templateForTheme } from "@/lib/wedding-theme";
import type { TemplateProps } from "./types";
import { TerracottaTemplate } from "./terracotta";
import { NoirMinimalTemplate } from "./noir-minimal";
import { BotaniqueDoreTemplate } from "./botanique-dore";
import { TropicalTemplate } from "./tropical";
import { ArtDecoTemplate } from "./art-deco";
import { RoseEleganceTemplate } from "./rose-elegance";
import { IvoireEpureTemplate } from "./ivoire-epure";
import { OrAntiqueTemplate } from "./or-antique";
import { VertSaugeTemplate } from "./vert-sauge";
import { JardinSauvageTemplate } from "./jardin-sauvage";
import { TerracottaBohemeTemplate } from "./terracotta-boheme";
import { WaxDoreTemplate } from "./wax-dore";
import { KenteRoyalTemplate } from "./kente-royal";
import { SahelDoreTemplate } from "./sahel-dore";
import { BleuNuitTemplate } from "./bleu-nuit";
import { BilletEnvolTemplate } from "./billet-envol";
import { MonochromeTemplate } from "./monochrome";
import { AquarelleTemplate } from "./aquarelle";
import { ConfettiTemplate } from "./confetti";
import { PapierKraftTemplate } from "./papier-kraft";
import { OrnateTemplate } from "./ornate";
import { V2_TEMPLATES } from "./v2";

export const templateComponents: Record<TemplateId, ComponentType<TemplateProps>> = {
  terracotta: TerracottaTemplate,
  "noir-minimal": NoirMinimalTemplate,
  "botanique-dore": BotaniqueDoreTemplate,
  tropical: TropicalTemplate,
  "art-deco": ArtDecoTemplate,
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
const themeComponents: Partial<Record<ThemeId, ComponentType<TemplateProps>>> = {
  "rose-elegance": RoseEleganceTemplate,
  "ivoire-epure": IvoireEpureTemplate,
  "or-antique": OrAntiqueTemplate,
  "vert-sauge": VertSaugeTemplate,
  "jardin-sauvage": JardinSauvageTemplate,
  "terracotta-boheme": TerracottaBohemeTemplate,
  "wax-dore": WaxDoreTemplate,
  "kente-royal": KenteRoyalTemplate,
  "sahel-dore": SahelDoreTemplate,
  "bleu-nuit": BleuNuitTemplate,
  manuscrit: BilletEnvolTemplate,
  monochrome: MonochromeTemplate,
  aquarelle: AquarelleTemplate,
  confetti: ConfettiTemplate,
  "papier-kraft": PapierKraftTemplate,
  // Familles africaine & orientale : gabarit ornemental piloté par theme-decor.ts
  "indigo-adinkra": OrnateTemplate,
  "kente-souverain": OrnateTemplate,
  "bogolan-bordeaux": OrnateTemplate,
  "wax-ivoire": OrnateTemplate,
  "nuit-ebene": OrnateTemplate,
  "zellige-emeraude": OrnateTemplate,
  "mashrabiya-sable": OrnateTemplate,
  "arabesque-bordeaux": OrnateTemplate,
  "nacre-girih": OrnateTemplate,
  "calligraphie-nuit": OrnateTemplate,
  // Botanique / Illustré (nouveaux) : réutilisent un gabarit existant avec une nouvelle palette,
  // comme le fait déjà le gabarit ornemental pour les 10 thèmes africain/oriental ci-dessus.
  "mangrove-emeraude": VertSaugeTemplate,
  "frangipanier-blush": JardinSauvageTemplate,
  bougainvillier: TerracottaBohemeTemplate,
  "encre-aquarelle": AquarelleTemplate,
  "carnaval-dore": ConfettiTemplate,
};

const themeRsvpTone: Partial<Record<ThemeId, "warm" | "dark" | "gold" | "tropical" | "deco">> = {
  "rose-elegance": "warm",
  "ivoire-epure": "dark",
  "or-antique": "deco",
  "vert-sauge": "gold",
  "jardin-sauvage": "gold",
  "terracotta-boheme": "warm",
  "wax-dore": "warm",
  "kente-royal": "deco",
  "sahel-dore": "gold",
  "bleu-nuit": "dark",
  manuscrit: "dark",
  monochrome: "dark",
  aquarelle: "warm",
  confetti: "tropical",
  "papier-kraft": "warm",
  "indigo-adinkra": "gold",
  "kente-souverain": "deco",
  "bogolan-bordeaux": "warm",
  "wax-ivoire": "gold",
  "nuit-ebene": "dark",
  "zellige-emeraude": "gold",
  "mashrabiya-sable": "warm",
  "arabesque-bordeaux": "deco",
  "nacre-girih": "gold",
  "calligraphie-nuit": "dark",
  // Same tone as the template they reuse.
  "mangrove-emeraude": "gold",
  "frangipanier-blush": "gold",
  bougainvillier: "warm",
  "encre-aquarelle": "warm",
  "carnaval-dore": "tropical",
};

export function componentForTheme(theme: ThemeId): ComponentType<TemplateProps> {
  return V2_TEMPLATES[theme] ?? themeComponents[theme] ?? templateComponents[templateForTheme(theme)];
}

export function rsvpToneForTheme(theme: ThemeId): "warm" | "dark" | "gold" | "tropical" | "deco" {
  return themeRsvpTone[theme] ?? templateRsvpTone[templateForTheme(theme)];
}
