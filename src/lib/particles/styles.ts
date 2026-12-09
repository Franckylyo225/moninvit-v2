import type { ParticleSlug, ParticleStyle } from "./types";

/* ---------------------------------------------------------------------------
 * Couleurs
 * ------------------------------------------------------------------------- */

function parseHex(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(hex.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mélange deux couleurs hexadécimales (t = 0 : a, t = 1 : b). */
export function mixHex(a: string, b: string, t: number): string {
  const ca = parseHex(a);
  const cb = parseHex(b);
  if (!ca || !cb) return a;
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** Luminance relative (0 : noir, 1 : blanc). */
export function luminance(hex: string): number {
  const c = parseHex(hex);
  if (!c) return 0.5;
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const GOLD = "#D4A94F";

const lighter = (c: string, t = 0.45) => mixHex(c, "#ffffff", t);
const darker = (c: string, t = 0.25) => mixHex(c, "#16110f", t);

/* ---------------------------------------------------------------------------
 * Formes — dessinées une fois dans une vignette, puis réutilisées
 * ------------------------------------------------------------------------- */

function sparkle(ctx: CanvasRenderingContext2D, r: number, color: string) {
  // Sequin en losange, facetté : un dégradé lui donne un reflet métallique.
  const g = ctx.createLinearGradient(-r * 0.6, -r, r * 0.6, r);
  g.addColorStop(0, lighter(color, 0.55));
  g.addColorStop(0.5, color);
  g.addColorStop(1, darker(color, 0.18));
  ctx.shadowColor = color;
  ctx.shadowBlur = r * 0.6;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.58, 0);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.58, 0);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  // Facette claire.
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.92);
  ctx.lineTo(r * 0.26, -r * 0.2);
  ctx.lineTo(0, -r * 0.05);
  ctx.lineTo(-r * 0.12, -r * 0.35);
  ctx.closePath();
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fill();
}

function flower(ctx: CanvasRenderingContext2D, r: number, color: string) {
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5);
    const g = ctx.createLinearGradient(0, 0, 0, -r);
    g.addColorStop(0, darker(color, 0.12));
    g.addColorStop(1, lighter(color, 0.35));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(r * 0.5, -r * 0.3, r * 0.42, -r * 0.95, 0, -r);
    ctx.bezierCurveTo(-r * 0.42, -r * 0.95, -r * 0.5, -r * 0.3, 0, 0);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
  const c = ctx.createRadialGradient(-r * 0.05, -r * 0.05, 0, 0, 0, r * 0.24);
  c.addColorStop(0, "#FBE7A8");
  c.addColorStop(1, "#D9A441");
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = c;
  ctx.fill();
}

function heart(ctx: CanvasRenderingContext2D, r: number, color: string) {
  const s = r / 8;
  ctx.save();
  ctx.scale(s, s);
  ctx.translate(0, 1.5);
  const g = ctx.createLinearGradient(-6, -8, 6, 4);
  g.addColorStop(0, lighter(color, 0.3));
  g.addColorStop(1, darker(color, 0.12));
  ctx.beginPath();
  ctx.moveTo(0, 5.2);
  ctx.bezierCurveTo(-10, -1, -8.6, -9.4, 0, -4.6);
  ctx.bezierCurveTo(8.6, -9.4, 10, -1, 0, 5.2);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-3.6, -4.4, 1.5, 2.4, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.42)";
  ctx.fill();
  ctx.restore();
}

function petal(ctx: CanvasRenderingContext2D, r: number, color: string) {
  // Pétale en goutte : base étroite, bout arrondi, nervure claire.
  const g = ctx.createLinearGradient(0, r, 0, -r);
  g.addColorStop(0, darker(color, 0.15));
  g.addColorStop(0.55, color);
  g.addColorStop(1, lighter(color, 0.35));
  ctx.beginPath();
  ctx.moveTo(0, r);
  ctx.bezierCurveTo(r * 0.75, r * 0.35, r * 0.62, -r * 0.85, 0, -r);
  ctx.bezierCurveTo(-r * 0.62, -r * 0.85, -r * 0.75, r * 0.35, 0, r);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, r * 0.85);
  ctx.quadraticCurveTo(r * 0.06, 0, 0, -r * 0.7);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = Math.max(0.8, r * 0.06);
  ctx.stroke();
}

function bubble(ctx: CanvasRenderingContext2D, r: number, raw: string) {
  const color = mixHex(raw, raw, 0); // toujours #rrggbb, pour y ajouter l'opacité
  // Film de savon : centre presque transparent, bord teinté, reflets irisés.
  const body = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r);
  body.addColorStop(0, "rgba(255,255,255,0.04)");
  body.addColorStop(0.8, `${lighter(color, 0.5)}55`);
  body.addColorStop(1, `${color}aa`);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = Math.max(0.8, r * 0.06);
  ctx.strokeStyle = `${color}99`;
  ctx.stroke();
  // Irisation : deux arcs colorés sur le bord.
  ctx.lineWidth = Math.max(0.8, r * 0.08);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.88, Math.PI * 0.15, Math.PI * 0.55);
  ctx.strokeStyle = "rgba(140,200,255,0.45)";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.88, Math.PI * 0.6, Math.PI * 0.85);
  ctx.strokeStyle = "rgba(255,170,220,0.4)";
  ctx.stroke();
  // Reflet de fenêtre.
  ctx.beginPath();
  ctx.ellipse(-r * 0.38, -r * 0.42, r * 0.22, r * 0.12, -0.8, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fill();
}

function star(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.shadowColor = color;
  ctx.shadowBlur = r * 0.9;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    const b = a + Math.PI / 5;
    const ox = Math.cos(a) * r;
    const oy = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(Math.cos(b) * r * 0.42, Math.sin(b) * r * 0.42);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, lighter(color, 0.6));
  g.addColorStop(1, color);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
}

/* ---------------------------------------------------------------------------
 * Styles
 * ------------------------------------------------------------------------- */

export const PARTICLE_STYLES: Record<ParticleSlug, ParticleStyle> = {
  glitter: {
    slug: "glitter",
    name: "Paillettes",
    description: "Sequins dorés qui scintillent en tournoyant",
    defaultColors: ["#C8973A", "#E8C873", "#993556", "#F3E3C3"],
    motion: { flip: 1, spin: 0.6, sway: 0.5, twinkle: 0.9, lift: 0.9 },
    drawShape: sparkle,
  },
  flowers: {
    slug: "flowers",
    name: "Fleurs",
    description: "Petites fleurs qui tournent doucement en tombant",
    defaultColors: ["#C97B93", "#E8B4C8", "#F6D9E3"],
    motion: { flip: 0.35, spin: 0.8, sway: 0.8, twinkle: 0, lift: 1.1 },
    drawShape: flower,
  },
  hearts: {
    slug: "hearts",
    name: "Cœurs",
    description: "Cœurs qui se balancent comme des feuilles",
    defaultColors: ["#993556", "#E8829A", "#F4B6C6", "#C8973A"],
    motion: { flip: 0.25, spin: 0, sway: 1.25, pendulum: true, twinkle: 0, lift: 1 },
    drawShape: heart,
  },
  petals: {
    slug: "petals",
    name: "Pétales",
    description: "Pétales qui virevoltent et se retournent",
    defaultColors: ["#C97B93", "#E8B4C8", "#F6D9E3", "#993556"],
    motion: { flip: 1, spin: 1, sway: 1.1, twinkle: 0, lift: 1.25 },
    drawShape: petal,
  },
  bubbles: {
    slug: "bubbles",
    name: "Bulles",
    description: "Bulles irisées qui montent et éclatent",
    defaultColors: ["#993556", "#C8973A", "#7A9E7E", "#5B7DB1"],
    motion: { rising: true, flip: 0, spin: 0, sway: 0.7, twinkle: 0, lift: 1, pop: true },
    drawShape: bubble,
  },
  stars: {
    slug: "stars",
    name: "Étoiles",
    description: "Étoiles lumineuses qui scintillent",
    defaultColors: ["#C8973A", "#E8C873", "#F3E3C3", "#993556"],
    motion: { flip: 0.2, spin: 0.35, sway: 0.4, twinkle: 1, lift: 1.15 },
    drawShape: star,
  },
};

export const PARTICLE_STYLE_LIST: ParticleStyle[] = [
  PARTICLE_STYLES.glitter,
  PARTICLE_STYLES.flowers,
  PARTICLE_STYLES.hearts,
  PARTICLE_STYLES.petals,
  PARTICLE_STYLES.bubbles,
  PARTICLE_STYLES.stars,
];

export const COLOR_MODE_MAP: Record<string, string> = {
  bordeaux: "#993556",
  gold: "#C8973A",
  blush: "#F4C9D6",
  sage: "#7A8471",
  white: "#FFFFFF",
};

/**
 * Couleurs en mode « Auto » : tirées du thème plutôt que fixes, pour que les
 * particules s'accordent à la page. Métal pour ce qui brille, accent et ses
 * teintes pour le reste.
 */
export function autoColors(slug: ParticleSlug, accent: string, ornament: string): string[] {
  switch (slug) {
    case "glitter":
    case "stars":
      // Le métal du thème, mais toujours une part d'or : sans lui, un thème
      // aux filets sauge ou gris donnerait des paillettes ternes.
      return [ornament, mixHex(ornament, GOLD, 0.6), GOLD, lighter(GOLD, 0.45), accent];
    case "bubbles":
      return [accent, ornament, mixHex(accent, "#5B7DB1", 0.5)];
    default: {
      // L'accent, adouci par la teinte naturelle du style (rose pour les
      // cœurs et les fleurs) : un accent sauge ne donne pas des cœurs-feuilles.
      const natural = PARTICLE_STYLES[slug].defaultColors[1] ?? accent;
      return [accent, lighter(accent, 0.35), mixHex(accent, natural, 0.55), lighter(natural, 0.2)];
    }
  }
}

/** Variations autour d'une couleur imposée, pour éviter un aplat uniforme. */
export function shadesOf(color: string): string[] {
  return [color, lighter(color, 0.2), darker(color, 0.1)];
}
