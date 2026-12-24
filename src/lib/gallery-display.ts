/**
 * Les trois affichages de la galerie photo.
 *
 * - `fade` : une grande photo, remplacée par la suivante en fondu ;
 * - `grid` : une mosaïque, une grande photo et deux petites empilées ;
 * - `portrait` : une rangée de photos en portrait qui défile.
 *
 * `marquee` est l'ancien défilement sur deux lignes : les pages qui l'avaient
 * choisi passent au défilement portrait, sans rien à refaire.
 */
export const GALLERY_DISPLAYS = ["fade", "grid", "portrait"] as const;
export type GalleryDisplay = (typeof GALLERY_DISPLAYS)[number];

export function normalizeGalleryDisplay(v: unknown): GalleryDisplay {
  if (v === "fade" || v === "portrait") return v;
  if (v === "marquee") return "portrait";
  return "grid";
}
