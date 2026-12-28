/**
 * Ce que partagent les anniversaires, les galas et les hommages : la photo mène,
 * la typographie fait le style. Les effets viennent du
 * cadrage (panneaux, reflet, marge), de la couleur (noir et blanc, bichrome)
 * et de la taille des lettres. Seuls les hommages portent un ornement : des ailes
 * dorées autour du portrait (ailes.tsx) ou une gerbe de fleurs (fleurs.tsx).
 */
import * as React from "react";
import { Caption, Cta, Names, Photo, box, u, type Hero, type NameFit } from "../kit";
import { defineDoux } from "./doux";

export { LARGE, SIDE } from "./doux";

const MODE_CSS = `
§ .m-cote{position:absolute;z-index:2;margin:0;writing-mode:vertical-rl;transform:rotate(180deg);font-family:var(--body);font-weight:600;font-size:15px;line-height:1.2;letter-spacing:.04em;white-space:nowrap}
§ .m-host{margin:0;font-family:var(--body);font-weight:600;font-size:17px;line-height:1.35;text-wrap:balance}
§ .m-num{display:block;margin:0;font-family:var(--disp);font-weight:var(--dw);line-height:1;white-space:nowrap;font-variant-numeric:lining-nums}
§ .m-flou img{filter:blur(22px) saturate(1.1);transform:scale(1.18)}
:root.light-device § .m-flou img{filter:none;opacity:.3}
`;

/** Tout se cale à gauche, comme dans une revue. */
export const GAUCHE = `
§ .k-sec,§ .k-band,§ .k-rsvp,§ .k-foot{align-items:flex-start;text-align:left}
§ .k-band{padding-left:24px;padding-right:24px}
§ .k-chips{justify-content:flex-start}
§ .k-cdr>div{align-items:flex-start}
§ .k-cdr>div+div{padding-left:16px}
`;

/** Les photos de la page vont d'un bord à l'autre. */
export const PLEIN = `
§ .k-fig{padding-left:0;padding-right:0}
§ .k-fig .k-img{height:430px;border-radius:0}
`;

/** Des titres et un compte à rebours d'affiche. */
export const FORT = `
§ .k-cdd b{font-size:168px;line-height:.9}
§ .k-cdr b{font-size:46px}
`;

export const GRIS: React.CSSProperties = { filter: "grayscale(1) contrast(1.06)" };

export const defineMode = (t: Parameters<typeof defineDoux>[0]) =>
  defineDoux({ R: 2, ...t, css: MODE_CSS + (t.css ?? "") });

/**
 * Phrase, nom, puis ce qui suit selon le type : l'âge, l'organisateur ou les
 * dates de vie ; la date, le lieu et le bouton.
 */
export function Bloc({
  h,
  fit,
  ink,
  soft,
  cap,
  btn,
  btnInk,
  lead = 26,
  gap = 8,
  line,
  caption = true,
  name = true,
  sub = true,
  cta = true,
  style,
  nameStyle,
  after,
  children,
}: {
  h: Hero;
  fit: NameFit;
  ink?: string;
  soft?: string;
  cap?: string;
  btn?: string;
  btnInk?: string;
  /** Corps de l'âge ou des dates de vie, en pixels de la maquette. */
  lead?: number;
  gap?: number;
  /** Un filet avant la date de la cérémonie. */
  line?: React.CSSProperties;
  caption?: boolean;
  name?: boolean;
  sub?: boolean;
  cta?: boolean;
  style?: React.CSSProperties;
  nameStyle?: React.CSSProperties;
  /** Entre le nom et la suite ; `children` vient avant la date. */
  after?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const host = h.type !== "anniversaire" && h.type !== "hommage";
  return (
    <div className="d-in" style={{ color: ink, ...style }}>
      {caption ? <Caption h={h} color={cap ?? h.p.eb} /> : null}
      {name ? (
        <Names h={h} fit={fit} color={ink} style={{ margin: `${gap}px 0 0`, ...nameStyle }} />
      ) : null}
      {after}
      {sub && h.sub ? (
        host ? (
          <p className="m-host" style={{ marginTop: 12, color: cap ?? h.p.eb }}>
            {h.sub}
          </p>
        ) : (
          <p
            className="d-age"
            style={{
              marginTop: 10,
              color: cap ?? h.p.eb,
              fontSize: `max(17px, ${u(h.sub.length > 22 ? Math.min(lead, 19) : lead)})`,
            }}
          >
            {vie(h.sub)}
          </p>
        )
      ) : null}
      {children}
      {line && (h.date || h.place) ? (
        <span
          aria-hidden="true"
          className="d-line"
          style={{ width: 56, margin: "18px auto 0", ...line }}
        />
      ) : null}
      {h.date ? (
        <p className="r-date" style={{ marginTop: 16 }}>
          {h.date}
        </p>
      ) : null}
      {h.place ? (
        <p className="r-place" style={{ color: soft }}>
          {h.place}
        </p>
      ) : null}
      {cta ? <Cta h={h} bg={btn} ink={btnInk} style={{ marginTop: 22 }} /> : null}
    </div>
  );
}

/** « 3 avril 1939 – 28 novembre 2026 » se coupe au tiret, jamais dans une date. */
function vie(sub: string) {
  const [from, dash, to] = sub.split(/(\s+[–—-]\s+)/);
  const tenue = (x: string) => x.replace(/\s+/g, "\u00a0");
  return to && from.length < 22 && to.length < 22
    ? `${tenue(from)}\u00a0${dash.trim()} ${tenue(to)}`
    : sub;
}

/** Un dégradé posé sur la photo. */
export function Voile({ bg, style }: { bg: string; style?: React.CSSProperties }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: bg, ...style }} />
  );
}

/** La photo derrière tout le haut de page ; sans photo, un aplat et l'initiale. */
export function Fond({
  h,
  focus = "50% 24%",
  tone,
  ink,
  bg,
  imgStyle,
  children,
}: {
  h: Hero;
  focus?: string;
  tone: string;
  ink: string;
  /** Couleur du haut de page, où l'aplat se fond. */
  bg: string;
  imgStyle?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <Photo
      h={h}
      at={h.photo ? undefined : [0, 0, 390, 420]}
      style={{ zIndex: -1 }}
      focus={focus}
      tone={tone}
      ink={ink}
      size={24}
      imgStyle={imgStyle}
    >
      {h.photo ? children : <Voile bg={`linear-gradient(transparent 64%,${bg})`} />}
    </Photo>
  );
}

/** Une fenêtre `at` sur une photo plus grande placée en `of` : panneaux, décalages. */
export function Panneau({
  h,
  at,
  of,
  hidden,
  ...photo
}: {
  h: Hero;
  at: [number, number, number, number];
  of: [number, number, number, number];
  /** Les panneaux suivants répètent la même photo : inutile de la relire. */
  hidden?: boolean;
} & Pick<React.ComponentProps<typeof Photo>, "focus" | "tone" | "ink" | "size" | "imgStyle">) {
  return (
    <div aria-hidden={hidden || undefined} style={{ ...box(...at), overflow: "hidden" }}>
      {h.photo ? (
        <Photo h={h} at={[of[0] - at[0], of[1] - at[1], of[2], of[3]]} {...photo} />
      ) : (
        <Photo h={hidden ? { ...h, initials: "" } : h} {...photo} />
      )}
    </div>
  );
}

/** Une petite ligne à la verticale, dans la marge. */
export function Cote({
  x,
  y,
  color,
  children,
}: {
  x: number;
  y: number;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <p aria-hidden="true" className="m-cote" style={{ left: u(x), top: u(y), color }}>
      {children}
    </p>
  );
}

export const jour = (h: Hero, sep = " . ") => [h.dd, h.mm, h.yyyy].filter(Boolean).join(sep);
