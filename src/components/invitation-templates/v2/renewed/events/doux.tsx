/**
 * La structure des thèmes de baptême : la photo, un beau prénom, une couleur
 * douce. Ni motif, ni objet dessiné, dans le haut de page comme dans la suite.
 * Les anniversaires, galas et hommages partent de la même base (voir mode.tsx).
 */
import * as React from "react";
import {
  Caption,
  Cta,
  Names,
  defineTheme,
  u,
  type Hero,
  type NameFit,
  type RenewedSpec,
} from "../kit";

const DOUX_CSS = `
§ .r-cap,§ .k-eb{letter-spacing:.01em;text-transform:none;font-weight:500;font-size:16px}
§ .k-sec{padding-top:92px}
§ .k-h2{margin-top:8px;line-height:1.08}
§ .k-p{font-size:17px;line-height:1.7}
§ .k-card{border:0}
§ .r-date{font-weight:500}
§ .k-ev time{font-size:19px}
§ .k-dot{width:7px;height:7px;margin-top:9px}
§ .k-band{margin-top:92px;padding:60px 24px 58px}
§ .k-cdd b{font-size:104px}
§ .k-cdr b{font-size:40px}
§ .k-cdd span,§ .k-cdr span{font-weight:500}
§ .k-cddate{font-size:21px}
§ .k-foot{padding-top:88px}
§ .d-in{position:relative;z-index:2;width:100%}
§ .d-age{margin:0;font-family:var(--disp);font-weight:var(--dw);line-height:1.2;text-wrap:balance}
§ .d-line{display:block;height:1px;border:0;background:currentColor;opacity:.4}
`;

export const LARGE = u(390);
export const SIDE: React.CSSProperties = { paddingLeft: 24, paddingRight: 24 };

/** Petite phrase, prénom, âge, date, lieu et bouton. */
export function Doux({
  h,
  fit,
  ink,
  soft,
  cap,
  btn,
  btnInk,
  age = 25,
  gap = 8,
  line,
  name = true,
  caption = true,
  style,
  nameStyle,
  children,
}: {
  h: Hero;
  fit: NameFit;
  ink?: string;
  /** Lieu et petites lignes. */
  soft?: string;
  cap?: string;
  btn?: string;
  btnInk?: string;
  /** Corps de l'âge, en pixels de la maquette. */
  age?: number;
  gap?: number;
  /** Un filet entre le prénom et la date. */
  line?: React.CSSProperties;
  name?: boolean;
  caption?: boolean;
  style?: React.CSSProperties;
  nameStyle?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <div className="d-in" style={{ color: ink, ...style }}>
      {caption ? <Caption h={h} color={cap ?? h.p.eb} /> : null}
      {name ? (
        <Names h={h} fit={fit} color={ink} style={{ margin: `${gap}px 0 0`, ...nameStyle }} />
      ) : null}
      {h.sub ? (
        <p
          className="d-age"
          style={{
            marginTop: 6,
            color: cap ?? h.p.eb,
            fontSize: u(h.sub.length > 26 ? age * 0.8 : age),
          }}
        >
          {h.sub}
        </p>
      ) : null}
      {children}
      {line && (h.date || h.place) ? (
        <span
          aria-hidden="true"
          className="d-line"
          style={{ width: 64, margin: "20px auto 0", ...line }}
        />
      ) : null}
      {h.date ? (
        <p className="r-date" style={{ marginTop: line ? 18 : 14 }}>
          {h.date}
        </p>
      ) : null}
      {h.place ? (
        <p className="r-place" style={{ color: soft }}>
          {h.place}
        </p>
      ) : null}
      <Cta h={h} bg={btn} ink={btnInk} style={{ marginTop: 22 }} />
    </div>
  );
}

export const defineDoux = (
  t: Omit<RenewedSpec, "ornaments"> & Partial<Pick<RenewedSpec, "ornaments">>,
) => defineTheme({ R: 8, ornaments: { mark: null }, ...t, css: DOUX_CSS + (t.css ?? "") });
