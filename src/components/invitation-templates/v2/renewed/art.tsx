/**
 * Dessins des thèmes rénovés : de petites fonctions de géométrie qui rendent des
 * tracés SVG. Tout est calculé à l'identique sur le serveur et dans le
 * navigateur (aucun hasard, coordonnées arrondies).
 */
import * as React from "react";

export const f = (n: number) => Math.round(n * 10) / 10;
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Point sur un cercle ; 0° en haut, dans le sens des aiguilles. */
export function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180;
  return [f(cx + r * Math.cos(a)), f(cy + r * Math.sin(a))];
}

/** Suite de nombres d'apparence aléatoire, toujours la même pour un même départ. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const poly = (pts: Array<[number, number]>, close = true) =>
  `M${pts.map((p) => p.join(" ")).join("L")}${close ? "Z" : ""}`;

/** Étoile à n branches. */
export const star = (cx: number, cy: number, n: number, r: number, r2: number, rot = 0) =>
  poly(range(n * 2).map((i) => polar(cx, cy, i % 2 ? r2 : r, rot + (i * 180) / n)));

/** Polygone régulier. */
export const ngon = (cx: number, cy: number, n: number, r: number, rot = 0) =>
  poly(range(n).map((i) => polar(cx, cy, r, rot + (i * 360) / n)));

/** Feuille ou pétale en amande, de la base (x, y) vers la pointe. */
export function leaf(x: number, y: number, len: number, w: number, deg: number, belly = 0.45) {
  const a = ((deg - 90) * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const at = (t: number, k: number) => `${f(x + c * t - s * k)} ${f(y + s * t + c * k)}`;
  return `M${at(0, 0)}C${at(len * belly * 0.4, w * 0.75)} ${at(len * (belly + 0.3), w * 0.62)} ${at(len, 0)}C${at(len * (belly + 0.3), -w * 0.62)} ${at(len * belly * 0.4, -w * 0.75)} ${at(0, 0)}Z`;
}

/** Pétale rond, large vers la pointe. */
export function petal(x: number, y: number, len: number, w: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const at = (t: number, k: number) => `${f(x + c * t - s * k)} ${f(y + s * t + c * k)}`;
  return `M${at(0, 0)}C${at(len * 0.25, w * 0.5)} ${at(len * 0.55, w * 0.62)} ${at(len * 0.82, w * 0.46)}C${at(len * 1.04, w * 0.3)} ${at(len * 1.04, -w * 0.3)} ${at(len * 0.82, -w * 0.46)}C${at(len * 0.55, -w * 0.62)} ${at(len * 0.25, -w * 0.5)} ${at(0, 0)}Z`;
}

/** Arche en plein cintre. */
export const arch = (x: number, y: number, w: number, h: number) =>
  `M${f(x)} ${f(y + h)}V${f(y + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w)} ${f(y + w / 2)}V${f(y + h)}Z`;

/** Points régulièrement posés le long d'une arche (montants et cintre). */
export function alongArch(x: number, y: number, w: number, h: number, step: number) {
  const r = w / 2;
  const side = h - r;
  const total = side * 2 + Math.PI * r;
  const n = Math.round(total / step);
  return range(n + 1).map((i) => {
    const t = (i * total) / n;
    if (t < side) return [f(x), f(y + h - t)] as [number, number];
    if (t > side + Math.PI * r)
      return [f(x + w), f(y + r + (t - side - Math.PI * r))] as [number, number];
    return polar(x + r, y + r, r, -90 + ((t - side) / (Math.PI * r)) * 180);
  });
}

/** Un trait par rayon, de r1 à r2. */
export const rays = (
  cx: number,
  cy: number,
  n: number,
  r1: number,
  r2: number,
  from = 0,
  to = 360,
) =>
  range(n)
    .map((i) => {
      const a = from + (i * (to - from)) / (to - from === 360 ? n : n - 1);
      return `M${polar(cx, cy, r1, a).join(" ")}L${polar(cx, cy, r2, a).join(" ")}`;
    })
    .join("");

/** Bord festonné horizontal, bosses vers le bas. */
export const scallops = (y: number, w: number, n: number, depth = 1) => {
  const s = w / n;
  return range(n)
    .map((i) => `A${f(s / 2)} ${f((s / 2) * depth)} 0 0 0 ${f(w - (i + 1) * s)} ${f(y)}`)
    .join("");
};

// ---------- Motifs réutilisables ----------

/** Une rose vue de face, dans un carré de 100 (à poser avec <use>). */
export function RoseSymbol({ id, c }: { id: string; c: [string, string, string, string] }) {
  return (
    <symbol id={id} viewBox="0 0 100 100">
      {range(5).map((i) => (
        <circle
          key={i}
          cx={polar(50, 50, 25, i * 72 + 10)[0]}
          cy={polar(50, 50, 25, i * 72 + 10)[1]}
          r="24"
          fill={i % 2 ? c[0] : c[1]}
        />
      ))}
      {range(5).map((i) => (
        <circle
          key={i}
          cx={polar(50, 50, 15, i * 72 + 46)[0]}
          cy={polar(50, 50, 15, i * 72 + 46)[1]}
          r="18"
          fill={i % 2 ? c[1] : c[2]}
        />
      ))}
      <circle cx="50" cy="50" r="17" fill={c[2]} />
      <path
        d="M36 52a14 14 0 0 1 27-7 11 11 0 0 1-19 11 8 8 0 0 1 12-9"
        fill="none"
        stroke={c[3]}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M27 60a25 25 0 0 0 38 13M72 38A25 25 0 0 0 45 25"
        fill="none"
        stroke={c[3]}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity=".7"
      />
    </symbol>
  );
}

/** Une bractée de bougainvillier. */
export const bract = (cx: number, cy: number, r: number, deg: number) => {
  const p = (k: number, a: number) => polar(cx, cy, r * k, deg + a).join(" ");
  return `M${cx} ${cy}C${p(0.5, -62)} ${p(0.95, -34)} ${p(1, 0)}C${p(0.95, 34)} ${p(0.5, 62)} ${cx} ${cy}Z`;
};

/** Trois bractées et leurs fleurs, dans un carré de 100 (à poser avec <use>). */
export const BractSymbol = ({
  id,
  c,
  d,
}: {
  id: string;
  c: [string, string, string];
  d: string;
}) => (
  <symbol id={id} viewBox="0 0 100 100">
    {[0, 120, 240].map((a, i) => (
      <path key={a} d={bract(50, 50, 48, a)} fill={c[i]} />
    ))}
    {[0, 120, 240].map((a) => (
      <path
        key={a}
        d={`M50 50L${polar(50, 50, 36, a).join(" ")}`}
        stroke={d}
        strokeWidth="1.8"
        opacity=".55"
      />
    ))}
    {[60, 180, 300].map((a) => {
      const [x, y] = polar(50, 50, 9, a);
      return <circle key={a} cx={x} cy={y} r="4.4" fill="#FFF6D8" />;
    })}
  </symbol>
);

export const Use = ({
  id,
  x,
  y,
  s,
  r = 0,
  o,
}: {
  id: string;
  x: number;
  y: number;
  s: number;
  r?: number;
  o?: number;
}) => (
  <use
    href={`#${id}`}
    x={f(x - s / 2)}
    y={f(y - s / 2)}
    width={s}
    height={s}
    opacity={o}
    transform={r ? `rotate(${r} ${f(x)} ${f(y)})` : undefined}
  />
);

/** Un rameau : une tige courbe et ses feuilles de part et d'autre. */
export function Sprig({
  x,
  y,
  len,
  deg,
  n = 6,
  leafLen = 26,
  leafW = 12,
  fill,
  stem,
  spread = 46,
  bend = 0,
  sw = 1.6,
}: {
  x: number;
  y: number;
  len: number;
  deg: number;
  n?: number;
  leafLen?: number;
  leafW?: number;
  fill: string;
  stem?: string;
  spread?: number;
  /** Courbure totale de la tige, en degrés. */
  bend?: number;
  sw?: number;
}) {
  const steps = n + 1;
  const pts: Array<[number, number, number]> = [[x, y, deg]];
  for (let i = 0; i < steps; i++) {
    const [px, py] = pts[pts.length - 1];
    const a = deg + (bend * (i + 0.5)) / steps;
    const [nx, ny] = polar(px, py, len / steps, a);
    pts.push([nx, ny, a]);
  }
  const d = pts
    .slice(1, -1)
    .map(([px, py, a], i) => {
      const k = 1 - (i / n) * 0.42;
      return (
        leaf(px, py, leafLen * k, leafW * k, a + spread) +
        leaf(px, py, leafLen * k, leafW * k, a - spread)
      );
    })
    .join("");
  const [ex, ey, ea] = pts[pts.length - 1];
  return (
    <>
      <path
        d={`M${pts.map((q) => `${f(q[0])} ${f(q[1])}`).join("L")}`}
        fill="none"
        stroke={stem ?? fill}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d={d + leaf(ex, ey, leafLen * 0.62, leafW * 0.62, ea)} fill={fill} />
    </>
  );
}

/** Un motif au-dessus d'un titre : dessin dans un cadre de `w` × 40. */
export const Mark = ({ w = 40, children }: { w?: number; children: React.ReactNode }) => (
  <svg viewBox={`0 0 ${w} 40`} fill="currentColor" aria-hidden="true">
    {children}
  </svg>
);

/** Une frise ou un fond répété. */
export function Tile({
  id,
  w,
  h,
  scale = 1,
  rot = 0,
  opacity,
  children,
}: {
  id: string;
  w: number;
  h: number;
  scale?: number;
  rot?: number;
  opacity?: number;
  children: React.ReactNode;
}) {
  return (
    <svg className="r-pat" width="100%" height="100%" aria-hidden="true" opacity={opacity}>
      <defs>
        <pattern
          id={id}
          width={w}
          height={h}
          patternUnits="userSpaceOnUse"
          patternTransform={`scale(${scale}) rotate(${rot})`}
        >
          {children}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Courbe fermée et souple passant par tous les points. */
export function smooth(pts: Array<[number, number]>) {
  const n = pts.length;
  const at = (i: number) => pts[(i + n) % n];
  const seg = range(n).map((i) => {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${p2.join(" ")}`;
  });
  return `M${pts[0].join(" ")}${seg.join("")}Z`;
}

/** Tache de peinture : un rond au contour irrégulier. */
export function blob(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number,
  n = 9,
  amp = 0.16,
) {
  const rnd = seeded(seed);
  return smooth(
    range(n).map((i) => {
      const k = 1 - amp + rnd() * amp * 2;
      const a = (i * 2 * Math.PI) / n;
      return [f(cx + Math.cos(a) * rx * k), f(cy + Math.sin(a) * ry * k)] as [number, number];
    }),
  );
}

/**
 * Bande de peinture ou de tissu aux bords irréguliers, en fractions de sa boîte.
 * Le bord dérive doucement (geste de la main), avec un léger tremblé.
 */
export function ragged(seed: number, n = 48, amp = 0.05, side = 0.04): Array<[number, number]> {
  const rnd = seeded(seed);
  const k = (v: number) => Math.round(v * 1000) / 1000;
  const drift = (len: number) => {
    let v = rnd();
    return range(len).map(() => {
      v = Math.min(1, Math.max(0, v + (rnd() - 0.5) * 0.42));
      return v;
    });
  };
  const [top, right, low, left] = [drift(n + 1), drift(13), drift(n + 1), drift(13)];
  const across = (i: number) => side * 0.6 + (i / n) * (1 - side * 1.2);
  return [
    ...top.map((v, i) => [k(across(i)), k(v * amp)] as [number, number]),
    ...right.map(
      (v, i) => [k(1 - v * side), k(amp + ((i + 0.5) / 13) * (1 - 2 * amp))] as [number, number],
    ),
    ...low.map((v, i) => [k(1 - across(i)), k(1 - v * amp)] as [number, number]),
    ...left.map(
      (v, i) => [k(v * side), k(1 - amp - ((i + 0.5) / 13) * (1 - 2 * amp))] as [number, number],
    ),
  ];
}

/** Ces points comme découpe CSS. */
export const clipOf = (pts: Array<[number, number]>) =>
  `polygon(${pts.map(([x, y]) => `${f(x * 100)}% ${f(y * 100)}%`).join(",")})`;

/** Secteur de couronne, de l'angle a1 à a2. */
export function wedge(cx: number, cy: number, r1: number, r2: number, a1: number, a2: number) {
  const [p, q, r, s] = [
    polar(cx, cy, r2, a1),
    polar(cx, cy, r2, a2),
    polar(cx, cy, r1, a2),
    polar(cx, cy, r1, a1),
  ];
  return `M${p.join(" ")}A${r2} ${r2} 0 0 1 ${q.join(" ")}L${r.join(" ")}${r1 ? `A${r1} ${r1} 0 0 0 ${s.join(" ")}` : ""}Z`;
}
