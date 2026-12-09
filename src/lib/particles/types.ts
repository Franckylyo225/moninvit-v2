export type ParticleSlug = "glitter" | "flowers" | "hearts" | "petals" | "bubbles" | "stars";

export type ParticleIntensity = "soft" | "normal" | "festive";
export type ParticleSize = "small" | "normal" | "large";
export type ParticleColorMode = "auto" | "bordeaux" | "gold" | "blush" | "sage" | "white";

/** Une particule. Toutes les mesures sont en pixels CSS, les vitesses en px par image à 60 i/s. */
export interface Particle {
  slug: ParticleSlug;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Rayon visuel. */
  size: number;
  color: string;
  /** Profondeur, de 0.45 (loin : petit, lent, pâle) à 1 (près). */
  z: number;
  /** Vitesse de chute (ou de montée) une fois freinée par l'air. */
  terminal: number;
  rotation: number;
  spin: number;
  /** Phases des oscillations : balancement, retournement, scintillement. */
  sway: number;
  swayFreq: number;
  swayAmp: number;
  flip: number;
  flipFreq: number;
  twinkle: number;
  /** Âge en images, et durée de vie (Infinity : vit jusqu'à sortir de l'écran). */
  age: number;
  life: number;
  /** Opacité de base, avant fondus. */
  alpha: number;
  /** Bulle qui éclate : images écoulées depuis l'éclatement. */
  popped?: number;
}

/** Comment un style bouge. Les valeurs sont des facteurs autour de 1. */
export interface ParticleMotion {
  /** Monte au lieu de tomber (bulles). */
  rising?: boolean;
  /** Ampleur du retournement en 3D (0 : aucun, 1 : tourne sur lui-même). */
  flip: number;
  /** Rotation dans le plan. */
  spin: number;
  /** Amplitude du balancement latéral. */
  sway: number;
  /** Penche dans le sens du balancement, comme une feuille (cœurs). */
  pendulum?: boolean;
  /** Intensité du scintillement (0 : aucun). */
  twinkle: number;
  /** Légèreté : plus c'est grand, plus la chute est lente. */
  lift: number;
  /** Éclate en fin de course (bulles). */
  pop?: boolean;
}

export interface ParticleStyle {
  slug: ParticleSlug;
  name: string;
  description: string;
  defaultColors: string[];
  motion: ParticleMotion;
  /** Dessine la forme centrée sur l'origine, pour un rayon `r`. */
  drawShape: (ctx: CanvasRenderingContext2D, r: number, color: string) => void;
}

export interface ParticleConfig {
  slug: ParticleSlug | null;
  intensity: ParticleIntensity;
  speed: number; // 0.5, 1, 2 …
  size: ParticleSize;
  colorMode: ParticleColorMode;
  accentColor: string;
  /** Métal du thème (filets, cadres). Sert aux paillettes et étoiles en mode auto. */
  ornamentColor?: string;
  /** Force soft mode & no loop for accessibility. */
  reducedMotion?: boolean;
}
