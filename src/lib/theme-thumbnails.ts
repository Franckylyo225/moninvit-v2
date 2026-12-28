import type { ThemeId } from "@/lib/wedding-store";
import { V2_THEME_IDS } from "@/lib/themes-v2";

/**
 * Vignettes des thèmes : captures de /theme-thumb/:slug enregistrées dans
 * public/images/theme-thumbs par scripts/capture-theme-thumbs.mjs. À refaire
 * quand le haut de page d'un thème change.
 */
export const THEME_THUMBNAIL_URL = Object.fromEntries(
  V2_THEME_IDS.map((id) => [id, `/images/theme-thumbs/${id}.webp`]),
) as Partial<Record<ThemeId, string>>;
