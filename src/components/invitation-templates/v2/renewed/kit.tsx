/**
 * L'atelier des thèmes rénovés (« Un lieu, une matière », 2026-12) : les trente
 * premiers thèmes, redessinés au niveau de la V2.
 *
 * Chaque thème ne décrit que son haut de page, ses couleurs, ses polices et son
 * motif ; defineTheme() en fait un module V2. Contrairement aux maquettes
 * converties, ces thèmes s'affichent dès le serveur et s'étirent de 320 à
 * 480 px sans mise à l'échelle : la page apparaît plus vite sur les téléphones
 * modestes.
 */
import * as React from "react";
import { captionFor, familyCopy } from "@/lib/family-copy";
import { deName, eventName, hostName, isOrganised } from "@/lib/event-family";
import { isDark, legible, mix } from "@/lib/link-card/color";
import { isPreviewPaused } from "@/lib/preview-pause";
import { readableOn } from "@/lib/v2-style";
import { isHex } from "@/lib/wedding-palette";
import type { Couple } from "@/lib/wedding-store";
import type { V2Data, V2ThemeModule } from "../runtime";
import { RENEWED_CSS } from "./css";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Une longueur de la maquette (390 px de large), qui suit la largeur de l'écran. */
export const u = (n: number) => `calc(var(--u) * ${n})`;

export const box = (x: number, y: number, w: number, h: number): React.CSSProperties => ({
  position: "absolute",
  left: u(x),
  top: u(y),
  width: u(w),
  height: u(h),
});

// ---------- Couleurs ----------

export interface Colors {
  bg: string;
  ink: string;
  /** Couleur d'action : boutons, puces, motifs. L'organisateur peut la changer. */
  acc: string;
  tx?: string;
  mu?: string;
  card?: string;
  alt?: string;
  /** Bandeau du compte à rebours, et son texte. */
  band?: string;
  bink?: string;
  bmu?: string;
  /** Carte de réponse, si elle n'est pas de la couleur d'action. */
  rsb?: string;
  rsi?: string;
}

export interface Pal extends Required<Omit<Colors, "rsb" | "rsi">> {
  on: string;
  eb: string;
  sig: string;
  rsb?: string;
  rsi?: string;
}

function palette(c: Colors): Pal {
  const band = c.band ?? c.acc;
  const bink = legible(c.bink ?? readableOn(band), band, 7);
  // Une couleur très claire choisie par l'organisateur ne doit pas pâlir les textes.
  const ink = legible(c.ink, c.bg, 9);
  const alt = c.alt ?? mix(c.bg, ink, 0.09);
  const read = (color: string, ratio: number) => legible(legible(color, c.bg, ratio), alt, ratio);
  return {
    ...c,
    ink,
    tx: read(c.tx ?? mix(ink, c.bg, 0.14), 4.6),
    mu: read(c.mu ?? mix(ink, c.bg, 0.34), 4.6),
    card: c.card ?? (isDark(c.bg) ? mix(c.bg, "#FFFFFF", 0.07) : mix(c.bg, "#FFFFFF", 0.62)),
    alt,
    band,
    bink,
    bmu: legible(c.bmu ?? mix(bink, band, 0.2), band, 4.6),
    on: readableOn(c.acc),
    eb: read(c.acc, 4.6),
    sig: read(c.acc, 3.2),
  };
}

// ---------- Noms ----------

const NARROW = /[iIlíìîïjt1.,'’!|fr\s-]/;
const WIDE = /[mwMWÆŒæœ]/;

/** Largeur approchée d'un texte, en nombre de lettres moyennes. */
function units(s: string, caps: boolean) {
  let n = 0;
  for (const c of s)
    n +=
      (NARROW.test(c) ? 0.62 : WIDE.test(c) ? 1.55 : 1) *
      (caps || /\p{Lu}/u.test(c) ? (NARROW.test(c) ? 1.1 : 1.28) : 1);
  return n;
}

export interface NameFit {
  /** Largeur disponible, en pixels de la maquette. */
  w: number;
  max: number;
  /** Largeur moyenne d'une minuscule de la police, en cadratins (0,5 en général). */
  r?: number;
  caps?: boolean;
  /** Les deux noms sur une même ligne s'ils tiennent à cette taille au moins. */
  inlineMin?: number;
  /** Lignes permises à un titre d'événement (« La Nuit des Partenaires ») ; 3 par défaut. */
  lines?: number;
}

/** La plus grande taille où un titre tient en `lines` lignes, sans couper un mot. */
function fitTitle(title: string, { w, max, r = 0.5, caps = false, lines = 3 }: NameFit) {
  const parts = title.split(/\s+/).filter(Boolean);
  for (let size = max; size > 20; size -= 1) {
    // Un titre réparti sur plusieurs lignes prend un peu moins de place en hauteur.
    const top = max * (1 - 0.1 * (lines - 1));
    let n = 1;
    let x = 0;
    let fits = true;
    for (const word of parts) {
      const len = r * size * units(word, caps);
      if (len > w) fits = false;
      const next = x ? x + r * size * 0.62 + len : len;
      if (next > w) {
        n += 1;
        x = len;
      } else x = next;
    }
    if (fits && n <= lines && (n < 3 || size <= top)) return size;
  }
  return 20;
}

/** La plus grande taille où chaque nom tient sur une ligne, ou deux s'il est long. */
function fitNames(names: string[], { w, max, r = 0.5, caps = false }: NameFit) {
  let size = max;
  for (const n of names) {
    const words = n.split(/\s+/).filter(Boolean);
    const longest = Math.max(1, ...words.map((x) => units(x, caps)));
    const all = units(n, caps);
    const one = w / (r * all);
    const two = Math.min(max * 0.84, w / (r * Math.max(longest, all * 0.62)));
    size = Math.min(size, words.length > 1 ? Math.max(one, two) : one);
  }
  return Math.round(Math.max(20, size) * 10) / 10;
}

// ---------- Contexte d'un haut de page ----------

export interface Hero {
  p: Pal;
  /** Type d'événement : « mariage », « anniversaire », « hommage »… */
  type: string;
  /** L'âge fêté, en chiffres, s'il est écrit (« Ses 40 ans » → « 40 »). */
  age: string;
  /** Jour de la semaine et mois en lettres, vides sans date. */
  day: string;
  month: string;
  photo: string;
  /** Mariage : deux prénoms. Autre événement : son nom seul, l'autre champ dessous. */
  a: string;
  b: string;
  couple: boolean;
  sub: string;
  caption: string;
  date: string;
  place: string;
  /** Jour, mois et année en chiffres ; vides sans date. */
  dd: string;
  mm: string;
  yyyy: string;
  time: string;
  city: string;
  venue: string;
  initials: string;
  /** Préfixe des identifiants SVG. */
  id: string;
  /** Bouton du haut de page. */
  go: (e: React.MouseEvent<HTMLElement>) => void;
  /** Destination du bouton, valable avant même que la page soit interactive. */
  href: string;
  cta: string;
  /** Rubriques présentes dans la page, pour un haut de page qui y renvoie. */
  show?: Record<string, boolean>;
  /** Lien « Ajouter à mon agenda », vide sans date. */
  agenda?: string;
}

const first = (s: string) => (s.trim()[0] ?? "").toLocaleUpperCase("fr-FR");

function heroOf(v: any, p: Pal, slug: string): Hero {
  const d = v.d as V2Data;
  const r = d.renewed ?? {};
  const wedding = r.type === "mariage";
  const a = String(d.couple.a ?? "").trim();
  const b = String(d.couple.b ?? "").trim();
  const title = eventName(r.type, a, b);
  const pair = wedding && !!a && !!b;
  return {
    p,
    type: r.type ?? "mariage",
    age: d.age ?? "",
    day: d.cer?.jour ?? "",
    month: d.hasDate ? (d.dateLong.split(" ")[2] ?? "") : "",
    photo: v.img("hero"),
    a: pair ? a : title,
    b: pair ? b : "",
    couple: pair,
    sub: pair ? "" : ([a, b].find((x) => x && x !== title) ?? ""),
    caption: r.caption ?? "",
    date: d.dateLong,
    place: d.h.venueCity,
    dd: d.h.dd,
    mm: d.h.mm,
    yyyy: d.h.yyyy,
    time: d.h.timeH,
    city: d.h.city,
    venue: d.h.venue,
    initials: (pair ? [first(a), first(b)] : [first(isOrganised(r.type) ? a || title : title)])
      .filter(Boolean)
      .join(" & "),
    id: `mi-${slug}`,
    href: v.show.rsvp ? "#reponse" : "#suite",
    go: v.show.rsvp ? v.goRsvp : v.goNext,
    cta: v.show.rsvp ? "Confirmer ma présence" : "Découvrir l'invitation",
    show: v.show,
    agenda: v.links.agenda,
  };
}

export function Caption({
  h,
  script,
  color,
  style,
}: {
  h: Hero;
  script?: boolean;
  color?: string;
  style?: React.CSSProperties;
}) {
  if (!h.caption) return null;
  return (
    <p className={script ? "r-cap is-scr" : "r-cap"} style={{ color, ...style }}>
      {h.caption}
    </p>
  );
}

/** Un prénom composé (« Marie-Antoinette ») ne se coupe jamais à son trait d'union. */
export const words = (name: string): React.ReactNode =>
  name.includes("-")
    ? name.split(" ").map((w, i) => (
        <React.Fragment key={i}>
          {i ? " " : null}
          <span style={{ whiteSpace: "nowrap" }}>{w}</span>
        </React.Fragment>
      ))
    : name;

export function Names({
  h,
  fit,
  color,
  amp = "&",
  ampColor,
  ampStyle,
  tie,
  style,
}: {
  h: Hero;
  fit: NameFit;
  color?: string;
  amp?: React.ReactNode;
  ampColor?: string;
  ampStyle?: React.CSSProperties;
  /** L'esperluette ouvre la ligne du second prénom, au lieu d'avoir la sienne. */
  tie?: boolean;
  style?: React.CSSProperties;
}) {
  const names = [h.a, h.b].filter(Boolean);
  if (!names.length) return null;
  // Deux prénoms courts tiennent sur une ligne, si le thème le demande.
  const joined = names.join(" & ");
  const line = (0.94 * fit.w) / ((fit.r ?? 0.5) * units(joined, !!fit.caps));
  const inline = h.couple && !!fit.inlineMin && line >= fit.inlineMin;
  const tied = !!tie && !inline && !!h.b;
  const size = inline
    ? Math.min(fit.max, line)
    : h.type !== "mariage"
      ? fitTitle(h.a, fit)
      : fitNames(tied ? [h.a, `W${h.b}`] : names, fit);
  const and = (
    <span
      className="r-amp"
      style={{
        color: ampColor,
        ...(tied ? { display: "inline", fontSize: "1em", lineHeight: 0 } : null),
        ...ampStyle,
      }}
    >
      {amp}
    </span>
  );
  return (
    <h1
      className={inline ? "r-names is-inline" : "r-names"}
      style={
        {
          "--fs": Math.round(size * 10) / 10,
          color,
          textTransform: fit.caps ? "uppercase" : undefined,
          maxWidth: "100%",
          ...style,
        } as React.CSSProperties
      }
    >
      <span>{words(h.a)}</span>
      {h.b && tied ? (
        <>
          {" "}
          <span>
            {and} {words(h.b)}
          </span>
        </>
      ) : h.b ? (
        <>
          {" "}
          {and} <span>{words(h.b)}</span>
        </>
      ) : null}
    </h1>
  );
}

/** La date, puis le lieu. Rien n'est inventé si l'organisateur n'a rien saisi. */
export function When({
  h,
  color,
  muted,
  style,
  dateStyle,
}: {
  h: Hero;
  color?: string;
  muted?: string;
  style?: React.CSSProperties;
  dateStyle?: React.CSSProperties;
}) {
  if (!h.date && !h.place && !h.sub) return null;
  return (
    <div style={{ color, ...style }}>
      {h.sub ? (
        <p className="r-sub" style={{ margin: "0 0 8px" }}>
          {h.sub}
        </p>
      ) : null}
      {h.date ? (
        <p className="r-date" style={dateStyle}>
          {h.date}
        </p>
      ) : null}
      {h.place ? (
        <p className="r-place" style={{ color: muted }}>
          {h.place}
        </p>
      ) : null}
    </div>
  );
}

export function Cta({
  h,
  bg,
  ink,
  style,
}: {
  h: Hero;
  bg?: string;
  ink?: string;
  style?: React.CSSProperties;
}) {
  const vars: Record<string, string> = {};
  if (bg) vars["--ctab"] = bg;
  if (bg || ink) vars["--ctai"] = ink ?? readableOn(bg!);
  return (
    <a
      href={h.href}
      onClick={h.go}
      className="r-cta"
      style={{ ...(vars as React.CSSProperties), ...style }}
    >
      {h.cta}
    </a>
  );
}

/**
 * La photo principale. Sans photo, le cadre porte les initiales : une invitation
 * à peine commencée doit déjà ressembler à une invitation.
 */
export function Photo({
  h,
  at,
  style,
  imgStyle,
  focus = "50% 28%",
  tone,
  ink,
  size = 34,
  children,
}: {
  h: Hero;
  at?: [number, number, number, number];
  style?: React.CSSProperties;
  imgStyle?: React.CSSProperties;
  focus?: string;
  /** Fond et encre du cadre sans photo. */
  tone?: string;
  ink?: string;
  /** Corps des initiales, en % de la largeur du cadre. */
  size?: number;
  children?: React.ReactNode;
}) {
  const bg = tone ?? h.p.acc;
  return (
    <div
      data-r-photo=""
      {...(h.photo ? null : { role: "img", "aria-label": "Photo principale à venir" })}
      style={{
        ...(at ? box(...at) : { position: "absolute", inset: 0 }),
        overflow: "hidden",
        background: bg,
        ...style,
      }}
    >
      {h.photo ? (
        <img
          className="r-ph"
          src={h.photo}
          alt={h.couple ? `${h.a} et ${h.b}` : h.a}
          fetchPriority="high"
          decoding="async"
          style={{ objectPosition: focus, ...imgStyle }}
        />
      ) : (
        <svg className="r-pat" viewBox="0 0 100 100" aria-hidden="true">
          <text
            x="50"
            y="50"
            dominantBaseline="central"
            textAnchor="middle"
            fill={legible(ink ?? mix(readableOn(bg), bg, 0.12), bg, 3)}
            style={{
              fontFamily: "var(--disp)",
              fontWeight: "var(--dw)" as never,
              fontSize: h.initials.length > 1 ? size * 0.62 : size,
            }}
          >
            {h.initials}
          </text>
        </svg>
      )}
      {children}
    </div>
  );
}

/** Un calque de dessin, aux coordonnées de la maquette. */
export function Art({
  h = 844,
  w = 390,
  bottom,
  z,
  style,
  children,
}: {
  h?: number;
  w?: number;
  /** Accroché au bas du haut de page plutôt qu'au sommet. */
  bottom?: boolean;
  z?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <svg
      className="r-art"
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      style={{ zIndex: z, ...(bottom ? { top: "auto", bottom: 0 } : null), ...style }}
    >
      {children}
    </svg>
  );
}

/** Une scène dans la colonne : elle garde sa place, le texte ne peut pas la recouvrir. */
export function Stage({
  h,
  w = 390,
  style,
  children,
}: {
  h: number;
  w?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div style={{ position: "relative", flex: "none", width: u(w), height: u(h), ...style }}>
      {children}
    </div>
  );
}

/** Le haut de page : une colonne centrée, dont le texte commence à `top`. */
export function Scene({
  top,
  bottom = 44,
  min = 780,
  side = 24,
  bg,
  color,
  align = "center",
  end,
  children,
}: {
  top: number;
  bottom?: number;
  min?: number;
  side?: number;
  bg?: string;
  color?: string;
  align?: "center" | "left";
  /** Le texte se pose en bas plutôt qu'à `top`. */
  end?: boolean;
  children: React.ReactNode;
}) {
  return (
    <header
      className="r-hero"
      style={{
        padding: `${u(top)} ${side}px ${u(bottom)}`,
        minHeight: u(min),
        background: bg,
        color,
        alignItems: align === "left" ? "flex-start" : "center",
        textAlign: align,
        justifyContent: end ? "flex-end" : undefined,
      }}
    >
      {children}
    </header>
  );
}

// ---------- Compte à rebours ----------

/** Il ne redessine que lui-même : le reste de la page ne bouge pas chaque seconde. */
const DAY = 86_400_000;

export function Countdown({
  iso,
  date,
  mark,
  eyebrow,
  units: on,
}: {
  iso: string;
  date: string;
  mark: React.ReactNode;
  eyebrow: string;
  units: Record<"d" | "h" | "m" | "s", boolean>;
}) {
  // Vide jusqu'au montage : l'heure du serveur n'est pas celle du téléphone.
  const [now, setNow] = React.useState<number | null>(null);
  React.useEffect(() => {
    const tick = () => {
      if (!isPreviewPaused()) setNow(Date.now());
    };
    setNow(Date.now());
    const id = window.setInterval(tick, on.s ? 1000 : 15000);
    return () => window.clearInterval(id);
  }, [on.s]);

  const end = new Date(iso).getTime();
  const dateLine = <div className="k-cddate">{date}</div>;
  // La fête finie (le lendemain à 6 h), le bandeau ne promet plus rien : il garde la date.
  const over = (Math.floor(end / DAY) + 1) * DAY + 6 * 3_600_000;
  if (now !== null && over <= now)
    return (
      <>
        <Head mark={mark} eb="C'était le" />
        {dateLine}
      </>
    );
  if (now !== null && end <= now)
    return (
      <>
        <Head mark={mark} eb={eyebrow} />
        <div className="k-cdbox k-cdd">
          <b className="k-jj">Jour J</b>
          <span>Nous y sommes</span>
        </div>
        {dateLine}
      </>
    );
  const s = now === null ? null : Math.floor((end - now) / 1000);
  // Le reste passe dans la plus grande unité affichée : sans les jours, 47 jours font 1 128 heures.
  const part = (size: number, bigger: number | null) =>
    s === null ? null : Math.floor((bigger ? s % bigger : s) / size);
  const days = part(86400, null);
  const two = (n: number | null) => (n === null ? "–" : String(n).padStart(2, "0"));
  const small = [
    on.h && { v: part(3600, on.d ? 86400 : null), l: "heures" },
    on.m && { v: part(60, on.h ? 3600 : on.d ? 86400 : null), l: "minutes" },
    on.s && { v: part(1, on.m ? 60 : on.h ? 3600 : on.d ? 86400 : null), l: "secondes" },
  ].filter(Boolean) as Array<{ v: number | null; l: string }>;
  return (
    <>
      <Head mark={mark} eb={eyebrow} />
      <div
        className="k-cdbox"
        role="timer"
        aria-label={days === null ? undefined : `${days} jours`}
      >
        {on.d ? (
          <div className="k-cdd">
            <b>{days ?? "–"}</b>
            <span>{days === 0 || days === 1 ? "jour" : "jours"}</span>
          </div>
        ) : null}
        {small.length ? (
          <div className="k-cdr" style={on.d ? undefined : { borderTop: 0, marginTop: 0 }}>
            {small.map((x) => (
              <div key={x.l}>
                <b>{two(x.v)}</b>
                <span>{x.l}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      {dateLine}
    </>
  );
}

// ---------- Corps de la page ----------

export interface Ornaments {
  /** Le motif du thème, posé au-dessus de chaque titre (couleur : currentColor). */
  mark: React.ReactNode;
  /** Dessin de fond du compte à rebours. */
  band?: (p: Pal) => React.ReactNode;
  /** Frise au-dessus de l'adresse. */
  strip?: (p: Pal) => React.ReactNode;
}

export const icon = (d: React.ReactNode) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {d}
  </svg>
);

function Head({ mark, eb, title }: { mark?: React.ReactNode; eb?: string; title?: string }) {
  return (
    <>
      {mark ? (
        <span className="r-mark" aria-hidden="true">
          {mark}
        </span>
      ) : null}
      {eb ? <span className="k-eb">{eb}</span> : null}
      {title ? <h2 className="k-h2">{title}</h2> : null}
    </>
  );
}

export const Figure = ({ v, k }: { v: any; k: string }) =>
  v.img(k) ? (
    <section data-editable="gallery" className="k-sec k-fig">
      <img className="k-img" src={v.img(k)} alt="" loading="lazy" decoding="async" />
    </section>
  ) : null;

/** Les titres de la page dans les mots de l'événement. */
export function phrases(type: string, name: string, host: string) {
  const to = name ? `Un mot pour ${name}` : "Un mot pour nous";
  const base = {
    sign: name,
    story: "Au fil des années",
    programme: "Le déroulé de la journée",
    rsvp: "Serez-vous des nôtres ?",
    book: "Un mot pour nous",
  };
  switch (type) {
    case "anniversaire":
      return { ...base, programme: "Le déroulé de la fête", book: to };
    case "bapteme":
      return {
        ...base,
        sign: name ? `Les parents ${deName(name)}` : "",
        story: "Ses premiers pas",
        book: to,
      };
    case "entreprise":
    case "inauguration":
      return { ...base, sign: host, programme: "Le déroulé", story: "Notre parcours" };
    case "autres":
      return { ...base, sign: host, programme: "Le déroulé de la soirée" };
    case "hommage":
      return {
        ...base,
        sign: "La famille",
        story: "Les étapes de sa vie",
        programme: "Le déroulé de la cérémonie",
        rsvp: "Serez-vous présent·e ?",
        book: "Un mot pour la famille",
      };
    default:
      return base;
  }
}

function Body({
  v,
  p,
  o,
  rsvp,
}: {
  v: any;
  p: Pal;
  o: Ornaments;
  rsvp: "arche" | "billet" | "net" | "";
}) {
  const d = v.d as V2Data;
  const type: string = d.renewed?.type ?? "mariage";
  const words = familyCopy(type);
  const wedding = type === "mariage";
  const tribute = type === "hommage";
  const names = eventName(type, d.couple.a, d.couple.b);
  const say = phrases(type, names, hostName(type, d.couple.a, d.couple.b));
  const same = (a: string, b: string) => a.toLocaleLowerCase("fr") === b.toLocaleLowerCase("fr");
  /** Surtitre et titre, sans répéter deux fois la même chose. */
  const head = (eb: string, title: string, mark = false) => (
    <Head mark={mark ? o.mark : null} eb={same(eb, title) ? undefined : eb} title={title} />
  );
  return (
    <div className="k-body" id="suite">
      {v.show.mot ? (
        <section data-editable="message" className="k-sec">
          {wedding ? (
            head(words.messageTitle, "Nous nous disons oui", true)
          ) : (
            <Head mark={o.mark} eb={words.messageTitle.replace("Votre mot", "Le mot")} />
          )}
          <p className="k-p">{d.mot.texte}</p>
          <span className="k-sig">{d.mot.auteur || say.sign}</span>
        </section>
      ) : null}
      {v.show.hommage ? (
        <section data-editable="message" className="k-sec">
          {head("Hommage", d.hommage.titre || "Sa vie parmi nous")}
          <p className="k-p">{d.hommage.texte}</p>
        </section>
      ) : null}
      <Figure v={v} k="fig1" />
      {tribute && d.hasDate ? (
        <section data-editable="date" className="k-band" aria-label="Date de la cérémonie">
          {o.band ? <div className="r-bandart">{o.band(p)}</div> : null}
          <Head mark={o.mark} eb="La cérémonie" />
          <div className="k-cddate" style={{ fontSize: 34, lineHeight: 1.2 }}>
            {d.dateLong}
          </div>
          {d.cer?.heure || d.lieu.nom ? (
            <p style={{ margin: "14px 0 0", fontSize: 16.5, color: "var(--bmu)" }}>
              {[d.cer?.heure, d.lieu.nom].filter(Boolean).join(" · ")}
            </p>
          ) : null}
        </section>
      ) : v.show.countdown ? (
        <section data-editable="countdown" className="k-band" aria-label="Compte à rebours">
          {o.band ? <div className="r-bandart">{o.band(p)}</div> : null}
          <Countdown
            iso={d.dateISO}
            date={d.dateLong}
            mark={o.mark}
            eyebrow={wedding ? "Le grand jour approche" : "Le jour approche"}
            units={v.units}
          />
        </section>
      ) : null}
      {v.show.story ? (
        <section data-editable="story" className="k-sec">
          {head(words.storyTitle, v.storyTitle ?? say.story)}
          {v.slots.story}
        </section>
      ) : null}
      {v.show.themeBlock ? (
        <section data-editable="themeblock" className="k-sec">
          {v.slots.themeBlock}
        </section>
      ) : null}
      {v.show.prog ? (
        <section data-editable="program" className="k-sec">
          {head("Programme", say.programme, true)}
          {v.slots.prog}
          {v.links.agenda ? (
            <a href={v.links.agenda} target="_blank" rel="noopener noreferrer" className="k-btn2">
              {icon(
                <>
                  <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
                  <path d="M3.5 10h17M8 3v4M16 3v4M12 13.5v4M10 15.5h4" />
                </>,
              )}
              Ajouter à mon agenda
            </a>
          ) : null}
        </section>
      ) : null}
      {v.show.spk ? (
        <section data-editable="speakers" className="k-sec">
          {head("Intervenants", "Ils prendront la parole")}
          <ul className="k-card r-spk">
            {(d.intervenants as Array<{ nom: string; role: string; quand: string }>).map((x, i) => (
              <li key={i}>
                <span className="r-av" aria-hidden="true">
                  {x.nom
                    .split(/[\s-]+/)
                    .map(first)
                    .slice(0, 2)
                    .join("")}
                </span>
                <span>
                  <b>{x.nom}</b>
                  {x.role ? <em>{x.role}</em> : null}
                </span>
                {x.quand ? <i>{x.quand}</i> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {v.show.perks ? (
        <section data-editable="perks" className="k-sec">
          {head("Vos avantages", "Ce jour\u2011là uniquement")}
          <div className="r-avs">
            {(d.avantages as Array<{ v: string; t: string }>).map((x, i) => (
              <div key={i} className="k-card k-pad">
                {x.v ? <b>{x.v}</b> : null}
                {x.t ? <span>{x.t}</span> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <Figure v={v} k="fig2" />
      {v.show.lieu ? (
        <section data-editable="date" className="k-sec">
          {head("Le lieu", d.lieu.nom)}
          <div className="k-card k-venue">
            {o.strip ? <div className="r-vart">{o.strip(p)}</div> : null}
            <div className="k-pad">
              {d.lieu.adresse ? (
                <div className="k-row">
                  {icon(
                    <>
                      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
                      <circle cx="12" cy="9.5" r="2.5" />
                    </>,
                  )}
                  <span>{d.lieu.adresse}</span>
                </div>
              ) : null}
              <div className="k-btns" style={d.lieu.adresse ? undefined : { marginTop: 0 }}>
                {v.links.maps ? (
                  <a
                    href={v.links.maps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="k-btn"
                  >
                    {icon(<path d="M3 11 21 3l-8 18-2-8z" />)}
                    Itinéraire
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={v.copyAddress}
                  className="k-btn3"
                  aria-label="Copier l'adresse"
                >
                  {icon(
                    <>
                      <rect x="8" y="8" width="12" height="12" rx="2.5" />
                      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                    </>,
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : null}
      {v.show.parts ? (
        <section data-editable="partners" className="k-sec">
          {head("Partenaires", "Ils nous accompagnent")}
          <div className="r-parts">
            {(d.partenairesNoms as string[]).map((nom, i) => (
              <span key={i}>
                {d.partenairesLogos[i] ? (
                  <img src={d.partenairesLogos[i]} alt={nom} loading="lazy" decoding="async" />
                ) : (
                  nom
                )}
              </span>
            ))}
          </div>
        </section>
      ) : null}
      {v.show.infos ? (
        <section data-editable="practical" className="k-sec">
          {head("Bon à savoir", "Infos pratiques")}
          {v.slots.infos}
        </section>
      ) : null}
      {v.show.dress ? (
        <section data-editable="dress" className="k-sec">
          {head(words.dressTitle, v.dressTitle ?? words.dressTitle)}
          {v.slots.dress}
        </section>
      ) : null}
      {v.show.gifts ? (
        <section data-editable="registry" className="k-sec">
          {head(words.registryEyebrow, v.registryTitle ?? words.registryTitle, true)}
          <div className="k-card k-gift">{v.slots.registry}</div>
        </section>
      ) : null}
      {v.show.gallery ? (
        <section data-editable="gallery" className="k-sec">
          {head("Galerie", v.gal.title ?? "En images")}
          {v.slots.gallery}
        </section>
      ) : null}
      {v.show.rsvp ? (
        <section data-editable="rsvp" className="k-sec">
          <div id="reponse" className={`k-rsvp${rsvp ? ` is-${rsvp}` : ""}`}>
            <Head
              mark={o.mark}
              eb={d.rsvpAvant ? `Réponse avant le ${d.rsvpAvant}` : undefined}
              title={say.rsvp}
            />
            <div className="mi-slot">{v.slots.rsvp}</div>
          </div>
        </section>
      ) : null}
      {v.show.guestbook ? (
        <section data-editable="guestbook" className="k-sec">
          {head(words.guestbookTitle, say.book)}
          <div className="k-card k-pad k-book">{v.slots.guestbook}</div>
        </section>
      ) : null}
      <footer className="k-foot">
        <span className="r-mark" aria-hidden="true">
          {o.mark}
        </span>
        <span className="k-fbig">{names}</span>
        {d.dateCourte || d.ville ? (
          <span className="k-eb">{[d.dateCourte, d.ville].filter(Boolean).join(" · ")}</span>
        ) : null}
      </footer>
    </div>
  );
}

// ---------- Définition d'un thème ----------

export interface RenewedSpec {
  slug: string;
  /** Couleurs du thème pour une couleur d'action donnée. */
  colors: (acc: string) => Colors;
  accent: string;
  /** Polices : titres, texte et signature, au format CSS. */
  disp: string;
  body: string;
  scr?: string;
  /** Graisse des titres. */
  dw?: number;
  /** Familles à demander à Google Fonts. */
  google: string[];
  /** Rayon des cartes, et des boutons s'ils ne sont pas en pilule. */
  R?: number;
  Rb?: string;
  /** Autres variables CSS du thème. */
  vars?: string;
  css?: string;
  caption: string;
  rsvp?: "arche" | "billet" | "net" | "";
  ornaments: Ornaments;
  hero: (h: Hero) => React.ReactNode;
  /** Corps de page propre au thème, à la place du corps commun. */
  page?: (v: any, p: Pal) => React.ReactNode;
}

/** Ce que la page d'ouverture reprend de son thème : couleurs, polices, formule. */
export interface ThemeLook {
  slug: string;
  palette: (accent?: string | null) => Pal;
  disp: string;
  body: string;
  scr: string;
  dw: number;
  caption: string;
  fonts: string[];
}

export function defineTheme(t: RenewedSpec): V2ThemeModule & { look: ThemeLook } {
  const scope = `mi-${t.slug}`;
  const base = palette(t.colors(t.accent));
  const css =
    RENEWED_CSS.replaceAll("§", `.${scope}`) +
    `\n.${scope}{--disp:${t.disp};--body:${t.body};--scr:${t.scr ?? t.disp};--dw:${t.dw ?? 400};` +
    `--R:${t.R ?? 18}px;${t.Rb ? `--Rb:${t.Rb};--ctar:${t.Rb};` : ""}--bg:${base.bg};${t.vars ?? ""}}\n` +
    (t.css ?? "").replaceAll("§", `.${scope}`);

  // La fiche du catalogue porte la couleur affichée ; le thème part de sa teinte d'origine.
  const paletteOf = (accent?: string | null) => {
    const own = !isHex(accent) || accent!.toUpperCase() === base.acc.toUpperCase();
    return own ? base : palette(t.colors(accent!));
  };
  const fonts = [
    `https://fonts.googleapis.com/css2?family=${t.google.join("&family=")}&display=swap`,
  ];

  function Logic(props: any) {
    const d = props.d as V2Data;
    const v = { ...props.app, d };
    const p = React.useMemo(() => paletteOf(props.accent), [props.accent]);
    const style = {
      "--bg": p.bg,
      "--ink": p.ink,
      "--tx": p.tx,
      "--mu": p.mu,
      "--acc": p.acc,
      "--accv": p.acc,
      "--on": p.on,
      "--onv": p.on,
      "--eb": p.eb,
      // Une signature de moins de 24 px demande le contraste d'un texte courant.
      "--sig": /--scrs:2[0-3]px/.test(t.vars ?? "") ? p.eb : p.sig,
      "--card": p.card,
      "--alt": p.alt,
      "--line": mix(p.bg, p.ink, 0.16),
      "--line2": mix(p.bg, p.ink, 0.36),
      "--band": p.band,
      "--bink": p.bink,
      "--bmu": p.bmu,
      "--bline": mix(p.band, p.bink, 0.28),
      ...(p.rsb ? { "--rsb": p.rsb, "--rsi": p.rsi ?? readableOn(p.rsb) } : null),
    } as React.CSSProperties;
    return (
      <div className="r-page" style={style}>
        {t.hero(heroOf(v, p, t.slug))}
        {t.page ? t.page(v, p) : <Body v={v} p={p} o={t.ornaments} rsvp={t.rsvp ?? ""} />}
      </div>
    );
  }

  return {
    slug: t.slug,
    scope,
    defaultAccent: t.accent,
    blocks: ["infos"],
    fonts,
    css,
    fluid: true,
    extras: (_d: V2Data, couple: Couple) => ({
      renewed: { type: couple.eventType ?? "mariage", caption: captionFor(couple, t.caption) },
    }),
    Logic,
    markup: () => null,
    look: {
      slug: t.slug,
      palette: paletteOf,
      disp: t.disp,
      body: t.body,
      scr: t.scr ?? t.disp,
      dw: t.dw ?? 400,
      caption: t.caption,
      fonts,
    },
  };
}
