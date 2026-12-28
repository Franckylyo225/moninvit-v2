/** Formes des photos et décors, dessinés en SVG dans un cadre de 1200 × 630. */
import type { CardTheme, DecorKind, FrameKind } from "./themes";
import { mix, isDark } from "./color";
import { BOUQUET, FLOWER_DEFS, LILY, PALM_DEFS } from "./motifs";

export type Box = { x: number; y: number; w: number; h: number };

const polygon = (cx: number, cy: number, r: number, n: number, turn: number) =>
  `M${Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) * 2 * Math.PI) / n;
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join("L")}Z`;

const rounded = ({ x, y, w, h }: Box, r: number) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

/** Le contour de la photo, agrandi de `o`, et la zone à couvrir par l'image. */
export function frame(kind: FrameKind, o = 0): { d: string; box: Box; turn: number } {
  const grow = (b: Box): Box => ({ x: b.x - o, y: b.y - o, w: b.w + 2 * o, h: b.h + 2 * o });
  const ring = (r: number, d: (r: number) => string) => ({
    d: d(r + o),
    box: { x: 880 - r, y: 315 - r, w: 2 * r, h: 2 * r },
    turn: 0,
  });
  switch (kind) {
    case "arch": {
      const box = { x: 694, y: 56, w: 392, h: 600 };
      const b = grow(box);
      const r = b.w / 2;
      return {
        d: `M${b.x} 660V${b.y + r}A${r} ${r} 0 0 1 ${b.x + b.w} ${b.y + r}V660Z`,
        box,
        turn: 0,
      };
    }
    case "ogive": {
      const box = { x: 690, y: 44, w: 400, h: 612 };
      const b = grow(box);
      const [l, r, m] = [b.x, b.x + b.w, b.x + b.w / 2];
      return {
        d: `M${l} 660V${b.y + 250}C${l} ${b.y + 120} ${m - 60} ${b.y + 90} ${m} ${b.y}C${m + 60} ${b.y + 90} ${r} ${b.y + 120} ${r} ${b.y + 250}V660Z`,
        box,
        turn: 0,
      };
    }
    case "circle":
      return ring(
        232,
        (r) => `M${880 - r} 315a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
      );
    case "octagon":
      return ring(250, (r) => polygon(880, 315, r, 8, 0.5));
    case "hexagon":
      return ring(268, (r) => polygon(880, 315, r, 6, 0.5));
    case "oval": {
      const box = { x: 706, y: 58, w: 348, h: 514 };
      const b = grow(box);
      return { d: rounded(b, b.w / 2), box, turn: 0 };
    }
    case "square": {
      const box = { x: 690, y: 78, w: 390, h: 474 };
      return { d: rounded(grow(box), 0.01), box, turn: 0 };
    }
    case "tilt": {
      const box = { x: 694, y: 78, w: 392, h: 474 };
      return { d: rounded(grow(box), 38 + o), box, turn: 3 };
    }
    case "fade":
      return { d: "M520 0H1200V630H520Z", box: { x: 520, y: 0, w: 680, h: 630 }, turn: 0 };
    default: {
      const box = { x: 684, y: 66, w: 412, h: 498 };
      return { d: rounded(grow(box), 40 + o), box, turn: 0 };
    }
  }
}

/** Suite de nombres stable : le même décor à chaque dessin. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** La zone des noms et de la date, où aucun motif ne doit tomber. */
const onText = (x: number, y: number, photo: boolean) =>
  photo ? x > 50 && x < 650 && y > 60 && y < 575 : x > 160 && x < 1040 && y > 80 && y < 560;

const spark = (x: number, y: number, r: number, fill: string, o = 1) =>
  `<path transform="translate(${x} ${y}) scale(${r})" d="M0-1Q.12-.12 1 0Q.12 .12 0 1Q-.12 .12-1 0Q-.12-.12 0-1Z" fill="${fill}" opacity="${o}"/>`;

const FANS =
  '<use href="#mhFan" transform="translate(34 44) scale(1.7) rotate(140)"/>' +
  '<use href="#mhFan" transform="translate(1170 50) scale(1.5) rotate(-140)"/>';
const bouquet = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s}) translate(-197 -115)">${BOUQUET}</g>`;

/** Le même bouquet, dans la couleur des fleurs du thème. Positif : éclaircie ; négatif : assombrie. */
const PETALS: Record<string, number> = {
  "#F4A26C": 0.45,
  "#D9733E": -0.1,
  "#FCD3AE": 0.78,
  "#E0407A": 0,
  "#A3164A": -0.35,
  "#F2A383": 0.55,
  "#F9C7AC": 0.7,
  "#FBE3D3": 0.86,
  "#D67858": 0.15,
};
const tinted = (petals: string) =>
  FLOWER_DEFS.replace(/#[0-9A-F]{6}/gi, (hex) => {
    const shade = PETALS[hex.toUpperCase()];
    return shade === undefined
      ? hex
      : mix(petals, shade < 0 ? "#000000" : "#FFFFFF", Math.abs(shade));
  });

type Layers = { defs?: string; back?: string; front?: string };

const NEAR: Partial<Record<FrameKind, number>> = { circle: 232, octagon: 236, hexagon: 240 };

/**
 * Le décor du thème. `photo` : la carte montre une photo à droite ; sinon le
 * texte est au centre et rien ne doit passer devant.
 */
export function decor(
  kind: DecorKind,
  t: CardTheme,
  photo: boolean,
  /** Vrai si les textes sont à gauche. */
  aside = photo,
): Layers {
  const { bg, accent } = t;
  const soft = mix(bg, accent, isDark(bg) ? 0.2 : 0.16);
  const cx = photo ? 880 : 600;
  switch (kind) {
    case "flowers": {
      const fans = !t.petals;
      const soft = mix(bg, t.petals ?? "#F2A27C", 0.3);
      return {
        defs: t.petals ? tinted(t.petals) : FLOWER_DEFS,
        back:
          `<path d="M0 0H330C350 90 250 120 190 190C130 250 90 300 0 330Z" fill="${soft}"/><path d="M1200 630H560C540 520 660 470 730 380C800 290 900 330 1010 230C1080 170 1120 140 1200 130Z" fill="${soft}"/>` +
          (fans ? FANS : "") +
          (photo ? "" : bouquet(600, 590, 1.5)),
        front: photo ? bouquet(890, 556, 1.75) : "",
      };
    }
    case "palms": {
      const leaf = (id: string, x: number, y: number, r: number, s: number, flip = 1) =>
        `<use href="#${id}" transform="translate(${x} ${y}) rotate(${r}) scale(${s * flip} ${s})"/>`;
      const side = (x: number, dir: number) =>
        leaf("zf2", x - 30 * dir, 610, 34 * dir, 1.5, dir) +
        leaf("zf1", x - 60 * dir, 650, 14 * dir, 1.4, dir);
      const lights = [
        [640, 120],
        [1130, 210],
        [1090, 470],
        [668, 330],
        [1150, 380],
      ]
        .map(
          ([x, y], i) =>
            `<circle cx="${x}" cy="${y}" r="${i % 2 ? 4 : 3}" fill="${accent}" opacity=".85"/>`,
        )
        .join("");
      return {
        defs: PALM_DEFS,
        front:
          (photo ? side(690, 1) + side(1090, -1) : side(60, 1) + side(1140, -1)) +
          (photo ? lights : ""),
      };
    }
    case "lily": {
      const crop = (
        x: number,
        y: number,
        w: number,
        h: number,
        left: number,
        top: number,
        s: number,
      ) =>
        `<svg x="${left}" y="${top}" width="${w * s}" height="${h * s}" viewBox="${x} ${y} ${w} ${h}">${LILY.replace(/<rect x="64"[^>]*>(<\/rect>)?/, "")}</svg>`;
      return {
        front: photo
          ? crop(0, 340, 175, 170, 560, 300, 1.95) + crop(285, 330, 75, 180, 1050, 268, 1.9)
          : crop(0, 340, 175, 170, 20, 330, 1.75) + crop(285, 330, 75, 180, 1040, 300, 1.8),
      };
    }
    case "confetti": {
      const r = dice(41);
      const colors = [accent, t.name, mix(bg, "#FFFFFF", 0.5), mix(accent, bg, 0.45)];
      let out = "";
      for (let i = 0; i < 46; i++) {
        const [x, y] = [r() * 1200, r() * 630];
        // Rien sur le texte.
        if (onText(x, y, aside)) continue;
        out += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${8 + r() * 8}" height="${14 + r() * 12}" rx="3" fill="${colors[i % 4]}" transform="rotate(${(r() * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
      }
      return {
        back:
          `<circle cx="20" cy="610" r="120" fill="none" stroke="${soft}" stroke-width="34"/>` + out,
      };
    }
    case "rays": {
      let out = "";
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        const b = a + Math.PI / 24;
        out += `M${cx} 315L${(cx + 1100 * Math.cos(a)).toFixed(0)} ${(315 + 1100 * Math.sin(a)).toFixed(0)}L${(cx + 1100 * Math.cos(b)).toFixed(0)} ${(315 + 1100 * Math.sin(b)).toFixed(0)}Z`;
      }
      return {
        back: `<path d="${out}" fill="${mix(bg, "#FFFFFF", 0.08)}"/>`,
        front:
          spark(640, 100, 22, accent) + spark(1140, 540, 26, accent) + spark(1130, 90, 14, accent),
      };
    }
    case "suns": {
      const near = photo ? (NEAR[t.frame] ?? 0) : 0;
      let out = "";
      if (near)
        for (let i = 0; i < 60; i++) {
          const a = (i * Math.PI) / 30;
          const [c, s] = [Math.cos(a), Math.sin(a)];
          out += `M${(cx + 262 * c).toFixed(1)} ${(315 + 262 * s).toFixed(1)}L${(cx + 288 * c).toFixed(1)} ${(315 + 288 * s).toFixed(1)}`;
        }
      const sun = (x: number, y: number, r: number) => {
        let d = "";
        for (let i = 0; i < 14; i++) {
          const a = (i * Math.PI) / 7;
          d += `M${(x + r * 1.3 * Math.cos(a)).toFixed(1)} ${(y + r * 1.3 * Math.sin(a)).toFixed(1)}L${(x + r * 1.75 * Math.cos(a)).toFixed(1)} ${(y + r * 1.75 * Math.sin(a)).toFixed(1)}`;
        }
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${accent}" stroke-width="6"/><circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="${accent}"/><path d="${d}" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>`;
      };
      return {
        back:
          `<g opacity=".9">${sun(40, 40, 30)}${sun(1168, 60, 26)}${sun(610, 604, 24)}${sun(1160, 590, 32)}</g>` +
          (out
            ? `<path d="${out}" stroke="${accent}" stroke-width="9" stroke-linecap="round"/>`
            : ""),
      };
    }
    case "stars": {
      const r = dice(77);
      let out = "";
      for (let i = 0; i < 44; i++) {
        const [x, y, s] = [r() * 1200, r() * 630, r()];
        if (onText(x, y, aside)) continue;
        out +=
          s > 0.8
            ? spark(x, y, 9 + s * 5, accent, 0.9)
            : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1 + s * 1.8).toFixed(1)}" fill="${accent}" opacity="${(0.35 + s * 0.5).toFixed(2)}"/>`;
      }
      return { back: out };
    }
    case "border":
      return {
        [photo && t.frame === "fade" ? "front" : "back"]:
          `<path d="M26 26H1174V604H26Z" fill="none" stroke="${accent}" stroke-width="2" opacity=".65"/>`,
      };
    case "corners": {
      const c = `<path d="M0 92V0H92M14 74V14H74" fill="none" stroke="${accent}" stroke-width="2.5"/><circle cx="14" cy="14" r="6" fill="${accent}"/>`;
      return {
        front: [
          "translate(26 26)",
          "translate(1174 26) scale(-1 1)",
          "translate(26 604) scale(1 -1)",
          "translate(1174 604) scale(-1 -1)",
        ]
          .map((m) => `<g transform="${m}">${c}</g>`)
          .join(""),
      };
    }
    case "curtain": {
      let out = "";
      for (let x = 0; x < 1200; x += 60)
        out += `<rect x="${x}" width="60" height="630" fill="url(#pli)"/>`;
      return {
        defs: `<linearGradient id="pli"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>`,
        back: out,
      };
    }
    case "weave": {
      const band = (y: number) => {
        let d = "";
        for (let x = 0; x < 1200; x += 48)
          d += `<path d="M${x} ${y + 30}L${x + 24} ${y}L${x + 48} ${y + 30}Z" fill="${accent}"/><path d="M${x + 14} ${y + 30}L${x + 24} ${y + 17}L${x + 34} ${y + 30}Z" fill="${bg}"/><circle cx="${x + 48}" cy="${y + 9}" r="5" fill="${t.name}"/>`;
        return d;
      };
      return { back: `${band(0)}<g transform="matrix(1 0 0 -1 0 630)">${band(0)}</g>` };
    }
    case "laurel": {
      const leaf = (x: number, y: number, r: number) =>
        `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)})" d="M0 0C10-10 30-10 40 0C30 10 10 10 0 0Z" fill="${accent}" opacity=".85"/>`;
      if (!photo) return decor("border", t, false);
      let out = "";
      const [rx, ry] = t.frame === "circle" ? [262, 262] : [214, 286];
      for (const side of [-1, 1])
        for (let i = 0; i < 9; i++) {
          const a = Math.PI / 2 + side * (0.28 + i * 0.15);
          const [x, y] = [cx + rx * Math.cos(a), 315 + ry * Math.sin(a)];
          const dir = (a * 180) / Math.PI + side * 90;
          out += leaf(x, y, dir - 28) + leaf(x, y, dir + 28);
        }
      return { back: out };
    }
    case "blobs":
      return {
        back: `<path d="M0 0H390C420 100 300 130 230 220C160 300 80 320 0 340Z" fill="${soft}"/><path d="M1200 630H520C520 520 640 500 720 400C800 300 900 330 1010 210C1080 140 1130 110 1200 100Z" fill="${soft}"/>`,
      };
    case "grid": {
      let d = "";
      for (let x = 40; x < 1200; x += 56) d += `M${x} 0V630`;
      for (let y = 35; y < 630; y += 56) d += `M0 ${y}H1200`;
      return { back: `<path d="${d}" stroke="${mix(bg, accent, 0.14)}" stroke-width="1.5"/>` };
    }
    case "film": {
      let out = "";
      for (let x = 16; x < 1200; x += 46)
        for (const y of [16, 590])
          out += `<rect x="${x}" y="${y}" width="26" height="24" rx="5" fill="${accent}" opacity=".8"/>`;
      return { back: out };
    }
    default:
      return {};
  }
}
