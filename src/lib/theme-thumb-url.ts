/** Empreinte de chaque vignette, calculée au build (voir vite.config.ts). */
declare const __THEME_THUMBS__: Record<string, string> | undefined;
const VERSIONS = typeof __THEME_THUMBS__ === "undefined" ? {} : __THEME_THUMBS__;

/**
 * Adresse de la vignette d'un thème. Les navigateurs gardent les images une
 * semaine : l'empreinte change avec l'image, et la nouvelle s'affiche aussitôt.
 */
export function themeThumbUrl(id: string) {
  const v = VERSIONS[id];
  return `/images/theme-thumbs/${id}.webp${v ? `?v=${v}` : ""}`;
}
