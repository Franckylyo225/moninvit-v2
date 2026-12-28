/**
 * L'atelier des ouvertures assorties : chacune montre l'objet de son thème,
 * fermé (le rideau, l'écrin, la porte du riad), et l'ouvre sur la page.
 * Rien ne bouge que des positions et des opacités : les téléphones modestes suivent.
 */
import * as React from "react";
import {
  box,
  Names,
  u,
  type Hero,
  type NameFit,
  type Pal,
  type ThemeLook,
} from "@/components/invitation-templates/v2/renewed/kit";

/** Ce qu'une scène reçoit. */
export interface Op {
  p: Pal;
  /** Mariage : deux prénoms. Autre événement : son nom seul. */
  a: string;
  b: string;
  couple: boolean;
  initials: string;
  /** « Bonjour Awa », ou la formule du thème. */
  hello: string;
  date: string;
  photo: string | null;
  /** Préfixe des identifiants SVG. */
  id: string;
}

export interface OpeningScene {
  look: ThemeLook;
  /** Durée de l'ouverture, en millisecondes. */
  ms: number;
  scene: (o: Op) => React.ReactNode;
}

const EASE = "cubic-bezier(.62,.02,.22,1)";

/** Un élément qui bouge quand l'invité touche l'écran. */
export function Move({
  to = "none",
  from = "none",
  fade,
  t = 1.2,
  d = 0,
  e = EASE,
  fadeT = 0.4,
  fadeD,
  at,
  origin,
  style,
  children,
}: {
  to?: string;
  from?: string;
  /** Il disparaît en bougeant. */
  fade?: boolean;
  t?: number;
  d?: number;
  e?: string;
  fadeT?: number;
  fadeD?: number;
  at?: [number, number, number, number];
  origin?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <div
      className="ot-m"
      style={
        {
          ...(at ? box(...at) : { position: "absolute", inset: 0 }),
          "--x0": from,
          "--x": to,
          "--o0": 1,
          "--o": fade ? 0 : 1,
          "--t": `${t}s`,
          "--d": `${d}s`,
          "--e": e,
          "--ot": `${fadeT}s`,
          "--od": `${fadeD ?? d}s`,
          transformOrigin: origin,
          ...style,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}

/** Le fond plein écran, qui s'efface. */
export const Veil = ({ bg, t = 0.5, d = 0 }: { bg: string; t?: number; d?: number }) => (
  <div
    className="ot-veil"
    style={{ background: bg, "--t": `${t}s`, "--d": `${d}s` } as React.CSSProperties}
  />
);

/** Un dessin aux coordonnées de la maquette. */
export const Draw = ({
  w = 390,
  h = 844,
  free,
  style,
  children,
}: {
  w?: number;
  h?: number;
  /** Il peut dépasser de son cadre, même sur un téléphone. */
  free?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) => (
  <svg
    className={free ? "ot-a is-free" : "ot-a"}
    viewBox={`0 0 ${w} ${h}`}
    aria-hidden="true"
    style={style}
  >
    {children}
  </svg>
);

/** Le bloc de texte : formule, noms, date, consigne. */
export function Text({
  o,
  y,
  x = 24,
  w = 342,
  h,
  to = 742,
  fit,
  color,
  accent,
  cue,
  tie,
  amp,
  soft,
  align = "center",
  middle,
  names,
  gap = 14,
  cueStyle,
  style,
  children,
}: {
  o: Op;
  y: number;
  x?: number;
  w?: number;
  h?: number;
  /** Sans hauteur : le bas à ne pas dépasser. */
  to?: number;
  fit: NameFit;
  color: string;
  /** Formule et esperluette. */
  accent?: string;
  /** Couleur de la consigne ; `false` : elle est posée ailleurs. */
  cue?: string | false;
  tie?: boolean;
  amp?: React.ReactNode;
  /** Formule en minuscules, plus étroite : pour un médaillon. */
  soft?: boolean;
  align?: "center" | "left";
  /** Centré en hauteur dans son cadre. */
  middle?: boolean;
  names?: React.CSSProperties;
  gap?: number;
  cueStyle?: React.CSSProperties;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <div
      className="ot-txt"
      data-w={fit.w}
      data-h={h ?? to - y}
      style={{
        position: "absolute",
        left: u(x),
        top: u(y),
        width: u(w),
        height: h ? u(h) : undefined,
        display: "flex",
        flexDirection: "column",
        alignItems: align === "left" ? "flex-start" : "center",
        justifyContent: middle ? "center" : undefined,
        textAlign: align,
        color,
        ...style,
      }}
    >
      {o.hello ? (
        <p className={soft ? "ot-cap is-soft" : "ot-cap"} style={{ color: accent }}>
          {o.hello}
        </p>
      ) : null}
      <Names
        h={o as unknown as Hero}
        fit={fit}
        tie={tie}
        amp={amp}
        ampColor={accent}
        style={{ margin: `${u(gap)} 0`, ...names }}
      />
      {o.date ? <p className="ot-date">{o.date}</p> : null}
      {children}
      {cue === false ? null : <Cue color={cue} style={{ marginTop: u(22), ...cueStyle }} />}
    </div>
  );
}

export const Cue = ({ color, style }: { color?: string; style?: React.CSSProperties }) => (
  <p className="ot-cue" style={{ color, ...style }}>
    <i aria-hidden="true" />
    Toucher pour ouvrir
  </p>
);

/** Rectangle qui déborde largement sur les côtés : le mur continue sur un écran large. */
export const wide = (y = 0, h = 844) => `M-1400 ${y}H1790V${y + h}H-1400Z`;

/**
 * Une ouverture dans un mur : deux battants derrière le mur percé, puis l'œil
 * s'avance et passe la porte.
 */
export function Gate({
  hole,
  eye,
  leaf,
  outward,
  zoom = 2.7,
  back,
  front,
  children,
  slide,
}: {
  /** Cadre des battants. */
  hole: [number, number, number, number];
  /** Point vers lequel on s'avance ; le centre de la porte par défaut. */
  eye?: [number, number];
  /** Dessin d'un battant, dans un cadre de la moitié du trou ; le bord libre est à droite. */
  leaf: (side: "l" | "r") => React.ReactNode;
  /** Les battants s'ouvrent vers l'invité, par-dessus le mur. */
  outward?: boolean;
  /** Les battants coulissent au lieu de pivoter. */
  slide?: boolean;
  zoom?: number;
  /** Mur percé, posé devant les battants (derrière s'ils s'ouvrent vers l'invité). */
  back: React.ReactNode;
  /** Détails posés devant tout. */
  front?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const [x, y, w, h] = hole;
  const [ex, ey] = eye ?? [x + w / 2, y + h / 2];
  // Vers l'invité, le volet se rabat contre le mur et reste visible.
  const turn = outward ? -166 : 84;
  const leaves = (
    <div style={{ ...box(x, y, w, h), perspective: u(1100) }}>
      {(["l", "r"] as const).map((s) => (
        <Move
          key={s}
          t={1.15}
          to={
            slide
              ? `translateX(${s === "l" ? "-102%" : "102%"})`
              : `rotateY(${s === "l" ? turn : -turn}deg)`
          }
          origin={s === "l" ? "0 50%" : "100% 50%"}
          at={[s === "l" ? 0 : w / 2, 0, w / 2, h]}
          style={outward ? { backfaceVisibility: "visible" } : undefined}
        >
          <Draw w={w / 2} h={h} free>
            {s === "l" ? (
              leaf("l")
            ) : (
              <g transform={`translate(${w / 2} 0) scale(-1 1)`}>{leaf("r")}</g>
            )}
          </Draw>
        </Move>
      ))}
    </div>
  );
  return (
    <Move
      to={`scale(${zoom})`}
      t={1.25}
      d={0.5}
      e="cubic-bezier(.5,0,.75,.4)"
      fade
      fadeT={0.45}
      fadeD={1.1}
      origin={`${u(ex)} ${u(ey)}`}
    >
      {outward ? null : leaves}
      {back}
      {outward ? leaves : null}
      {front}
      {children}
    </Move>
  );
}

/** Deux pans qui s'écartent : rideau, étoffe, feuillage. */
export function Part({
  t = 1.3,
  d = 0.05,
  squeeze = 1,
  tilt = 0,
  children,
}: {
  t?: number;
  d?: number;
  /** Largeur gardée en s'ouvrant : un rideau se resserre. */
  squeeze?: number;
  tilt?: number;
  children: (side: "l" | "r") => React.ReactNode;
}) {
  return (
    <>
      {(["l", "r"] as const).map((s) => {
        const k = s === "l" ? -1 : 1;
        return (
          <Move
            key={s}
            t={t}
            d={d}
            origin={s === "l" ? "0 0" : "100% 0"}
            to={`translateX(calc(var(--side)*${k})) rotate(${tilt * -k}deg) scaleX(${squeeze})`}
          >
            {children(s)}
          </Move>
        );
      })}
    </>
  );
}

/** La moitié gauche de l'écran, prolongée vers l'extérieur. */
export const HALF = "M-1400 -20H195V864H-1400Z";

/** Deux battants plein écran, qui pivotent vers l'invité. */
export const Doors = ({
  t = 1.35,
  d = 0.1,
  turn = 104,
  children,
}: {
  t?: number;
  d?: number;
  turn?: number;
  children: (side: "l" | "r") => React.ReactNode;
}) => (
  <div style={{ position: "absolute", inset: 0, perspective: u(1400) }}>
    {(["l", "r"] as const).map((s) => (
      <Move
        key={s}
        t={t}
        d={d}
        origin={
          s === "l" ? `calc(${u(195)} - var(--side)) 50%` : `calc(${u(195)} + var(--side)) 50%`
        }
        to={`rotateY(${s === "l" ? -turn : turn}deg)`}
        fade
        fadeT={0.3}
        fadeD={d + t * 0.72}
      >
        {children(s)}
      </Move>
    ))}
  </div>
);

/**
 * Un mur percé d'une forme, que ferme un bouchon portant les prénoms : le
 * bouchon s'efface, puis l'œil passe par la forme.
 */
export function Iris({
  c = [195, 422],
  zoom = 3.4,
  spin = 0,
  plugTo = "scale(.86)",
  wall,
  ring,
  plug,
}: {
  c?: [number, number];
  zoom?: number;
  /** Rotation de la couronne pendant l'ouverture, en degrés. */
  spin?: number;
  plugTo?: string;
  wall: React.ReactNode;
  ring?: React.ReactNode;
  plug: React.ReactNode;
}) {
  const origin = `${u(c[0])} ${u(c[1])}`;
  return (
    <>
      <Move
        to={`scale(${zoom})`}
        origin={origin}
        t={1.35}
        d={0.2}
        e="cubic-bezier(.6,0,.6,.7)"
        fade
        fadeT={0.35}
        fadeD={1.15}
      >
        {wall}
        {ring ? (
          <Move to={`rotate(${spin}deg)`} origin={origin} t={1.5}>
            {ring}
          </Move>
        ) : null}
      </Move>
      <Move to={plugTo} origin={origin} t={0.6} fade fadeT={0.45}>
        {plug}
      </Move>
    </>
  );
}

/** Le même dessin, retourné pour le côté droit. */
export const Flip = ({ s, children }: { s: "l" | "r"; children: React.ReactNode }) =>
  s === "l" ? <>{children}</> : <g transform="translate(390 0) scale(-1 1)">{children}</g>;

/** Le texte posé sur un objet qui s'ouvre en deux s'efface d'abord. */
export const Fade = ({
  t = 0.3,
  d = 0,
  to,
  children,
}: {
  t?: number;
  d?: number;
  to?: string;
  children: React.ReactNode;
}) => (
  <Move fade fadeT={t} fadeD={d} t={t + 0.2} d={d} to={to}>
    {children}
  </Move>
);

export { u, box };
