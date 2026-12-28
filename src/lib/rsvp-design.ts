import type { ThemeId } from "./wedding-store";
import { readableOn } from "./v2-style";
import { isV2Theme, V2_THEME_DEFS, type V2ThemeId } from "./themes-v2";

/**
 * Design tokens for the public RSVP form, keyed by theme.
 * Every theme gets a bespoke palette + typography + ornament so the RSVP
 * section reads as a natural extension of the invitation, not a generic card.
 * Callers use `resolveRsvpDesign(theme)`; unknown themes fall back to a
 * neutral warm design.
 */

export type OrnamentKind =
  | "flourish"
  | "dots"
  | "stripes"
  | "wax"
  | "kente"
  | "arch"
  | "confetti"
  | "watercolor"
  | "stamp"
  | "brutal"
  | "diamond"
  | "leaf";

export interface RsvpDesign {
  // Palette
  bg: string;
  surface: string;
  ink: string;
  mutedInk: string;
  accent: string;
  accentInk: string;
  border: string;
  inputBg: string;
  inputBorder: string;
  inputInk: string;
  placeholderInk: string;
  // Typography
  headingFont: string;
  bodyFont: string;
  eyebrowFont: string;
  headingItalic: boolean;
  // Shape
  wrapperRadius: string; // tailwind class (rounded-*)
  modalRadius: string;
  fieldRadius: string; // for inputs/buttons
  chipRadius: string;
  border1: string; // tailwind border width class
  // Ornament
  ornament: OrnamentKind;
  eyebrow: string;
}

/**
 * Utility – wrap a hex color with alpha.
 * Accepts #rrggbb or #rrggbbaa, returns #rrggbbaa (0-255).
 */
function alpha(hex: string, a: number): string {
  const clean = hex.replace("#", "").slice(0, 6);
  const aa = Math.max(0, Math.min(255, Math.round(a * 255)))
    .toString(16)
    .padStart(2, "0");
  return `#${clean}${aa}`;
}

/** La fenêtre de réponse reprend la couleur et la police du thème. */
function v2Design(theme: V2ThemeId): RsvpDesign {
  const t = V2_THEME_DEFS[theme];
  const accent = t.defaultAccent || "#16110F";
  const ink = t.defaultText || "#1A1A1A";
  const body = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  return {
    bg: t.defaultBgHex || "#F6F3EF",
    surface: t.defaultBgHex || "#FFFFFF",
    ink,
    mutedInk: alpha(ink, 0.72),
    accent,
    accentInk: readableOn(accent),
    border: alpha(accent, 0.22),
    inputBg: "#ffffff",
    inputBorder: alpha(accent, 0.3),
    inputInk: ink,
    placeholderInk: alpha(ink, 0.45),
    headingFont: t.fontHeading,
    bodyFont: body,
    eyebrowFont: body,
    headingItalic: false,
    wrapperRadius: "rounded-3xl",
    modalRadius: "rounded-t-3xl sm:rounded-3xl",
    fieldRadius: "rounded-full",
    chipRadius: "rounded-full",
    border1: "border",
    ornament: "diamond",
    eyebrow: "Votre réponse",
  };
}

export function resolveRsvpDesign(theme: ThemeId | undefined | null): RsvpDesign {
  return v2Design(theme && isV2Theme(theme) ? theme : "rose-elegance");
}
