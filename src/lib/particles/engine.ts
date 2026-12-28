import { isLightDevice } from "@/lib/light-device";
import { COLOR_MODE_MAP, PARTICLE_STYLES, autoColors, luminance, shadesOf } from "./styles";
import type {
  Particle,
  ParticleConfig,
  ParticleIntensity,
  ParticleSize,
  ParticleSlug,
} from "./types";

/**
 * Moteur de particules.
 *
 * - Tout est en pixels CSS ; le moteur gère seul la densité de l'écran.
 * - Le mouvement dépend du temps écoulé, pas du nombre d'images : la même
 *   vitesse sur un écran 60 Hz ou 120 Hz.
 * - Une seule loi pour tout : chaque particule tend vers sa vitesse de chute
 *   (frein de l'air). Lancée vers le haut, elle ralentit, redescend puis
 *   flotte — ce qui donne les canons de l'éclat sans cas particulier.
 * - Chaque forme est dessinée une fois dans une vignette, puis seulement
 *   recopiée : pas de tracé ni de flou recalculé à chaque image, ce qui
 *   compte sur les petits téléphones.
 */

const INTENSITY: Record<ParticleIntensity, { max: number; gapMs: number }> = {
  soft: { max: 8, gapMs: 1100 },
  normal: { max: 18, gapMs: 520 },
  festive: { max: 35, gapMs: 230 },
};

const SIZE_RANGE: Record<ParticleSize, [number, number]> = {
  small: [4, 6],
  normal: [6, 10],
  large: [9, 15],
};

/** Plafond absolu, éclats compris. */
const HARD_CAP = 160;
/** Rayon de référence des vignettes, et marge autour pour les halos. */
const SPRITE_R = 32;
const SPRITE_PAD = 1.7;
const SPRITE_SCALE = 2;
/** Frein de l'air par image : vertical, horizontal. */
const DRAG_Y = 0.06;
const DRAG_X = 0.035;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function normalizeIntensity(v: ParticleConfig["intensity"]): ParticleIntensity {
  return v in INTENSITY ? v : "normal";
}
function normalizeSize(v: ParticleConfig["size"]): ParticleSize {
  return v in SIZE_RANGE ? v : "normal";
}

interface EngineOptions {
  /** Particules gardées dans le cadre (vignettes, aperçu de réglage). */
  contained?: boolean;
  /** Taille du canvas en pixels CSS. */
  width?: number;
  height?: number;
  /** Appelé quand plus rien ne bouge (fin d'un éclat). */
  onIdle?: () => void;
}

interface Pending {
  at: number;
  make: () => Particle | null;
}

export class ParticleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cfg: ParticleConfig;
  private particles: Particle[] = [];
  private queue: Pending[] = [];
  private sprites = new Map<string, HTMLCanvasElement>();
  private palette: string[] = [];
  private raf: number | null = null;
  private paused = false;
  private looping = false;
  private contained: boolean;
  private onIdle?: () => void;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private last = 0;
  private lastSpawn = 0;
  private nextGap = 0;
  private wind = 0;

  constructor(canvas: HTMLCanvasElement, cfg: ParticleConfig, opts: EngineOptions = {}) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponible");
    this.ctx = ctx;
    this.cfg = cfg;
    this.contained = !!opts.contained;
    this.onIdle = opts.onIdle;
    this.palette = this.computePalette(cfg.slug);
    this.resize(
      opts.width ?? (canvas.clientWidth || canvas.width),
      opts.height ?? (canvas.clientHeight || canvas.height),
    );
  }

  /* ------------------------------------------------------------------ API */

  updateConfig(cfg: ParticleConfig) {
    const recolor =
      cfg.colorMode !== this.cfg.colorMode ||
      cfg.accentColor !== this.cfg.accentColor ||
      cfg.ornamentColor !== this.cfg.ornamentColor ||
      cfg.slug !== this.cfg.slug;
    this.cfg = cfg;
    if (recolor) {
      this.palette = this.computePalette(cfg.slug);
      // Retour immédiat : les particules déjà là prennent les nouvelles couleurs.
      for (const p of this.particles) if (p.slug === cfg.slug) p.color = pick(this.palette);
    }
  }

  /** Pluie continue. Démarre avec des particules déjà en vol, pas un écran vide. */
  startLoop() {
    if (this.looping) return;
    this.looping = true;
    if (this.cfg.slug) this.seed();
    this.wake();
  }

  stopLoop() {
    this.looping = false;
  }

  /** Fige les particules en vol ; `resume` les fait repartir d'où elles étaient. */
  pause() {
    this.paused = true;
    if (this.raf != null) cancelAnimationFrame(this.raf);
    this.raf = null;
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    if (this.looping || this.particles.length || this.queue.length) this.wake();
  }

  /** Image fixe, pour « réduire les animations » : des particules posées, immobiles. */
  still() {
    if (!this.cfg.slug) return;
    this.seed();
    for (const p of this.particles) p.age = 40;
    this.last = performance.now();
    this.tick(this.last);
    if (this.raf != null) cancelAnimationFrame(this.raf);
    this.raf = null;
  }

  /** Éclat d'ouverture : deux canons de confettis depuis le bas de l'écran. */
  burst(count: number) {
    const slug = this.cfg.slug;
    if (!slug) return;
    const now = performance.now();
    const rising = PARTICLE_STYLES[slug].motion.rising;
    for (let i = 0; i < count; i++) {
      const left = i % 2 === 0;
      this.queue.push({
        at: now + rand(0, 320),
        make: () => (rising ? this.makeBubbleBurst(slug) : this.makeCannon(slug, left)),
      });
    }
    this.wake();
  }

  /** Réponse confirmée : une gerbe de cœurs et de paillettes au centre. */
  burstRsvp(accent?: string, ornament?: string) {
    const a = accent ?? this.cfg.accentColor ?? "#993556";
    const o = ornament ?? this.cfg.ornamentColor ?? "#C8973A";
    const hearts = autoColors("hearts", a, o);
    const gold = autoColors("glitter", a, o);
    const now = performance.now();
    const cx = this.w / 2;
    const cy = this.h * 0.55;
    const reach = clamp(Math.min(this.w, this.h) * 0.55, 160, 420);
    for (let i = 0; i < 40; i++) {
      const heart = i % 10 < 7;
      this.queue.push({
        at: now + rand(0, 160),
        make: () => {
          const slug: ParticleSlug = heart ? "hearts" : "glitter";
          const angle = rand(0, Math.PI * 2);
          const dist = rand(0.45, 1) * reach;
          const p = this.base(slug, heart ? pick(hearts) : pick(gold), rand(0.7, 1));
          p.x = cx + rand(-6, 6);
          p.y = cy + rand(-6, 6);
          p.size *= heart ? 1.25 : 0.9;
          // Distance parcourue ≈ vitesse initiale / frein.
          p.vx = Math.cos(angle) * dist * DRAG_X;
          p.vy = Math.sin(angle) * dist * DRAG_Y - dist * DRAG_Y * 0.35;
          return p;
        },
      });
    }
    this.wake();
  }

  /** Taille en pixels CSS ; les particules en vol sont conservées. */
  resize(w: number, h: number) {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    // Un petit téléphone redessine quatre fois moins de points : le décor reste
    // le même, à peine moins net.
    this.dpr =
      typeof window === "undefined" || isLightDevice()
        ? 1
        : Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
  }

  destroy() {
    this.looping = false;
    if (this.raf != null) cancelAnimationFrame(this.raf);
    this.raf = null;
    this.particles = [];
    this.queue = [];
    this.sprites.clear();
    try {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    } catch {
      /* canvas détaché */
    }
  }

  /* ------------------------------------------------------------- Création */

  private computePalette(slug: ParticleSlug | null): string[] {
    if (!slug) return [];
    const accent = this.cfg.accentColor || "#993556";
    const ornament = this.cfg.ornamentColor || "#C8973A";
    if (this.cfg.colorMode === "auto") return autoColors(slug, accent, ornament);
    return shadesOf(COLOR_MODE_MAP[this.cfg.colorMode] ?? accent);
  }

  /** Échelle de vitesse : les petits cadres (vignettes) défilent moins vite. */
  private get scale() {
    return this.contained ? clamp(this.h / 700, 0.25, 1) : clamp(this.h / 800, 0.75, 1.3);
  }

  private base(
    slug: ParticleSlug,
    color: string,
    z = 0.45 + 0.55 * Math.random() ** 1.3,
  ): Particle {
    const motion = PARTICLE_STYLES[slug].motion;
    const [smin, smax] = SIZE_RANGE[normalizeSize(this.cfg.size)];
    const speed = clamp(this.cfg.speed || 1, 0.25, 3);
    const dir = motion.rising ? -1 : 1;
    const terminal = (dir * rand(0.8, 1.35) * (0.55 + 0.45 * z) * speed * this.scale) / motion.lift;
    return {
      slug,
      x: 0,
      y: 0,
      vx: 0,
      vy: terminal,
      size: rand(smin, smax) * (0.55 + 0.45 * z),
      color,
      z,
      terminal,
      rotation: rand(0, Math.PI * 2),
      spin: (Math.random() - 0.5) * 0.06 * motion.spin * Math.sqrt(speed),
      sway: rand(0, Math.PI * 2),
      swayFreq: rand(0.016, 0.03) * Math.sqrt(speed),
      swayAmp: rand(0.35, 1) * motion.sway * this.scale,
      flip: rand(0, Math.PI * 2),
      flipFreq: motion.flip > 0 ? rand(0.035, 0.08) * Math.sqrt(speed) : 0,
      twinkle: rand(0, Math.PI * 2),
      age: 0,
      life: Infinity,
      alpha: 0.6 + 0.4 * z,
    };
  }

  /** Particule de pluie, née juste hors du cadre. */
  private makeAmbient(slug: ParticleSlug, anywhere = false): Particle {
    const p = this.base(slug, pick(this.palette));
    const rising = p.terminal < 0;
    p.x = rand(-0.05, 1.05) * this.w;
    p.y = anywhere
      ? rand(0.05, 0.95) * this.h
      : rising
        ? this.h + p.size * 2
        : -p.size * 2 - rand(0, 24);
    p.vx = this.wind * p.z;
    if (PARTICLE_STYLES[slug].motion.pop) {
      // Chaque bulle éclate à sa hauteur.
      const travel = (anywhere ? p.y : this.h) - rand(-0.05, 0.5) * this.h;
      p.life = Math.max(40, travel / Math.abs(p.terminal));
    }
    return p;
  }

  private makeCannon(slug: ParticleSlug, left: boolean): Particle {
    const p = this.base(slug, pick(this.palette), rand(0.6, 1));
    const height = rand(0.45, 0.92) * this.h;
    const across = rand(0.25, 0.85) * this.w;
    p.x = left ? rand(-8, 8) : this.w + rand(-8, 8);
    p.y = this.h + 10;
    p.vy = -height * DRAG_Y;
    p.vx = (left ? 1 : -1) * across * DRAG_X;
    p.flipFreq *= 2.2; // Ça tourbillonne à la sortie du canon.
    return p;
  }

  private makeBubbleBurst(slug: ParticleSlug): Particle {
    const p = this.makeAmbient(slug);
    p.vy = p.terminal * rand(2.5, 4.5);
    return p;
  }

  /** Remplit l'écran au démarrage, avec un fondu, au lieu d'attendre la première vague. */
  private seed() {
    const slug = this.cfg.slug;
    if (!slug) return;
    const n = Math.round(INTENSITY[normalizeIntensity(this.cfg.intensity)].max * 0.55);
    for (let i = 0; i < n; i++) this.particles.push(this.makeAmbient(slug, true));
  }

  /* --------------------------------------------------------------- Rendu */

  private sprite(slug: ParticleSlug, color: string): HTMLCanvasElement {
    const key = `${slug}|${color}`;
    const cached = this.sprites.get(key);
    if (cached) return cached;

    const side = Math.ceil(2 * SPRITE_R * SPRITE_PAD * SPRITE_SCALE);
    const shape = document.createElement("canvas");
    shape.width = shape.height = side;
    const sctx = shape.getContext("2d")!;
    sctx.translate(side / 2, side / 2);
    sctx.scale(SPRITE_SCALE, SPRITE_SCALE);
    PARTICLE_STYLES[slug].drawShape(sctx, SPRITE_R, color);

    // Une particule claire disparaît sur un fond ivoire : on lui donne une
    // ombre très légère qui la détache sans l'alourdir.
    if (luminance(color) < 0.7) {
      this.sprites.set(key, shape);
      return shape;
    }
    const out = document.createElement("canvas");
    out.width = out.height = side;
    const octx = out.getContext("2d")!;
    octx.shadowColor = "rgba(22,17,15,0.28)";
    octx.shadowBlur = 3 * SPRITE_SCALE;
    octx.shadowOffsetY = 1 * SPRITE_SCALE;
    octx.drawImage(shape, 0, 0);
    this.sprites.set(key, out);
    return out;
  }

  private wake() {
    if (this.raf == null && !this.paused) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number) => {
    // Après un onglet en arrière-plan, on reprend sans téléporter les particules.
    const dt = clamp((now - this.last) / 16.667, 0, 3);
    this.last = now;
    const { ctx, w, h } = this;
    const t = now;

    // Vent : deux houles lentes superposées, jamais régulières.
    const speed = clamp(this.cfg.speed || 1, 0.25, 3);
    this.wind =
      (Math.sin(t * 0.00021) * 0.55 + Math.sin(t * 0.00057 + 1.3) * 0.3) *
      0.7 *
      this.scale *
      Math.sqrt(speed);

    // Éclats programmés.
    if (this.queue.length) {
      const due = this.queue.filter((q) => q.at <= now);
      if (due.length) {
        this.queue = this.queue.filter((q) => q.at > now);
        for (const q of due) {
          const p = q.make();
          if (p && this.particles.length < HARD_CAP) this.particles.push(p);
        }
      }
    }

    // Pluie continue : un intervalle irrégulier, plafonné par l'intensité.
    const rate = INTENSITY[normalizeIntensity(this.cfg.intensity)];
    if (this.looping && this.cfg.slug && now - this.lastSpawn > this.nextGap) {
      if (this.particles.length < rate.max) this.particles.push(this.makeAmbient(this.cfg.slug));
      this.lastSpawn = now;
      this.nextGap = (rate.gapMs * rand(0.5, 1.5)) / Math.sqrt(speed);
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const ky = 1 - Math.pow(1 - DRAG_Y, dt);
    const kx = 1 - Math.pow(1 - DRAG_X, dt);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      const motion = PARTICLE_STYLES[p.slug].motion;
      p.age += dt;

      if (p.popped != null) {
        p.popped += dt;
        if (p.popped > 10) this.particles.splice(i, 1);
        else this.drawPop(p);
        continue;
      }

      // Frein de l'air vers la vitesse de chute et le vent.
      p.vy += (p.terminal - p.vy) * ky;
      p.vx += (this.wind * p.z - p.vx) * kx;
      // Le balancement ne vient qu'une fois la particule posée sur l'air.
      const settled = clamp(1 - Math.abs(p.vy - p.terminal) / 5, 0, 1);
      p.sway += p.swayFreq * dt;
      p.flip += p.flipFreq * dt;
      p.twinkle += 0.09 * dt;
      p.rotation += p.spin * dt;
      p.x += (p.vx + Math.sin(p.sway) * p.swayAmp * settled) * dt;
      p.y += p.vy * dt;

      if (motion.pop && p.age >= p.life) {
        p.popped = 0;
        continue;
      }

      // Sortie : seulement dans le sens du mouvement (un confetti tiré du bas
      // de l'écran n'est pas « sorti » au moment où il part).
      const rising = p.terminal < 0;
      const exited = rising ? p.vy < 0 && p.y < -p.size * 3 : p.vy > 0 && p.y > h + p.size * 3;
      if (this.contained) {
        if (p.x < -p.size * 2) p.x = w + p.size * 2;
        if (p.x > w + p.size * 2) p.x = -p.size * 2;
        if (exited) {
          // Les particules d'un éclat s'en vont ; la pluie, elle, reboucle.
          if (this.particles.length > rate.max || !this.looping) {
            this.particles.splice(i, 1);
            continue;
          }
          Object.assign(p, this.respawnIn(p, rising ? h + p.size * 2 : -p.size * 2));
        }
      } else if (exited || p.x < -80 || p.x > w + 80) {
        this.particles.splice(i, 1);
        continue;
      }

      this.draw(p, motion, settled);
    }

    const idle = !this.looping && this.particles.length === 0 && this.queue.length === 0;
    if (idle) {
      this.raf = null;
      this.onIdle?.();
      return;
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  private respawnIn(p: Particle, y: number): Partial<Particle> {
    return { y, x: rand(0, this.w), age: 0, vy: p.terminal };
  }

  private draw(
    p: Particle,
    motion: (typeof PARTICLE_STYLES)[ParticleSlug]["motion"],
    settled: number,
  ) {
    const { ctx, dpr, h } = this;

    // Fondus : apparition, puis sortie par le bas (ou le haut pour les bulles).
    let a = p.alpha * clamp(p.age / 24, 0, 1);
    if (!this.contained) {
      const edge = p.terminal < 0 ? p.y / (h * 0.12) : (h - p.y) / (h * 0.1);
      a *= clamp(edge, 0, 1);
    }
    let scale = 1;
    if (motion.twinkle > 0) {
      const tw = Math.sin(p.twinkle * (p.slug === "stars" ? 0.8 : 1.6));
      a *= 1 - motion.twinkle * 0.35 * (0.5 - 0.5 * tw);
      scale *= 1 + motion.twinkle * 0.14 * tw;
    }

    // Retournement en 3D : la largeur suit le cosinus de l'angle.
    let sx = 1;
    let sy = 1;
    let glint = 0;
    if (motion.flip > 0) {
      const c = Math.cos(p.flip);
      sx = c * motion.flip + (1 - motion.flip) * Math.sign(c || 1);
      if (Math.abs(sx) < 0.12) sx = 0.12 * Math.sign(sx || 1);
      // Un sequin de face renvoie la lumière.
      if (p.slug === "glitter") {
        a *= 0.6 + 0.4 * Math.abs(c);
        glint = Math.abs(c) > 0.94 ? ((Math.abs(c) - 0.94) / 0.06) ** 2 : 0;
      }
    }
    if (p.slug === "bubbles") {
      const wob = Math.sin(p.sway * 2) * 0.06;
      sx = 1 + wob;
      sy = 1 - wob;
    }

    let rot = p.rotation;
    if (motion.pendulum) rot = Math.sin(p.sway) * 0.5 * settled + Math.sin(p.rotation) * 0.15;
    if (a <= 0.01) return;

    const side = 2 * SPRITE_PAD * p.size * scale;
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    ctx.setTransform(
      dpr * cos * sx,
      dpr * sin * sx,
      -dpr * sin * sy,
      dpr * cos * sy,
      dpr * p.x,
      dpr * p.y,
    );
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.drawImage(this.sprite(p.slug, p.color), -side / 2, -side / 2, side, side);

    // Éclat de lumière, droit et non retourné, quand le sequin fait face.
    if (glint > 0.02) {
      const g = side * 1.1;
      ctx.setTransform(dpr, 0, 0, dpr, dpr * p.x, dpr * p.y);
      ctx.globalAlpha = clamp(glint * a * 1.4, 0, 1);
      ctx.drawImage(this.glintSprite(), -g / 2, -g / 2, g, g);
    }
    ctx.globalAlpha = 1;
  }

  private glint?: HTMLCanvasElement;
  /** Croix lumineuse à quatre branches, blanche et chaude. */
  private glintSprite(): HTMLCanvasElement {
    if (this.glint) return this.glint;
    const side = 96;
    const c = document.createElement("canvas");
    c.width = c.height = side;
    const g = c.getContext("2d")!;
    g.translate(side / 2, side / 2);
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, side * 0.22);
    halo.addColorStop(0, "rgba(255,255,255,0.95)");
    halo.addColorStop(1, "rgba(255,240,200,0)");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(0, 0, side * 0.22, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255,250,235,0.95)";
    for (const [w, h] of [
      [side * 0.035, side * 0.48],
      [side * 0.48, side * 0.035],
    ]) {
      g.beginPath();
      g.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
      g.fill();
    }
    this.glint = c;
    return c;
  }

  /** Bulle qui éclate : un anneau qui s'ouvre et quelques gouttelettes. */
  private drawPop(p: Particle) {
    const { ctx, dpr } = this;
    const k = (p.popped ?? 0) / 10;
    ctx.setTransform(dpr, 0, 0, dpr, dpr * p.x, dpr * p.y);
    ctx.globalAlpha = (1 - k) * p.alpha * 0.8;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(0.6, p.size * 0.08 * (1 - k));
    ctx.beginPath();
    ctx.arc(0, 0, p.size * (1 + k * 0.6), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = p.color;
    for (let j = 0; j < 6; j++) {
      const ang = (j / 6) * Math.PI * 2 + p.sway;
      const d = p.size * (1.1 + k * 1.4);
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * d, Math.sin(ang) * d, Math.max(0.6, p.size * 0.08), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

/** Accessibilité et appareils modestes. */
export function detectMotionConstraints(): { reduced: boolean; lowMem: boolean } {
  if (typeof window === "undefined") return { reduced: false, lowMem: false };
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const lowMem = typeof mem === "number" && mem <= 4;
  return { reduced, lowMem };
}
