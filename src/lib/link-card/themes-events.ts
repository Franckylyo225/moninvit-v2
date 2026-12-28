import { EVENT_THEME_DEFS, type EventThemeId } from "../themes-events";
import type { CardTheme, DecorKind, FrameKind } from "./themes";

/**
 * Les cartes de lien des thèmes hors mariage. Les couleurs viennent de la fiche
 * du thème ; ici, la police du titre (la plus proche parmi celles de la carte),
 * la forme de la photo et le décor.
 */
const LOOK: Record<EventThemeId, [string, FrameKind, DecorKind]> = {
  "anniv-affiche": ["bebas", "square", "none"],
  "anniv-verticale": ["jakarta-xb", "square", "none"],
  "anniv-studio": ["instrument-i", "square", "none"],
  "anniv-rose": ["dmserif", "square", "none"],
  "anniv-citron": ["jakarta-xb", "square", "none"],
  "anniv-cobalt": ["unbounded", "square", "none"],
  "anniv-chiffre": ["bebas", "square", "none"],
  "anniv-couverture": ["bodoni", "fade", "none"],
  "anniv-triptyque": ["syne", "square", "none"],
  "anniv-duotone": ["abril", "fade", "none"],
  "anniv-grand-soir": ["vibes", "fade", "none"],
  "anniv-contour": ["abril", "square", "none"],
  "bapteme-plein-ciel": ["cormorant-i", "fade", "none"],
  "bapteme-voile": ["pinyon", "square", "none"],
  "bapteme-prenom": ["bodoni", "square", "none"],
  "bapteme-faire-part": ["italiana", "square", "none"],
  "bapteme-miel": ["fraunces", "square", "none"],
  "bapteme-argile": ["gilda", "square", "none"],
  "bapteme-clair-obscur": ["allura", "fade", "none"],
  "bapteme-voute": ["cormorant", "arch", "none"],
  "bapteme-nuit-douce": ["playfair-i", "square", "none"],
  "bapteme-a-la-une": ["playfair", "fade", "none"],
  "bapteme-organza": ["instrument-i", "square", "none"],
  "bapteme-sauge": ["marcellus", "square", "none"],
  "entreprise-signature": ["jakarta-xb", "square", "none"],
  "entreprise-editorial": ["caslon", "square", "none"],
  "entreprise-minuit": ["figtree", "fade", "none"],
  "entreprise-grille": ["inter-xb", "square", "none"],
  "entreprise-sable": ["caslon", "square", "none"],
  "entreprise-ardoise": ["outfit", "square", "none"],
  "entreprise-grand-format": ["manrope", "fade", "none"],
  "entreprise-maison": ["cormorant", "square", "none"],
  "entreprise-protocole": ["caslon", "square", "corners"],
  "entreprise-sommet": ["grotesk", "fade", "none"],
  "entreprise-rapport": ["gilda", "square", "none"],
  "entreprise-atrium": ["outfit", "square", "none"],
  "gala-smoking": ["bodoni", "square", "none"],
  "gala-ivoire": ["italiana", "square", "none"],
  "gala-grenat": ["playfair-i", "square", "none"],
  "gala-titre": ["bebas", "square", "none"],
  "gala-heure-bleue": ["marcellus", "fade", "none"],
  "gala-champagne": ["cormorant", "square", "none"],
  "gala-plein-feu": ["bodoni", "fade", "none"],
  "gala-cinema": ["cinzel", "fade", "none"],
  "gala-reflet": ["italiana", "square", "none"],
  "gala-velours": ["cormorant-i", "square", "none"],
  "gala-lignes-or": ["marcellus", "square", "corners"],
  "gala-decale": ["dmserif", "square", "none"],
  "hommage-ivoire": ["cormorant", "arch", "none"],
  "hommage-ardoise": ["gilda", "circle", "none"],
  "hommage-brume": ["caslon-d", "fade", "none"],
  "hommage-encre": ["playfair", "square", "none"],
  "hommage-sepia": ["caslon-d", "arch", "none"],
  "hommage-olive": ["marcellus", "square", "none"],
  "hommage-pleine-lumiere": ["italiana", "fade", "none"],
  "hommage-grand-portrait": ["cormorant", "fade", "none"],
  "hommage-deux-dates": ["gilda", "arch", "none"],
  "hommage-medaillon": ["cormorant-i", "circle", "none"],
  "hommage-aube": ["fraunces", "arch", "none"],
  "hommage-recueil": ["playfair-i", "square", "none"],
};

const FLAT: Record<string, string> = {
  "anniv-cobalt": "#FFD9E4",
  "gala-grenat": "#F3CDB9",
  "hommage-olive": "#E6DFC4",
  "bapteme-argile": "#FBE0D2",
  "bapteme-sauge": "#F1E6CC",
  "entreprise-maison": "#DCC38F",
  "entreprise-rapport": "#E8C6B2",
};

export function eventCardTheme(theme: string | null | undefined): CardTheme | null {
  if (!theme || !Object.hasOwn(LOOK, theme)) return null;
  const d = EVENT_THEME_DEFS[theme as EventThemeId];
  const [nameFont, frame, decor] = LOOK[theme as EventThemeId];
  // Ces thèmes portent leur couleur en aplat : la carte aussi.
  const flat = FLAT[theme];
  if (flat)
    return {
      bg: d.defaultAccent,
      name: "#FFFFFF",
      accent: flat,
      sub: "#FFFFFF",
      nameFont,
      kickerFont: "jakarta",
      frame,
      decor,
    };
  return {
    bg: d.defaultBgHex,
    name: d.defaultText,
    accent: d.defaultAccent,
    sub: d.defaultText,
    nameFont,
    kickerFont: "jakarta",
    frame,
    decor,
  };
}
