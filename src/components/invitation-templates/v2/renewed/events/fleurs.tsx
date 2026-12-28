/**
 * Les fleurs des hommages : lys, roses blanches et chrysanthèmes, sur du
 * feuillage d'olivier ou d'eucalyptus. Des gerbes posées au bord de la page,
 * jamais sur un visage ni sous un texte.
 */
import * as React from "react";
import { Sprig, Use, f, leaf, petal, polar, range } from "../art";
import type { Ornaments } from "../kit";

export const FLEURS_CSS = `
@keyframes f-brise{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.6deg)}}
§ .f-gerbe{position:absolute;display:block;overflow:visible;pointer-events:none;animation:f-brise 9s ease-in-out infinite;will-change:transform}
:root.light-device § .f-gerbe{animation:none}
@media (prefers-reduced-motion:reduce){§ .f-gerbe{animation:none}}
`;

export interface Tons {
  /** Bord, corps et cœur des pétales. */
  p: [string, string, string];
  /** Trait fin des pétales. */
  trait: string;
  /** Feuillage : clair, foncé. */
  f: [string, string];
  /** Étamines. */
  or: string;
}

/** Un pétale de lys : large au milieu, pointu, avec sa nervure. */
function Lys({ id, c }: { id: string; c: Tons }) {
  return (
    <symbol id={`${id}-lys`} viewBox="0 0 100 100" overflow="visible">
      <defs>
        <radialGradient id={`${id}-lg`} gradientUnits="userSpaceOnUse" cx="50" cy="50" r="50">
          <stop offset="0" stopColor={c.p[2]} />
          <stop offset=".42" stopColor={c.p[1]} />
          <stop offset="1" stopColor={c.p[0]} />
        </radialGradient>
      </defs>
      {[30, 150, 270, 90, 210, 330].map((a, i) => (
        <React.Fragment key={a}>
          <path
            d={leaf(50, 50, i < 3 ? 48 : 50, i < 3 ? 25 : 31, a, 0.55)}
            fill={`url(#${id}-lg)`}
            stroke={c.trait}
            strokeWidth=".8"
          />
          <path
            d={`M50 50L${polar(50, 50, 38, a).join(" ")}`}
            stroke={c.trait}
            strokeWidth=".9"
            opacity=".7"
          />
        </React.Fragment>
      ))}
      {range(6).map((i) => {
        const [x, y] = polar(50, 50, 17 + (i % 2) * 4, i * 60 + 4);
        return (
          <g key={i}>
            <path d={`M50 50L${x} ${y}`} stroke={c.f[0]} strokeWidth="1.1" />
            <ellipse
              cx={x}
              cy={y}
              rx="3.4"
              ry="1.7"
              fill={c.or}
              transform={`rotate(${i * 60 + 4} ${x} ${y})`}
            />
          </g>
        );
      })}
    </symbol>
  );
}

/** Une rose pleine : des rangs de pétales de plus en plus serrés. */
function Rose({ id, c }: { id: string; c: Tons }) {
  const rangs: Array<[number, number, number, number]> = [
    [7, 47, 40, 0],
    [6, 37, 35, 24],
    [5, 27, 29, 8],
    [4, 18, 21, 40],
  ];
  return (
    <symbol id={`${id}-rose`} viewBox="0 0 100 100" overflow="visible">
      <defs>
        <radialGradient id={`${id}-rg`} gradientUnits="userSpaceOnUse" cx="50" cy="50" r="48">
          <stop offset="0" stopColor={c.p[2]} />
          <stop offset=".5" stopColor={c.p[1]} />
          <stop offset="1" stopColor={c.p[0]} />
        </radialGradient>
      </defs>
      {rangs.map(([n, len, w, rot], r) =>
        range(n).map((i) => (
          <path
            key={`${r}${i}`}
            d={petal(50, 50, len, w, rot + (i * 360) / n)}
            fill={`url(#${id}-rg)`}
            stroke={c.trait}
            strokeWidth=".9"
          />
        )),
      )}
      <path
        d="M43 51a7.5 7.5 0 0 1 14-3 6 6 0 0 1-10 6 4 4 0 0 1 5-5"
        fill="none"
        stroke={c.trait}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </symbol>
  );
}

/** Un chrysanthème : quatre couronnes de pétales étroits. */
function Chrys({ id, c }: { id: string; c: Tons }) {
  const rangs: Array<[number, number, number]> = [
    [22, 48, 10],
    [19, 38, 9],
    [15, 27, 8],
    [10, 16, 7],
  ];
  return (
    <symbol id={`${id}-chrys`} viewBox="0 0 100 100" overflow="visible">
      <defs>
        <radialGradient id={`${id}-cg`} gradientUnits="userSpaceOnUse" cx="50" cy="50" r="48">
          <stop offset="0" stopColor={c.p[2]} />
          <stop offset=".55" stopColor={c.p[1]} />
          <stop offset="1" stopColor={c.p[0]} />
        </radialGradient>
      </defs>
      {rangs.map(([n, len, w], r) => (
        <path
          key={r}
          d={range(n)
            .map((i) => petal(50, 50, len, w, r * 7 + (i * 360) / n))
            .join("")}
          fill={`url(#${id}-cg)`}
          stroke={c.trait}
          strokeWidth=".7"
        />
      ))}
      <circle cx="50" cy="50" r="5" fill={c.or} opacity=".75" />
    </symbol>
  );
}

const Bouton = ({ x, y, s, r, c }: { x: number; y: number; s: number; r: number; c: Tons }) => (
  <g transform={`rotate(${r} ${x} ${y})`}>
    <path d={leaf(x, y, s, s * 0.52, 0, 0.5)} fill={c.p[1]} stroke={c.trait} strokeWidth=".9" />
    <path d={leaf(x - s * 0.07, y, s * 0.88, s * 0.22, -5, 0.5)} fill={c.p[0]} opacity=".8" />
    <path
      d={leaf(x, y + 1, s * 0.4, s * 0.3, 26) + leaf(x, y + 1, s * 0.4, s * 0.3, -26)}
      fill={c.f[1]}
    />
  </g>
);

type Fleur = "lys" | "rose" | "chrys";
/** Branche : x, y, longueur, angle, courbure, feuilles, longueur et largeur de feuille. */
type Branche = [number, number, number, number, number, number, number, number];

export interface Gerbe {
  box: [number, number];
  branches: Branche[];
  fleurs: Array<[Fleur, number, number, number, number]>;
  boutons?: Array<[number, number, number, number]>;
}

/** Une gerbe en angle : née en bas à gauche, elle s'ouvre vers le haut et la droite. */
export const angle = (a: Fleur, b: Fleur = a): Gerbe => ({
  box: [220, 220],
  branches: [
    [40, 184, 176, 8, 14, 8, 34, 14],
    [44, 184, 172, 82, -14, 8, 34, 14],
    [44, 180, 150, 40, 10, 7, 32, 14],
    [30, 190, 130, -16, 10, 6, 28, 12],
    [40, 196, 130, 106, -8, 6, 28, 12],
    [44, 180, 128, 62, -18, 6, 26, 11],
  ],
  fleurs: [
    [b, 108, 172, 66, 20],
    [b, 40, 106, 62, -14],
    [a, 56, 164, 104, 6],
    [b, 104, 112, 52, 40],
  ],
  boutons: [
    [140, 90, 30, 46],
    [70, 62, 28, 12],
    [164, 168, 28, 84],
  ],
});

/** Une guirlande basse, sur toute la largeur. */
export const guirlande = (a: Fleur, b: Fleur = a): Gerbe => ({
  box: [390, 130],
  branches: [
    [60, 100, 150, 70, 28, 8, 30, 12],
    [330, 100, 150, -70, -28, 8, 30, 12],
    [44, 96, 90, 14, 20, 5, 28, 12],
    [346, 96, 90, -14, -20, 5, 28, 12],
    [70, 112, 110, 96, -8, 6, 26, 11],
    [320, 112, 110, -96, 8, 6, 26, 11],
    [20, 100, 74, -20, 10, 4, 26, 12],
    [370, 100, 74, 20, -10, 4, 26, 12],
  ],
  fleurs: [
    [b, 92, 104, 56, 10],
    [b, 298, 104, 56, -10],
    [a, 38, 92, 88, -8],
    [a, 352, 92, 88, 14],
    [b, 132, 116, 38, 30],
    [b, 258, 116, 38, 60],
  ],
  boutons: [
    [82, 66, 24, 26],
    [308, 66, 24, -26],
  ],
});

/** Un rameau qui retombe du haut de la page, chargé de fleurs près de l'attache. */
export const retombee = (a: Fleur, b: Fleur = a): Gerbe => ({
  box: [220, 380],
  branches: [
    [30, 6, 330, 158, 30, 13, 36, 14],
    [70, 0, 270, 146, 38, 11, 34, 13],
    [16, 20, 230, 176, 10, 9, 32, 13],
    [110, -4, 170, 130, 40, 7, 30, 12],
  ],
  fleurs: [
    [b, 124, 48, 62, 20],
    [b, 44, 128, 68, -10],
    [a, 58, 54, 116, 10],
    [b, 106, 116, 54, 40],
    [b, 72, 196, 44, 0],
  ],
  boutons: [
    [150, 104, 30, 150],
    [92, 244, 28, 170],
    [46, 206, 26, 196],
  ],
});

/** Pose une gerbe. `flip` la retourne ; elle bouge à peine, comme sous une brise. */
export function Fleurs({
  id,
  g,
  c,
  style,
  flip,
  origin = "12% 88%",
  rond,
}: {
  id: string;
  g: Gerbe;
  c: Tons;
  style: React.CSSProperties;
  flip?: "x" | "y" | "xy";
  origin?: string;
  /** Feuilles rondes d'eucalyptus plutôt que feuilles d'olivier. */
  rond?: boolean;
}) {
  const [w, h] = g.box;
  const m =
    flip === "x"
      ? `translate(${w} 0) scale(-1 1)`
      : flip === "y"
        ? `translate(0 ${h}) scale(1 -1)`
        : flip === "xy"
          ? `translate(${w} ${h}) scale(-1 -1)`
          : undefined;
  const has = (k: Fleur) => g.fleurs.some((x) => x[0] === k);
  return (
    <svg
      aria-hidden="true"
      className="f-gerbe"
      viewBox={`0 0 ${w} ${h}`}
      style={{ transformOrigin: origin, ...style }}
    >
      <defs>
        {has("lys") ? <Lys id={id} c={c} /> : null}
        {has("rose") ? <Rose id={id} c={c} /> : null}
        {has("chrys") ? <Chrys id={id} c={c} /> : null}
      </defs>
      <g transform={m}>
        {g.branches.map(([x, y, len, deg, bend, n, l, lw], i) => (
          <Sprig
            key={i}
            x={x}
            y={y}
            len={len}
            deg={deg}
            bend={bend}
            n={n}
            leafLen={rond ? l * 0.72 : l}
            leafW={rond ? lw * 1.75 : lw}
            fill={c.f[i % 2]}
            stem={c.f[1]}
            sw={1.4}
          />
        ))}
        {(g.boutons ?? []).map(([x, y, s, r], i) => (
          <Bouton key={i} x={x} y={y} s={s} r={r} c={c} />
        ))}
        {g.fleurs.map(([k, x, y, s, r], i) => (
          <Use key={i} id={`${id}-${k}`} x={x} y={y} s={s} r={r} />
        ))}
      </g>
    </svg>
  );
}

/** Une fleur seule, au-dessus de quelques titres et au bas de la page. */
export const orneFleur = (kind: Fleur): Ornaments => ({
  mark: (
    <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
      {kind === "rose" ? (
        <>
          {range(5).map((i) => {
            const [x, y] = polar(20, 20, 9.4, i * 72);
            return <circle key={i} cx={x} cy={y} r="8.2" opacity=".42" />;
          })}
          <circle cx="20" cy="20" r="6.4" />
        </>
      ) : (
        range(kind === "lys" ? 6 : 12).map((i) => (
          <path
            key={i}
            d={
              kind === "lys"
                ? leaf(20, 20, 19, i % 2 ? 11 : 9, i * 60, 0.55)
                : leaf(20, 20, i % 2 ? 19 : 15, 5.4, i * 30, 0.62)
            }
            opacity={i % 2 ? 1 : 0.6}
          />
        ))
      )}
    </svg>
  ),
});
