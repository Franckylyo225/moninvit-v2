/**
 * Les hommages à cadre doré : un portrait dans un cercle ou une arche, porté par
 * deux ailes de plumes qui battent lentement. Chaque aile est un calque à part :
 * le navigateur ne fait que le tourner, sans jamais le redessiner.
 */
import * as React from "react";
import { f, polar, range, rays, seeded } from "../art";
import { Photo, box, u, type Hero, type Ornaments } from "../kit";

/** Or clair, or, or soutenu, or bruni. */
export const OR = ["#FFF0C2", "#EBC873", "#C99A42", "#93692A"] as const;

export const AILES_CSS = `
@keyframes a-bat{0%,100%{transform:rotate(4deg)}50%{transform:rotate(-7deg) scaleX(.95)}}
@keyframes a-rem{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(4deg)}}
@keyframes a-lueur{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes a-tour{to{transform:rotate(360deg)}}
@keyframes a-plume{0%{transform:translate(0,-20px) rotate(-24deg);opacity:0}12%{opacity:.9}50%{transform:translate(18px,170px) rotate(28deg)}85%{opacity:.8}100%{transform:translate(-8px,380px) rotate(-18deg);opacity:0}}
§ .a-aile,§ .a-aile>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;transform-origin:5% 67.4%}
§ .a-aile{animation:a-bat 5.6s ease-in-out infinite;will-change:transform}
§ .a-aile>.a-rem{animation:a-rem 5.6s ease-in-out .35s infinite;will-change:transform}
§ .a-lueur{animation:a-lueur 5.6s ease-in-out infinite}
§ .a-tour{animation:a-tour 140s linear infinite}
§ .a-plume{position:absolute;opacity:0;animation:a-plume 15s ease-in-out infinite}
:root.light-device § .a-aile>.a-rem,:root.light-device § .a-tour,:root.light-device § .a-lueur{animation:none}
:root.light-device § .a-plume{display:none}
@media (prefers-reduced-motion:reduce){§ .a-aile,§ .a-aile>.a-rem,§ .a-tour,§ .a-lueur{animation:none}§ .a-plume{display:none}}
`;

// ---------- Une plume, puis une aile ----------

/** Une plume de la base (x, y) vers la pointe, un peu cambrée. */
function plume(x: number, y: number, len: number, w: number, deg: number, bend = 0) {
  const a = ((deg - 90) * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const at = (t: number, k: number) => {
    const n = k * w + bend * t * t;
    return `${f(x + c * t * len - s * n)} ${f(y + s * t * len + c * n)}`;
  };
  return {
    vane: `M${at(0, 0.1)}C${at(0.25, 0.58)} ${at(0.72, 0.62)} ${at(0.96, 0.2)}Q${at(1.03, 0)} ${at(0.95, -0.14)}C${at(0.74, -0.48)} ${at(0.3, -0.46)} ${at(0, -0.1)}Z`,
    shaft: `M${at(0, 0)}Q${at(0.5, 0)} ${at(0.93, 0)}`,
  };
}

const ARM: Array<[number, number]> = [
  [12, 182],
  [0, 96],
  [44, 24],
  [124, 16],
];
function onArm(t: number): [number, number] {
  const k = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
  return [0, 1].map((j) => k.reduce((n, v, i) => n + v * ARM[i][j], 0)) as [number, number];
}

/** Un rang de plumes le long du bras, de la pointe vers la racine. */
const rang = (n: number, k: number, w: number, from = 0) =>
  range(n).map((i) => {
    const t = 1 - (i / (n - 1)) * (1 - from);
    const [x, y] = onArm(t);
    const len = k * (72 + 54 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.72)));
    return plume(x, y, len, w, 174 - 92 * t ** 0.9, 12 * k);
  });

const REMIGES = rang(13, 1, 21);
const COUVERTES = rang(12, 0.62, 18);
const PETITES = rang(12, 0.34, 15);

function Rang({ d, fill, edge }: { d: typeof REMIGES; fill: string; edge: string }) {
  return (
    <>
      {d.map((p, i) => (
        <React.Fragment key={i}>
          <path d={p.vane} fill={fill} stroke={edge} strokeWidth=".9" />
          <path d={p.shaft} fill="none" stroke={edge} strokeWidth=".8" opacity=".55" />
        </React.Fragment>
      ))}
    </>
  );
}

function Aile({ id, souple }: { id: string; souple?: boolean }) {
  const grad = (k: string, a: string, b: string, c: string) => (
    <linearGradient
      id={`${id}-${k}`}
      gradientUnits="userSpaceOnUse"
      x1="10"
      y1="60"
      x2="220"
      y2="200"
    >
      <stop offset="0" stopColor={a} />
      <stop offset=".55" stopColor={b} />
      <stop offset="1" stopColor={c} />
    </linearGradient>
  );
  return (
    <div className="a-aile">
      <svg viewBox="0 0 240 270" className={souple ? "a-rem" : undefined}>
        <defs>{grad("a", OR[2], OR[1], OR[0])}</defs>
        <Rang d={REMIGES} fill={`url(#${id}-a)`} edge={OR[3]} />
      </svg>
      <svg viewBox="0 0 240 270">
        <defs>
          {grad("b", OR[1], OR[0], OR[1])}
          {grad("c", OR[0], "#FFF9E6", OR[1])}
        </defs>
        <Rang d={COUVERTES} fill={`url(#${id}-b)`} edge="#B5853A" />
        <Rang d={PETITES} fill={`url(#${id}-c)`} edge="#C99A42" />
        <path
          d={`M${ARM[0].join(" ")}C${ARM.slice(1)
            .map((p) => p.join(" "))
            .join(" ")}`}
          fill="none"
          stroke={OR[1]}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/** La paire d'ailes : `x` est l'écart de chaque attache au centre, `w` la largeur d'une aile. */
export function Ailes({
  h,
  y,
  x,
  w,
  tilt = 0,
  souple,
  z,
  bas,
}: {
  h: Hero;
  /** Hauteur de l'attache, en pixels de la maquette. */
  y: number;
  x: number;
  w: number;
  /** Ouverture : positif, les ailes s'abaissent. */
  tilt?: number;
  /** Les grandes plumes suivent avec un léger retard. */
  souple?: boolean;
  z?: number;
  /** Rien ne dépasse sous cette hauteur : le pied de l'arche. */
  bas?: number;
}) {
  const hh = (w * 270) / 240;
  const top = y - hh * 0.674;
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: z,
        pointerEvents: "none",
        clipPath: bas ? `inset(-90px -90px calc(100% - ${u(bas)}) -90px)` : undefined,
      }}
    >
      {[1, -1].map((s) => (
        <div
          key={s}
          style={{
            ...box(s > 0 ? 195 + x - w * 0.05 : 195 - x - w * 0.95, top, w, hh),
            transform: s < 0 ? "scaleX(-1)" : undefined,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transformOrigin: "5% 67.4%",
              transform: `rotate(${tilt}deg)`,
            }}
          >
            <Aile id={`${h.id}-${s < 0 ? "g" : "d"}`} souple={souple} />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Le cadre du portrait ----------

/** Un cercle ou une arche, cerclé d'or, avec un filet détaché autour. */
export function Cadre({
  h,
  at: [x, y, w, hh],
  arche,
  jeu = 8,
  bg,
  double,
  ...photo
}: {
  h: Hero;
  at: [number, number, number, number];
  arche?: boolean;
  /** Distance du filet extérieur. */
  jeu?: number;
  /** Couleur de la page, entre l'or et la photo. */
  bg: string;
  double?: boolean;
} & Pick<React.ComponentProps<typeof Photo>, "focus" | "tone" | "ink" | "size" | "imgStyle">) {
  const rond = (r: number) => (arche ? `${u(r)} ${u(r)} 0 0` : "50%");
  const or = `linear-gradient(135deg,${OR[0]},${OR[2]} 30%,${OR[1]} 52%,${OR[3]} 78%,${OR[1]})`;
  return (
    <div style={{ ...box(x, y, w, hh), zIndex: 1 }}>
      {double ? (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: u(-jeu),
            border: `1.5px solid ${OR[2]}`,
            borderRadius: rond(w / 2 + jeu),
          }}
        />
      ) : null}
      <div style={{ position: "absolute", inset: 0, background: or, borderRadius: rond(w / 2) }} />
      <div
        style={{ position: "absolute", inset: u(4), background: bg, borderRadius: rond(w / 2 - 4) }}
      />
      <Photo h={h} {...photo} style={{ inset: u(9), borderRadius: rond(w / 2 - 9) }} />
    </div>
  );
}

/** L'auréole, posée au-dessus du portrait. */
export function Aureole({ y, w = 120 }: { y: number; w?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="a-lueur"
      viewBox="0 0 120 34"
      style={{ ...box(195 - w / 2, y, w, (w * 34) / 120), zIndex: 2, overflow: "visible" }}
    >
      <ellipse
        cx="60"
        cy="17"
        rx="54"
        ry="12"
        fill="none"
        stroke={OR[1]}
        strokeWidth="9"
        opacity=".28"
      />
      <ellipse cx="60" cy="17" rx="54" ry="12" fill="none" stroke={OR[2]} strokeWidth="4" />
      <ellipse cx="60" cy="16.4" rx="54" ry="12" fill="none" stroke={OR[0]} strokeWidth="1.4" />
    </svg>
  );
}

/** Des rayons fins qui tournent très lentement derrière le portrait. */
export function Rayons({
  y,
  r,
  color = OR[2],
  o = 0.5,
}: {
  y: number;
  r: number;
  color?: string;
  o?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      className="a-tour"
      viewBox="0 0 400 400"
      style={{ ...box(195 - r, y - r, r * 2, r * 2), opacity: o }}
    >
      <path d={rays(200, 200, 72, 96, 196)} stroke={color} strokeWidth="1" />
      <path d={rays(200, 200, 72, 96, 164, 2.5, 362.5)} stroke={color} strokeWidth=".7" />
    </svg>
  );
}

/** Des points de lumière autour du portrait. */
export function Eclats({
  y,
  r,
  seed = 5,
  n = 14,
}: {
  y: number;
  r: number;
  seed?: number;
  n?: number;
}) {
  const rnd = seeded(seed);
  return (
    <svg aria-hidden="true" className="r-art" viewBox="0 0 390 520" style={{ overflow: "visible" }}>
      {range(n).map((i) => {
        const [cx, cy] = polar(195, y, r + rnd() * 46, (i * 360) / n + rnd() * 16);
        return (
          <circle
            key={i}
            className={i % 3 ? undefined : "r-twk"}
            cx={cx}
            cy={cy}
            r={f(1.2 + rnd() * 1.8)}
            fill={OR[i % 2 ? 1 : 2]}
          />
        );
      })}
    </svg>
  );
}

/** Deux ou trois plumes qui descendent, l'une après l'autre. */
export function Plumes({ at }: { at: Array<[number, number, number]> }) {
  const p = plume(20, 4, 62, 20, 180, 5);
  return (
    <>
      {at.map(([x, y, delay], i) => (
        <svg
          key={i}
          aria-hidden="true"
          className="a-plume"
          viewBox="0 0 40 72"
          style={{ left: u(x), top: u(y), width: u(20), zIndex: 2, animationDelay: `${delay}s` }}
        >
          <path d={p.vane} fill={OR[1]} stroke={OR[2]} strokeWidth="1" />
          <path d={p.shaft} fill="none" stroke={OR[3]} strokeWidth="1" opacity=".6" />
        </svg>
      ))}
    </>
  );
}

const PETITE = rang(8, 1, 26);
/** Une petite paire d'ailes, au-dessus de quelques titres et au bas de la page. */
export const orneAiles: Ornaments = {
  mark: (
    <svg viewBox="0 0 480 250" aria-hidden="true">
      {[1, -1].map((s) => (
        <g key={s} transform={`translate(${240 + s * 6} -10) scale(${s} 1)`}>
          {PETITE.map((p, i) => (
            <path
              key={i}
              d={p.vane}
              fill={i % 2 ? OR[1] : OR[2]}
              stroke={OR[3]}
              strokeWidth="1.6"
            />
          ))}
        </g>
      ))}
    </svg>
  ),
};
