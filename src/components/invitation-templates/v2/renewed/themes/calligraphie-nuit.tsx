import { legible, mix } from "@/lib/link-card/color";
import { f, Mark, range } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/**
 * Calligraphie Nuit : un seul trait de calame, large puis délié, qui s'enroule
 * autour de la photo. C'est un geste, jamais une imitation d'écriture.
 */
type P = [number, number];
/** Le trait d'une plume plate : la même arête, inclinée, posée le long du chemin. */
export function nib(path: (t: number) => P, n: number, w: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  const [dx, dy] = [Math.cos(a) * w, Math.sin(a) * w];
  const pts = range(n + 1).map((i) => {
    const t = i / n;
    const k = Math.min(1, t * 7, (1 - t) * 5) * 0.5;
    const [x, y] = path(t);
    return [x, y, k] as const;
  });
  // Un quadrilatère par pas : le trait garde ses pleins même quand il se retourne.
  return pts
    .slice(1)
    .map(([x, y, k], i) => {
      const [x0, y0, k0] = pts[i];
      return `M${f(x0 - dx * k0)} ${f(y0 - dy * k0)}L${f(x0 + dx * k0)} ${f(y0 + dy * k0)}L${f(x + dx * k)} ${f(y + dy * k)}L${f(x - dx * k)} ${f(y - dy * k)}Z`;
    })
    .join("");
}

export const bez =
  (p: P[]) =>
  (t: number): P => {
    const n = (p.length - 1) / 3;
    const i = Math.min(n - 1, Math.floor(t * n));
    const k = t * n - i;
    const [a, b, c, d] = p.slice(i * 3, i * 3 + 4);
    const m = 1 - k;
    const v = (j: 0 | 1) =>
      m * m * m * a[j] + 3 * m * m * k * b[j] + 3 * m * k * k * c[j] + k * k * k * d[j];
    return [v(0), v(1)];
  };

/** L'entrée en haut à gauche, un tour complet autour de la photo, la sortie en bas à droite. */
const SWEEP = nib(
  bez([
    [-30, 96],
    [60, 10],
    [250, -6],
    [334, 100],
    [418, 208],
    [382, 392],
    [238, 432],
    [96, 470],
    [10, 356],
    [30, 232],
    [50, 112],
    [180, 40],
    [286, 96],
    [396, 158],
    [392, 330],
    [300, 420],
    [238, 480],
    [120, 486],
    [-20, 452],
  ]),
  190,
  36,
  -42,
);
const FLICK = nib(
  bez([
    [4, 26],
    [24, 2],
    [44, 6],
    [40, 20],
    [36, 34],
    [16, 30],
    [24, 18],
    [34, 4],
    [66, 8],
    [92, 20],
  ]),
  60,
  7,
  -42,
);

const NIGHT = "#121212";

export default defineTheme({
  slug: "calligraphie-nuit",
  accent: "#C9A05A",
  colors: (acc) => ({
    bg: NIGHT,
    ink: "#F7F4EE",
    acc,
    card: "#1F1E1C",
    band: "#1F1E1C",
    bink: "#F7F4EE",
    bmu: acc,
  }),
  disp: "'Fondamento',cursive",
  body: "'Figtree',sans-serif",
  google: ["Fondamento", "Figtree:wght@400;500;600;700"],
  R: 24,
  vars: "--h2:38px;--fbs:42px;--scrs:32px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={96}>
        <path d={FLICK} />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice">
        <path d={SWEEP} fill={p.acc} opacity=".13" />
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 20 390 92" preserveAspectRatio="xMidYMid slice">
        <path d={SWEEP} fill={p.acc} />
      </svg>
    ),
  },
  hero: (h) => {
    const gold = legible(h.p.acc, NIGHT, 4.6);
    return (
      <Scene top={0} side={26} align="left" bg={NIGHT} color="#F7F4EE">
        <Stage h={500} style={{ marginLeft: -26 }}>
          <Photo
            h={h}
            at={[118, 70, 262, 310]}
            style={{ borderRadius: "50%" }}
            focus="50% 22%"
            tone="#26231F"
            ink={gold}
          />
          <Art h={500} z={1}>
            <defs>
              <linearGradient id={`${h.id}-g`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FBF8F0" />
                <stop offset="1" stopColor={mix("#F7F4EE", gold, 0.55)} />
              </linearGradient>
            </defs>
            <path d={SWEEP} fill={`url(#${h.id}-g)`} transform="translate(54 -28)" />
          </Art>
        </Stage>
        <Caption h={h} color={gold} style={{ marginTop: 14 }} />
        <Names
          h={h}
          fit={{ w: 338, max: 74, r: 0.54, inlineMin: 44 }}
          ampColor={gold}
          style={{ margin: "8px 0 10px" }}
        />
        <When h={h} />
        <Cta h={h} bg={gold} ink={NIGHT} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
