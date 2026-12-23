/** Une page d'ouverture issue des maquettes Claude Design (voir scripts/convert-dc-opening.mjs). */
export interface DcVariant {
  /** La couverture, avec {{d.clé}} à remplir. */
  html: string;
  /** Les valeurs d'exemple de chaque clé affichée. */
  sample: Record<string, string>;
  /** La date (et l'heure) que décrivent les valeurs d'exemple. */
  sampleISO: string;
  /** Photo d'exemple, montrée seulement dans les aperçus. */
  photo: string;
}

export interface DcModel {
  id: string;
  css: string;
  fonts: string[];
  /** Couleur des bandes latérales quand l'écran est plus large que la maquette. */
  bg: string;
  /** Durée de l'animation d'ouverture, délais compris. */
  openMs: number;
  sty: { closed: Record<string, string>; open: Record<string, string> };
  photos: Record<string, string>;
  variants: Record<string, DcVariant>;
}

export interface DcCatalogEntry {
  id: string;
  label: string;
  /** « _ » pour un modèle sans variante, sinon ann/bap ou ent/gala. */
  variants: string[];
  /** La couverture affiche une photo. */
  photo: boolean;
  keys: string[];
  load: () => Promise<{ default: DcModel }>;
}
