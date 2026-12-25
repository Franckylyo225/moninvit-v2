/**
 * Moteur des thèmes V2 (maquettes « Nouveau visage », 2026-12).
 *
 * Chaque thème de v2/themes/ est généré par scripts/convert-dc-theme.mjs : il
 * exporte son CSS, ses polices, sa logique (classe Logic, reprise de la
 * maquette) et son balisage (markup). Ce module fournit ce qu'ils attendent :
 * - DCLogic, la base des classes Logic (un composant React dont data()
 *   renvoie les vraies données de l'événement) ;
 * - sx(), qui transforme un style CSS écrit en texte en objet React ;
 * - buildData(), qui traduit l'événement dans la forme des maquettes ;
 * - createV2Template(), qui assemble le tout en gabarit d'invitation.
 */
import { normalizeGalleryDisplay, type GalleryDisplay } from "@/lib/gallery-display";
import { normalizeStoryMode } from "@/lib/story-mode";
import { swapThemeFonts, v2Fonts, v2OverrideCss } from "@/lib/v2-style";
import * as React from "react";
import { createPortal } from "react-dom";
import { ceremonyTimeStart, ceremonyVenue, type Ceremony, type Couple } from "@/lib/wedding-store";
import {
  daysDiffer,
  mainCeremony,
  mainDate,
  pageContact,
  pageLocation,
  pageProgramme,
} from "@/lib/page-model";
import type { TemplateProps } from "../types";
import { V2_GUESTBOOK_CSS } from "./guestbook-form";
import { adaptSample, mergeData } from "./adapt";

// ---------- Styles en ligne ----------

const sxCache = new Map<string, React.CSSProperties>();

/** "background:#fff;--acc:red" → { background: "#fff", "--acc": "red" } */
export function sx(text: string | null | undefined): React.CSSProperties {
  if (!text) return {};
  const hit = sxCache.get(text);
  if (hit) return hit;
  const out: Record<string, string> = {};
  let depth = 0;
  let quote: string | null = null;
  let start = 0;
  const push = (decl: string) => {
    const i = decl.indexOf(":");
    if (i < 0) return;
    const prop = decl.slice(0, i).trim();
    const value = decl.slice(i + 1).trim();
    if (!prop || !value) return;
    const key = prop.startsWith("--")
      ? prop
      : prop
          .replace(/^-(webkit|moz|ms)-/, (_, p) => `${p[0].toUpperCase()}${p.slice(1)}-`)
          .replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out[key] = value;
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "(") depth++;
    else if (c === ")") depth--;
    else if (c === ";" && depth === 0) {
      push(text.slice(start, i));
      start = i + 1;
    }
  }
  push(text.slice(start));
  if (sxCache.size > 2000) sxCache.clear();
  sxCache.set(text, out as React.CSSProperties);
  return out as React.CSSProperties;
}

// ---------- Base des logiques de maquette ----------

/* eslint-disable @typescript-eslint/no-explicit-any */
export class DCLogic extends React.Component<any, any> {
  data(): any {
    return this.props.d;
  }
  renderVals(): any {
    return {};
  }
  render() {
    const v = Object.assign({}, this.props.app, this.renderVals());
    return this.props.markup(v);
  }
}

// ---------- Données de l'événement, au format des maquettes ----------

const MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

function parseDay(iso: string | undefined | null): Date | null {
  if (!iso) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}
const pad2 = (n: number) => String(n).padStart(2, "0");
function longDate(d: Date | null) {
  if (!d) return "";
  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
function shortDate(d: Date | null) {
  return d ? `${pad2(d.getDate())} · ${pad2(d.getMonth() + 1)} · ${d.getFullYear()}` : "";
}
function dayMonth(iso: string | undefined | null) {
  const d = parseDay(iso);
  return d ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : "";
}
/** « HH:MM », ou "" si ce n'est pas une heure. */
const hhmm = (t?: string | null) => {
  const m = /^(\d{1,2}):(\d{2})/.exec((t ?? "").trim());
  return m && Number(m[1]) < 24 && Number(m[2]) < 60 ? `${m[1].padStart(2, "0")}:${m[2]}` : "";
};

export type V2Family = "mariage" | "entreprise" | "anniversaire" | "bapteme" | "hommage";

export interface V2Data {
  [key: string]: any;
}

/** Le programme public (voir `page-model`) : jamais d'étape en brouillon. */
export const publishedCeremonies = pageProgramme;

export function buildData(
  couple: Couple,
  ceremonies: Ceremony[],
  family: V2Family,
  /** Les blocs que le thème a en propre (« infos », « contacts »). */
  blocks: readonly string[] = [],
): V2Data {
  const cers = pageProgramme(ceremonies);
  // La date et l'heure du haut de page : celles du jour principal, pas de la
  // première étape (une dot la veille du mariage, par exemple).
  const main = mainCeremony(couple, cers);
  const day = parseDay(mainDate(couple, cers));
  const mainTime = main ? hhmm(ceremonyTimeStart(main)) : "";
  const time = mainTime || "12:00";
  const dateISO = day
    ? new Date(
        `${day.getFullYear()}-${pad2(day.getMonth() + 1)}-${pad2(day.getDate())}T${time}:00`,
      ).toISOString()
    : new Date(Date.now() + 864e5 * 60).toISOString();
  // Même instant, en heure locale de l'événement : sert à réécrire les dates des maquettes.
  const localISO = day
    ? `${day.getFullYear()}-${pad2(day.getMonth() + 1)}-${pad2(day.getDate())}T${time}`
    : "";

  // Programme : un séparateur par jour, dès qu'une étape a lieu un autre jour
  // que la date principale.
  const showDays = daysDiffer(couple, cers);
  const programme: any[] = [];
  let lastDay = "";
  for (const c of cers) {
    if (showDays && c.date && c.date !== lastDay) {
      lastDay = c.date;
      const d = parseDay(c.date);
      programme.push({
        jour: d
          ? d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })
          : c.date,
      });
    }
    programme.push({ heure: hhmm(c.timeStart), titre: c.name || c.label, lieu: c.venue || "" });
    for (const p of c.program ?? []) {
      programme.push({
        heure: hhmm(p.time),
        titre: p.title,
        lieu: p.location || p.description || "",
      });
    }
  }

  // Même programme, regroupé par cérémonie : un onglet par étape du jour.
  const programmeGroupes: ProgGroup[] = cers.map((c) => {
    const d = showDays && c.date ? parseDay(c.date) : null;
    return {
      // L'onglet garde le type court (Dot, Civil…) ; une étape « Autre » prend son nom.
      label: (c.label && c.label !== "Autre" ? c.label : c.name) || c.label || "Étape",
      jour: d
        ? d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })
        : "",
      items: [
        { heure: hhmm(c.timeStart), titre: c.name || c.label, lieu: c.venue || "" },
        ...(c.program ?? []).map((p) => ({
          heure: hhmm(p.time),
          titre: p.title,
          lieu: p.location || p.description || "",
        })),
      ],
    };
  });

  const location = pageLocation(couple, cers);
  // Infos pratiques masquées : rien ne doit en ressortir, pas même dans le bloc « Lieu ».
  const contact = pageContact(couple);
  // Un thème sans bloc Contact donne le contact avec les infos pratiques.
  // Celui des anciennes pages y va aussi dès qu'il a un numéro.
  const contactLine =
    !blocks.includes("contacts") && (contact.phone || (contact.fromPractical && contact.name))
      ? `Contact : ${[contact.name, contact.phone].filter(Boolean).join(", ")}`
      : "";
  const infos = [
    ...(couple.practicalInfoEnabled
      ? [
          couple.practicalParking,
          couple.practicalAccommodation,
          ...(couple.practicalCustomFields ?? []).map((f) =>
            f.label ? `${f.label} : ${f.value}` : f.value,
          ),
        ]
      : []),
    contactLine,
  ]
    .map((x) => (x ?? "").trim())
    .filter(Boolean);
  const steps = (couple.storySteps ?? []).filter((s) => s.title || s.text || s.year);
  const histoire = steps.map((s) => ({
    annee: s.year || "",
    titre: s.title || "",
    texte: s.text || "",
    photo: s.photoUrl || "",
  }));

  const a = couple.partner1Name || "";
  const b = couple.partner2Name || "";
  const h = heroFields(couple, cers, day, family, main);
  // Le contact des anciennes pages signait le mot d'accueil ; celui des infos
  // pratiques n'est qu'un contact.
  const legacyContact = contact.fromPractical ? "" : couple.contactName || "";
  const base: V2Data = {
    titre: family === "mariage" ? [a, b].filter(Boolean).join(" & ") : a,
    couple: { a, b },
    dateISO,
    // Sans date saisie, dateISO n'est qu'un repère interne des maquettes :
    // ni compte à rebours ni lien d'agenda ne doivent s'en servir.
    hasDate: !!day,
    hasTime: !!mainTime,
    dateLong: longDate(day),
    dateCourte: shortDate(day),
    ville: couple.city || "",
    mot: {
      titre: family === "mariage" ? "Nous nous disons oui" : "",
      texte: couple.introMessage || "",
      auteur: legacyContact,
      role: "",
    },
    histoire,
    programme,
    programmeGroupes,
    lieu: {
      // Ni lieu ni ville : le bloc porte quand même les infos et le contact.
      nom:
        location.venue ||
        couple.city ||
        (infos.length > 0 && !blocks.includes("infos") ? "Infos pratiques" : ""),
      adresse: couple.city || "",
      // Le thème a son bloc « Infos pratiques » : elles n'y sont pas deux fois.
      infos: blocks.includes("infos") ? [] : infos,
    },
    /** Le contact fait partie des infos : son bouton d'appel les suit. */
    contactInInfos: !!contactLine,
    acces: infos,
    dress: {
      titre: couple.dressCodeTitle || "Dress code",
      texte: couple.dressCodeNote || "",
      couleurs: couple.dressCodeColors ?? [],
    },
    cadeaux: couple.registryNote || "",
    rsvpAvant: dayMonth(couple.rsvpDeadline),
    merci: { titre: "Merci pour votre réponse", texte: "Elle a bien été enregistrée." },
    galerie: couple.galleryImages ?? [],
    contact: { titre: "Contact", nom: couple.contactName || "", tel: couple.contactPhone || "" },
    contacts: [
      couple.contactName && { nom: couple.contactName, tel: couple.contactPhone || "", role: "" },
    ].filter(Boolean),
    themeBlock: {
      titre: couple.themeBlockTitle || "",
      texte: couple.themeBlockBody || "",
      reference: couple.themeBlockReference || "",
    },
    // Entreprise
    event: b || a,
    accroche: b || a,
    cdLabel: "Dans",
    intervenants: (couple.speakers ?? [])
      .filter((s) => s.nom?.trim())
      .map((s) => ({
        nom: s.nom.trim(),
        role: s.role?.trim() || "",
        quand: s.quand?.trim() || "",
      })),
    avantages: (couple.perks ?? [])
      .filter((p) => p.v?.trim() || p.t?.trim())
      .map((p) => ({ v: p.v?.trim() || "", t: p.t?.trim() || "" })),
    partenaires: (couple.partners ?? []).filter((p) => p.nom?.trim()).length,
    partenairesNoms: (couple.partners ?? []).filter((p) => p.nom?.trim()).map((p) => p.nom.trim()),
    partenairesLogos: (couple.partners ?? [])
      .filter((p) => p.nom?.trim())
      .map((p) => p.logoUrl || ""),
    inscription: { avant: dayMonth(couple.rsvpDeadline), note: "" },
    h,
    localISO,
    ...familyFields(couple, cers, day, family, {
      a,
      b,
      infos,
      dress: {
        titre: couple.dressCodeTitle || "Dress code",
        texte: couple.dressCodeNote || "",
        couleurs: couple.dressCodeColors ?? [],
      },
    }),
  };
  return base;
}

const MONTHS_UP_DOT = [
  "JANV.",
  "FÉV.",
  "MARS",
  "AVR.",
  "MAI",
  "JUIN",
  "JUIL.",
  "AOÛT",
  "SEPT.",
  "OCT.",
  "NOV.",
  "DÉC.",
];
const MONTHS_CAP_DOT = [
  "Janv.",
  "Févr.",
  "Mars",
  "Avr.",
  "Mai",
  "Juin",
  "Juil.",
  "Août",
  "Sept.",
  "Oct.",
  "Nov.",
  "Déc.",
];

/** « 3 avril 1939 – 28 novembre 2026 », « 1948 – 2026 »… → jour, mois, année de chaque date. */
function lifeDates(text: string) {
  const parts = text.split(/\s*[–—-]\s*/).filter(Boolean);
  const one = (p: string | undefined) => {
    const out = { j: "", m: "", a: "" };
    if (!p) return out;
    const y = /(\d{4})/.exec(p);
    if (y) out.a = y[1];
    const dm = /(\d{1,2})(?:er)?\s+([a-zéûô]+)/i.exec(p);
    if (dm) {
      const i = MONTHS.findIndex((m) => m.startsWith(dm[2].toLowerCase().slice(0, 3)));
      if (i >= 0) {
        out.j = pad2(Number(dm[1]));
        out.m = MONTHS_UP_DOT[i];
      }
    }
    return out;
  };
  return { nais: one(parts[0]), dec: one(parts[1]) };
}

const initials = (s: string, n = 2) =>
  s
    .split(/[\s&-]+/)
    .filter(Boolean)
    .map((w) => w[0]!.toLocaleUpperCase("fr-FR"))
    .slice(0, n)
    .join("");

/** Les champs propres à chaque famille d'événement (anniversaire, baptême, hommage). */
function familyFields(
  couple: Couple,
  cers: Ceremony[],
  day: Date | null,
  family: V2Family,
  ctx: { a: string; b: string; infos: string[]; dress: any },
) {
  const { a, b, infos } = ctx;
  const main = mainCeremony(couple, cers);
  const first = main ?? cers[0];
  const time = main ? hhmm(ceremonyTimeStart(main)) : "";
  const fmtH = (t: string) =>
    t
      ? t.replace(
          /^(\d{2}):(\d{2})$/,
          (_, hh, mm) => `${Number(hh)} h${mm === "00" ? "" : ` ${mm}`}`,
        )
      : "";
  const cap = (s: string) => (s ? s[0].toLocaleUpperCase("fr-FR") + s.slice(1) : s);
  const words = a.split(/\s+/).filter(Boolean);
  const life =
    family === "hommage"
      ? lifeDates(b)
      : { nais: { j: "", m: "", a: "" }, dec: { j: "", m: "", a: "" } };
  return {
    prenom: family === "hommage" ? (words[0] ?? "") : a,
    nom: family === "hommage" ? words.slice(1).join(" ") : "",
    nomComplet: a,
    age: family === "anniversaire" ? (/\d+/.exec(b)?.[0] ?? "") : "",
    ageBebe: family === "bapteme" ? b : "",
    dates: family === "hommage" ? b : "",
    nais: life.nais,
    dec: life.dec,
    famille:
      family === "hommage" && !pageContact(couple).fromPractical ? couple.contactName || "" : "",
    tenue: ctx.dress,
    infosPratiques: infos.join(" · "),
    annonce: couple.introMessage || "",
    hommage: { titre: couple.storyTitle || "", texte: couple.storyBody || "" },
    citation: "",
    soutien: couple.registryNote || "",
    // Parrain et marraine : pas encore de champ dans l'éditeur, le bloc reste masqué.
    pmTitre: "Ils l'accompagnent",
    pmSous: "Parrain et marraine",
    parrain: { nom: "", ini: "", role: "Parrain" },
    marraine: { nom: "", ini: "", role: "Marraine" },
    parents: "",
    initiale: initials(a, 1),
    sousInitiale: "",
    lieuCourt: pageLocation(couple, cers).venue || couple.city || "",
    hashtag: couple.hashtag || "",
    ini: { a: initials(a, 1), b: initials(b, 1) },
    cer: {
      jour: day ? cap(day.toLocaleDateString("fr-FR", { weekday: "long" })) : "",
      num: day ? pad2(day.getDate()) : "",
      mois: day ? `${MONTHS_CAP_DOT[day.getMonth()]} ${day.getFullYear()}` : "",
      moisCourt: day ? MONTHS[day.getMonth()].toLocaleUpperCase("fr-FR") : "",
      an: day ? String(day.getFullYear()) : "",
      heure: fmtH(time),
    },
    an1: "",
    an2: "",
  };
}

/** Textes du haut de page, qui remplacent les exemples écrits en dur (scripts/dc-hero-fixes.mjs). */
function heroFields(
  couple: Couple,
  cers: Ceremony[],
  day: Date | null,
  family: V2Family,
  main: Ceremony | undefined,
) {
  const up = (s: string) => s.toLocaleUpperCase("fr-FR");
  const cap = (s: string) => (s ? s[0].toLocaleUpperCase("fr-FR") + s.slice(1) : s);
  // L'étape d'après, le même jour : elle s'affiche sous la date principale.
  const second = main
    ? cers.slice(cers.indexOf(main) + 1).find((c) => c.date === main.date)
    : undefined;
  const time = main ? hhmm(ceremonyTimeStart(main)) : "";
  const city = couple.city || "";
  const venue = pageLocation(couple, cers).venue;
  const lastDay = parseDay(cers[cers.length - 1]?.date) ?? day;
  // Plusieurs jours : seulement si le programme continue après la date principale.
  const multi = !!(day && lastDay && lastDay.getTime() > day.getTime());
  const fmtH = (t: string) =>
    t
      ? t.replace(
          /^(\d{2}):(\d{2})$/,
          (_, hh, mm) => `${Number(hh)} h${mm === "00" ? "" : ` ${mm}`}`,
        )
      : "";
  const weekday = day ? day.toLocaleDateString("fr-FR", { weekday: "long" }) : "";
  const dateFr = day
    ? cap(day.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }))
    : "";
  const yyyy = day ? String(day.getFullYear()) : "";
  // Fin : celle de la dernière étape du même jour.
  const sameDay = main ? cers.filter((c) => c.date === main.date) : [];
  const endTime = hhmm(sameDay[sameDay.length - 1]?.timeEnd || main?.timeEnd);
  const p1 = couple.partner1Name || "";
  const p2 = couple.partner2Name || "";
  return {
    time,
    timeH: fmtH(time),
    timeRange: [fmtH(time), fmtH(endTime)].filter(Boolean).join(" – "),
    city,
    cityUpper: up(city),
    venue,
    venueCity: [venue, city].filter(Boolean).join(", "),
    dateUpper: day ? up(longDate(day)) : "",
    dateTime: [dateFr, fmtH(time)].filter(Boolean).join(" · "),
    weekdayUpper: up(weekday),
    weekdayTimeUpper: up(
      [weekday, [fmtH(time), fmtH(endTime)].filter(Boolean).join(" – ")]
        .filter(Boolean)
        .join(" · "),
    ),
    second: second ? [second.label || second.name, second.venue].filter(Boolean).join(" à ") : "",
    secondTimeLabel: second
      ? up(`${hhmm(second.timeStart)} ${second.label || second.name}`.trim())
      : "",
    labels: cers
      .map((c) => c.label || c.name)
      .filter(Boolean)
      .join(", "),
    families: "LES FAMILLES VOUS INVITENT",
    flight: day
      ? `${(p1[0] ?? "M").toUpperCase()}${(p2[0] ?? "I").toUpperCase()}${yyyy} · ${pad2(day.getDate())}.${pad2(day.getMonth() + 1)}`
      : "",
    dd: day ? pad2(day.getDate()) : "",
    mm: day ? pad2(day.getMonth() + 1) : "",
    yyyy,
    dateCompact: day
      ? multi && lastDay
        ? `${pad2(day.getDate())}–${pad2(lastDay.getDate())}.${pad2(lastDay.getMonth() + 1)}.${yyyy}`
        : `${pad2(day.getDate())}.${pad2(day.getMonth() + 1)}.${yyyy}`
      : "",
    dateRange: day
      ? multi && lastDay
        ? `${day.getDate()} et ${lastDay.getDate()} ${MONTHS[lastDay.getMonth()]}`
        : `${day.getDate()} ${MONTHS[day.getMonth()]}`
      : "",
    duration:
      multi && day && lastDay
        ? `${Math.round((lastDay.getTime() - day.getTime()) / 864e5) + 1} jours`
        : "1 jour",
    org: family === "entreprise" ? p1 : "",
    event: family === "entreprise" ? p2 || p1 : "",
    ini: (p1[0] ?? "M").toUpperCase(),
  };
}

// ---------- Ce que l'application ajoute aux valeurs de la maquette ----------

function googleCalendar(d: V2Data, couple: Couple) {
  const start = new Date(d.dateISO);
  const end = new Date(start.getTime() + 4 * 36e5);
  const fmt = (x: Date) =>
    x
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  // Sans heure connue : un événement sur la journée entière, pas un midi inventé.
  const ymd = (x: Date) => `${x.getFullYear()}${pad2(x.getMonth() + 1)}${pad2(x.getDate())}`;
  const nextDay = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  const dates = d.hasTime ? `${fmt(start)}/${fmt(end)}` : `${ymd(start)}/${ymd(nextDay)}`;
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: d.titre || "Invitation",
    dates,
    location: [d.lieu?.nom, couple.city].filter(Boolean).join(", "),
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/**
 * Visionneuse plein écran de la galerie. Rendue par un portail : le gabarit
 * est mis à l'échelle (zoom) dans une colonne de 390 px, un position:fixed
 * posé dedans en hériterait.
 */
function V2Lightbox({
  images,
  index,
  onClose,
}: {
  images: string[];
  index: number;
  onClose: () => void;
}) {
  const [i, setI] = React.useState(index);
  const step = (dir: -1 | 1) => setI((x) => (x + dir + images.length) % images.length);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createPortal(
    <div
      className="mi-v2-lbx"
      role="dialog"
      aria-modal="true"
      aria-label="Photo en grand"
      onClick={onClose}
    >
      <img src={images[i]} alt="" onClick={(e) => e.stopPropagation()} />
      <button type="button" className="mi-v2-lbx-x" aria-label="Fermer" onClick={onClose}>
        ✕
      </button>
      {images.length > 1 ? (
        <>
          <button
            type="button"
            className="mi-v2-lbx-nav mi-v2-lbx-prev"
            aria-label="Photo précédente"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="mi-v2-lbx-nav mi-v2-lbx-next"
            aria-label="Photo suivante"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
          >
            ›
          </button>
          <span className="mi-v2-lbx-ct">
            {i + 1} / {images.length}
          </span>
        </>
      ) : null}
    </div>,
    document.body,
  );
}

/** Une photo de la galerie : un bouton qui l'ouvre en grand. */
function GalleryPhoto({
  src,
  index,
  onOpen,
  className = "mi-gph",
  eager = false,
}: {
  src: string;
  index: number;
  onOpen: (i: number) => void;
  className?: string;
  eager?: boolean;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => onOpen(index)}
      aria-label={`Voir la photo ${index + 1} en grand`}
    >
      <img src={src} alt="" loading={eager ? "eager" : "lazy"} draggable={false} />
    </button>
  );
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

/** Grande photo : les photos se relaient en fondu, avec des points pour choisir. */
function GalleryFade({ images, onOpen }: { images: string[]; onOpen: (i: number) => void }) {
  const [cur, setCur] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  React.useEffect(() => {
    if (images.length < 2 || paused || prefersReducedMotion()) return;
    const t = window.setTimeout(() => setCur((c) => (c + 1) % images.length), 4500);
    return () => window.clearTimeout(t);
  }, [cur, paused, images.length]);
  return (
    <div className="mi-gal-fade">
      <div
        className="mi-fd-stage"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        {images.map((src, i) => (
          <GalleryPhoto
            key={i}
            src={src}
            index={i}
            onOpen={onOpen}
            eager={i < 2}
            className={`mi-gph mi-fd-img${i === cur ? " on" : ""}`}
          />
        ))}
      </div>
      {images.length > 1 ? (
        <div className="mi-fd-dots" role="group" aria-label="Choisir une photo">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Photo ${i + 1}`}
              aria-current={i === cur || undefined}
              className={i === cur ? "on" : undefined}
              onClick={() => setCur(i)}
            >
              <span />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Mosaïque : par groupes de trois, une grande photo et deux petites empilées,
 * la grande alternant de côté d'un groupe à l'autre. Un reste de deux photos
 * se partage la largeur, une photo seule la prend toute.
 */
function GalleryBento({ images, onOpen }: { images: string[]; onOpen: (i: number) => void }) {
  const groups: number[][] = [];
  for (let i = 0; i < images.length; i += 3) {
    groups.push(images.slice(i, i + 3).map((_, j) => i + j));
  }
  return (
    <div className="mi-gal-bento">
      {groups.map((g, gi) => (
        <div
          key={gi}
          className={`mi-bt mi-bt-${g.length}${g.length === 3 && gi % 2 === 1 ? " mi-bt-rev" : ""}`}
        >
          {g.map((i) => (
            <GalleryPhoto key={i} src={images[i]} index={i} onOpen={onOpen} />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Défilement portrait : une rangée de photos verticales qu'on fait glisser du
 * doigt. Elle avance seule d'une photo toutes les 3,5 s et marque une pause
 * quand l'invité la touche.
 */
function GalleryPortrait({ images, onOpen }: { images: string[]; onOpen: (i: number) => void }) {
  const track = React.useRef<HTMLDivElement>(null);
  const pauseUntil = React.useRef(0);
  React.useEffect(() => {
    if (images.length < 2 || prefersReducedMotion()) return;
    const t = window.setInterval(() => {
      const el = track.current;
      if (!el || Date.now() < pauseUntil.current) return;
      const card = el.firstElementChild as HTMLElement | null;
      const stepPx = card ? card.offsetWidth + 10 : 160;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + stepPx, behavior: "smooth" });
    }, 3500);
    return () => window.clearInterval(t);
  }, [images.length]);
  const hold = () => {
    pauseUntil.current = Date.now() + 6000;
  };
  return (
    <div ref={track} className="mi-gal-pt" onPointerDown={hold} onWheel={hold} onTouchStart={hold}>
      {images.map((src, i) => (
        <GalleryPhoto key={i} src={src} index={i} onOpen={onOpen} eager={i < 3} />
      ))}
    </div>
  );
}

/** La galerie de photos, dans l'affichage choisi par l'organisateur. */
function V2Gallery({ images, display }: { images: string[]; display: GalleryDisplay }) {
  const [open, setOpen] = React.useState(-1);
  const body =
    display === "fade" ? (
      <GalleryFade images={images} onOpen={setOpen} />
    ) : display === "portrait" ? (
      <GalleryPortrait images={images} onOpen={setOpen} />
    ) : (
      <GalleryBento images={images} onOpen={setOpen} />
    );
  return (
    <div className="mi-gal" data-display={display} data-n={images.length}>
      {body}
      {open >= 0 ? <V2Lightbox images={images} index={open} onClose={() => setOpen(-1)} /> : null}
    </div>
  );
}

/** Les infos pratiques ou le contact, et de quoi appeler s'il y a un numéro. */
function V2Infos({
  lines,
  contact,
}: {
  lines: string[];
  contact: { nom: string; tel: string } | null;
}) {
  return (
    <>
      {lines.filter(Boolean).map((t, i) => (
        <p className="k-p" key={i}>
          {t}
        </p>
      ))}
      {contact?.tel ? (
        <a href={`tel:${contact.tel.replace(/[^\d+]/g, "")}`} className="k-btn2">
          {contact.nom ? `Appeler ${contact.nom}` : "Appeler"}
        </a>
      ) : null}
    </>
  );
}

type ProgItem = { heure: string; titre: string; lieu: string };
type ProgGroup = { label: string; jour: string; items: ProgItem[] };

/**
 * Programme : un onglet par cérémonie (dot, mairie, église, réception…), et
 * sous l'onglet actif les étapes de cette cérémonie. Avec une seule
 * cérémonie, pas d'onglets. Les classes k-chips, k-card et k-tl sont celles
 * du kit présent dans tous les thèmes V2.
 */
function V2ProgramTabs({ groups }: { groups: ProgGroup[] }) {
  const [cur, setCur] = React.useState(0);
  const list = groups.filter((g) => g.items.some((x) => x.titre || x.heure));
  const i = Math.min(cur, list.length - 1);
  const g = list[i];
  if (!g) return null;
  return (
    <>
      {list.length > 1 ? (
        <div className="k-chips" role="tablist" aria-label="Étapes du programme">
          {list.map((x, j) => (
            <button
              key={j}
              type="button"
              role="tab"
              aria-selected={j === i}
              className="k-chip"
              onClick={() => setCur(j)}
            >
              {x.label}
            </button>
          ))}
        </div>
      ) : null}
      <ol className="k-card k-tl" role={list.length > 1 ? "tabpanel" : undefined}>
        {g.jour ? <li className="k-day">{g.jour}</li> : null}
        {g.items.map((e, j) => (
          <li className="k-ev" key={j}>
            <time>{e.heure}</time>
            <span className="k-dot" aria-hidden="true"></span>
            <div>
              <b>{e.titre}</b>
              <span>{e.lieu}</span>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

type StoryItem = { annee: string; titre: string; texte: string; photo: string };

/** Libellé d'onglet : l'année, sinon le titre, sinon « Étape n ». */
function storyLabel(s: StoryItem, i: number) {
  return s.annee || s.titre || `Étape ${i + 1}`;
}

/**
 * « Notre histoire », affichage « Années » : des onglets d'années et une carte
 * par étape. C'est le bloc des thèmes mariage V2, avec leurs propres styles
 * (k-chips, k-card, k-story), présents dans tous les thèmes.
 */
function V2StoryTabs({ steps }: { steps: StoryItem[] }) {
  const [cur, setCur] = React.useState(0);
  const i = Math.min(cur, steps.length - 1);
  const s = steps[i];
  if (!s) return null;
  return (
    <>
      {steps.length > 1 ? (
        <div className="k-chips" role="tablist" aria-label="Étapes de notre histoire">
          {steps.map((x, j) => (
            <button
              key={j}
              type="button"
              role="tab"
              aria-selected={j === i}
              className="k-chip"
              onClick={() => setCur(j)}
            >
              {storyLabel(x, j)}
            </button>
          ))}
        </div>
      ) : null}
      <article className="k-card k-story" role="tabpanel">
        {s.photo ? (
          <div
            className="k-img k-img-s"
            role="img"
            aria-label={s.titre || "Photo de cette étape"}
            style={{
              backgroundImage: `url("${s.photo}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        ) : null}
        <div className="k-pad">
          {steps.length === 1 && s.annee ? <span className="mi-sty-an">{s.annee}</span> : null}
          {s.titre ? <h3 className="k-h3">{s.titre}</h3> : null}
          {s.texte ? <p className="k-p">{s.texte}</p> : null}
        </div>
      </article>
    </>
  );
}

const STORY_STEP_MS = 6500;

/**
 * « Notre histoire », affichage « Stories » : un cadre en portrait où les
 * étapes défilent, avec une barre de progression par étape. On touche à
 * droite pour avancer, à gauche pour revenir ; un appui long met en pause.
 */
function V2StoryStories({ steps }: { steps: StoryItem[] }) {
  const n = steps.length;
  const [cur, setCur] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [still] = React.useState(prefersReducedMotion);
  const box = React.useRef<HTMLDivElement>(null);
  const pressAt = React.useRef(0);

  React.useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.45,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (n === 0) return null;
  const i = Math.min(cur, n - 1);
  const auto = n > 1 && !still && !stopped;
  const running = auto && visible && !held;
  const go = (d: number) => setCur((c) => (c + d + n) % n);
  const press = () => {
    pressAt.current = Date.now();
    setHeld(true);
  };
  const release = () => setHeld(false);
  const tap = (d: number) => {
    // Un appui long sert à mettre en pause : il ne change pas d'étape.
    if (Date.now() - pressAt.current > 350) return;
    go(d);
  };

  return (
    <div
      ref={box}
      className="mi-sts"
      role="group"
      aria-roledescription="diaporama"
      aria-label="Notre histoire"
    >
      {steps.map((s, j) => (
        <div key={j} className={`mi-sts-sl${j === i ? " is-on" : ""}`} aria-hidden={j !== i}>
          {s.photo ? (
            <div
              key={j === i ? `on-${i}` : "off"}
              className="mi-sts-ph"
              style={{ backgroundImage: `url("${s.photo}")` }}
            />
          ) : (
            <div className="mi-sts-ph mi-sts-np" />
          )}
          <div className="mi-sts-cap">
            {s.annee ? <span className="mi-sts-an">{s.annee}</span> : null}
            {s.titre ? <h3 className="mi-sts-h">{s.titre}</h3> : null}
            {s.texte ? <p className="mi-sts-p">{s.texte}</p> : null}
          </div>
        </div>
      ))}

      {n > 1 ? (
        <>
          <div className="mi-sts-bar" aria-hidden="true">
            {steps.map((_, j) => (
              <span key={j}>
                <i
                  key={j === i ? `run-${i}` : "idle"}
                  className={j < i ? "is-done" : j === i ? (auto ? "is-run" : "is-done") : ""}
                  style={
                    j === i && auto
                      ? { animationPlayState: running ? "running" : "paused" }
                      : undefined
                  }
                  onAnimationEnd={j === i ? () => go(1) : undefined}
                />
              </span>
            ))}
          </div>
          <button
            type="button"
            className="mi-sts-tap mi-sts-prev"
            aria-label="Étape précédente"
            onPointerDown={press}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onClick={() => tap(-1)}
          />
          <button
            type="button"
            className="mi-sts-tap mi-sts-next"
            aria-label="Étape suivante"
            onPointerDown={press}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onClick={() => tap(1)}
          />
          {!still ? (
            <button
              type="button"
              className="mi-sts-pp"
              aria-label={stopped ? "Reprendre le défilement" : "Mettre en pause"}
              onClick={() => setStopped((v) => !v)}
            >
              {stopped ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M7 4.5v15l13-7.5z" />
                </svg>
              ) : (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="6" y="4.5" width="4" height="15" rx="1" />
                  <rect x="14" y="4.5" width="4" height="15" rx="1" />
                </svg>
              )}
            </button>
          ) : null}
          <span className="mi-sts-ct" aria-live="polite">
            Étape {i + 1} sur {n}
          </span>
        </>
      ) : null}
    </div>
  );
}

/**
 * Dress code, affichage « Inspirations » : les photos en planche, sur deux
 * colonnes décalées. Une photo s'ouvre en grand au toucher.
 */
function V2DressBoard({ images }: { images: string[] }) {
  const [open, setOpen] = React.useState(-1);
  if (images.length === 0) return null;
  const cols =
    images.length === 1
      ? [images.map((src, i) => ({ src, i }))]
      : ([[], []] as { src: string; i: number }[][]);
  if (images.length > 1) images.forEach((src, i) => cols[i % 2].push({ src, i }));
  return (
    <div className="mi-drb">
      <span className="mi-drb-eb">Inspirations</span>
      <div className={`mi-drb-grid${images.length === 1 ? " is-one" : ""}`}>
        {cols.map((col, c) => (
          <div key={c} className="mi-drb-col">
            {col.map(({ src, i }) => (
              <GalleryPhoto key={i} src={src} index={i} onOpen={setOpen} className="mi-drb-ph" />
            ))}
          </div>
        ))}
      </div>
      {open >= 0 ? <V2Lightbox images={images} index={open} onClose={() => setOpen(-1)} /> : null}
    </div>
  );
}

/** Dress code : texte et pastilles de couleurs, pour les thèmes sans bloc dédié. */
function V2Dress({
  texte,
  couleurs,
  board,
}: {
  texte: string;
  couleurs: string[];
  board: string[];
}) {
  return (
    <div className="mi-drs">
      {texte ? <p className="k-p">{texte}</p> : null}
      {couleurs.length > 0 ? (
        <div className="mi-drs-sws" aria-label="Couleurs conseillées">
          {couleurs.map((c, i) => (
            <span key={i} className="mi-drs-sw" style={{ background: c }} />
          ))}
        </div>
      ) : null}
      <V2DressBoard images={board} />
    </div>
  );
}

const same = (a: string, b: string) =>
  a.trim().toLocaleLowerCase("fr") === b.trim().toLocaleLowerCase("fr");

/**
 * « Thème du mariage » : le nom du thème, un texte (verset, phrase) et sa
 * référence. Deux affichages : une citation sur carte, ou un bandeau aux
 * couleurs de l'accent, sur toute la largeur.
 */
function V2ThemeBlock({
  eyebrow,
  titre,
  texte,
  reference,
  display,
}: {
  eyebrow: string;
  titre: string;
  texte: string;
  reference: string;
  display: "card" | "band";
}) {
  // Un titre laissé à « Thème du mariage » ferait doublon avec le surtitre.
  const t = titre && !same(titre, eyebrow) ? titre : "";
  if (display === "band") {
    return (
      <div className="mi-tb-band">
        <span className="mi-tb-eb">{eyebrow}</span>
        <span className="mi-tb-rule" aria-hidden="true" />
        {t ? <p className="mi-tb-title">{t}</p> : null}
        {texte ? <p className="mi-tb-txt">{texte}</p> : null}
        {reference ? <p className="mi-tb-ref">{reference}</p> : null}
      </div>
    );
  }
  return (
    <>
      <span className="k-eb">{eyebrow}</span>
      <div className="k-card k-pad k-verse mi-tb-card">
        <span className="mi-tb-q" aria-hidden="true">
          “
        </span>
        {t ? <p className="k-vq">{t}</p> : null}
        {texte ? <p className="k-p">{texte}</p> : null}
        {reference ? <p className="mi-tb-ref">{reference}</p> : null}
      </div>
    </>
  );
}

export function buildApp(
  couple: Couple,
  ceremonies: Ceremony[],
  d: V2Data,
  rsvpSlot: React.ReactNode,
  guestbookSlot: React.ReactNode = null,
) {
  // Galerie masquée (ou retirée en Standard) : ses photos ne servent nulle
  // part ailleurs sur la page, pas même dans les emplacements décoratifs.
  const gallery = couple.galleryEnabled ? (d.galerie as string[]).slice(0, 20) : [];
  const imgs: Record<string, string> = {
    hero: couple.heroImageUrl || "",
    fig1: gallery[0] || "",
    fig2: gallery[1] || "",
    fig3: gallery[2] || "",
    g1: gallery[0] || "",
    g2: gallery[1] || "",
    g3: gallery[2] || "",
  };
  const cap: Record<string, string> = { fig1: "", fig2: "", fig3: "" };
  const has = (s?: string | null) => !!(s && s.trim());
  const galleryDisplay = normalizeGalleryDisplay(couple.galleryDisplay);
  const storyMode = normalizeStoryMode(couple.storyLayout);
  const storyOn = couple.storyEnabled !== false && d.histoire.length > 0;
  const dressBoard =
    couple.dressCodeDisplay === "moodboard"
      ? ((couple.dressCodeImages as string[] | undefined) ?? []).filter(Boolean).slice(0, 6)
      : [];
  const themeBlockDisplay = couple.themeBlockStyle?.display === "band" ? "band" : "card";
  return {
    slots: {
      rsvp: rsvpSlot,
      guestbook: guestbookSlot,
      gallery: <V2Gallery images={gallery} display={galleryDisplay} />,
      prog: <V2ProgramTabs groups={d.programmeGroupes} />,
      story:
        storyMode === "stories" ? (
          <V2StoryStories steps={d.histoire} />
        ) : (
          <V2StoryTabs steps={d.histoire} />
        ),
      // Thèmes à bloc d'histoire dédié : en mode « Stories », leur bloc se
      // masque et celui-ci prend sa place.
      storyStories: storyMode === "stories" ? <V2StoryStories steps={d.histoire} /> : null,
      dress: <V2Dress texte={d.dress.texte} couleurs={d.dress.couleurs} board={dressBoard} />,
      // Thèmes à bloc dress code dédié : la planche se place sous leurs pastilles.
      dressExtra: dressBoard.length ? <V2DressBoard images={dressBoard} /> : null,
      infos: <V2Infos lines={d.acces} contact={d.contactInInfos ? d.contact : null} />,
      contact: (
        <V2Infos
          lines={[[d.contact.nom, d.contact.tel].filter(Boolean).join(" · ")]}
          contact={d.contact}
        />
      ),
      themeBlock: (
        <V2ThemeBlock
          eyebrow="Thème du mariage"
          titre={couple.themeBlockTitle ?? ""}
          texte={couple.themeBlockBody ?? ""}
          reference={couple.themeBlockReference ?? ""}
          display={themeBlockDisplay}
        />
      ),
    },
    gal: { title: couple.galleryTitle?.trim() || null },
    storyTitle: couple.storyTitle?.trim() || null,
    dressTitle: couple.dressCodeTitle?.trim() || null,
    show: {
      mot: has(d.mot.texte),
      prog: d.programme.length > 0,
      lieu: has(d.lieu.nom),
      dress:
        couple.dressCodeEnabled !== false &&
        (has(d.dress.texte) || d.dress.couleurs.length > 0 || dressBoard.length > 0),
      gifts: couple.registryEnabled === true && has(d.cadeaux),
      guestbook: !!guestbookSlot,
      contacts: has(couple.contactName) || has(couple.contactPhone),
      infos: d.acces.length > 0,
      themeBlock:
        couple.themeBlockEnabled === true &&
        (has(couple.themeBlockTitle) || has(couple.themeBlockBody)),
      spk: d.intervenants.length > 0,
      parts: d.partenaires > 0,
      gallery: couple.galleryEnabled === true && gallery.length > 0,
      story: storyOn,
      storyStories: storyOn && storyMode === "stories",
      countdown: couple.countdownEnabled !== false && !!d.hasDate,
      annonce: has(d.annonce),
      hommage: has(d.hommage?.texte),
      pm: has(d.parrain?.nom) || has(d.marraine?.nom),
      perks: (d.avantages ?? []).length > 0,
    },
    links: {
      agenda: d.hasDate ? googleCalendar(d, couple) : "",
      maps: pageLocation(couple, ceremonies).maps,
      registry: (couple.registryStores ?? []).find((s) => s.url)?.url || "",
      tel: couple.contactPhone ? `tel:${couple.contactPhone.replace(/\s+/g, "")}` : "",
    },
    img: (key: string) => imgs[key] || "",
    /** Style d'image pour une URL dynamique (photo de l'étape d'histoire choisie…). */
    imgCss: (url?: string | null): React.CSSProperties =>
      url
        ? {
            backgroundImage: `url("${url}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }
        : {},
    imgStyle: (key: string): React.CSSProperties =>
      imgs[key]
        ? {
            backgroundImage: `url("${imgs[key]}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }
        : {},
    caption: (key: string) => cap[key] || "",
    copyAddress: (e: React.MouseEvent) => {
      e.preventDefault();
      const text = [d.lieu.nom, d.lieu.adresse].filter(Boolean).join(", ");
      void navigator.clipboard?.writeText(text);
    },
  };
}

// ---------- Gabarit ----------

export interface V2ThemeModule {
  slug: string;
  scope: string;
  defaultAccent: string | null;
  /** Les blocs présents dans la maquette : « infos », « contacts ». */
  blocks?: string[];
  fonts: string[];
  css: string;
  /** Données d'exemple de la maquette (absentes des premiers thèmes générés). */
  sample?: Record<string, any>;
  Logic: React.ComponentType<any>;
  markup: (v: any) => React.ReactNode;
}

/** Retouches propres à un thème : données décoratives (billet, monogramme…). */
export type V2Extras = (d: V2Data, couple: Couple) => Partial<V2Data>;

const DESIGN_WIDTH = 390;

function useFonts(urls: string[]) {
  React.useEffect(() => {
    for (const href of urls) {
      if (document.querySelector(`link[data-mi-font="${CSS.escape(href)}"]`)) continue;
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = href;
      l.dataset.miFont = href;
      document.head.appendChild(l);
    }
  }, [urls]);
}

/**
 * Les maquettes sont dessinées à 390 px de large, souvent en position absolue :
 * plutôt que de les déformer, on les met à l'échelle de l'écran (zoom), sans
 * jamais les agrandir au-delà de leur taille d'origine.
 */
/**
 * Les maquettes calibrent leurs grands titres sur des noms d'exemple courts
 * (« Kôrô. », « Maison Akwaba »). Un nom plus long déborderait de l'écran :
 * on réduit alors la taille du texte, jusqu'à 45 % au plus.
 */
function useFitText(ref: React.RefObject<HTMLDivElement | null>, names: string[], deps: unknown[]) {
  React.useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cancelled = false;
    const fit = () => {
      if (cancelled) return;
      // Les textes réduits au passage précédent repartent de leur taille d'origine
      // (le nom a pu raccourcir dans l'éditeur).
      for (const el of Array.from(root.querySelectorAll<HTMLElement>("[data-mi-fit]"))) {
        el.style.fontSize = el.dataset.miFit === "-" ? "" : el.dataset.miFit!;
        delete el.dataset.miFit;
      }
      const box = root.getBoundingClientRect();
      const scale = box.width / DESIGN_WIDTH || 1;
      const margin = 6 * scale;
      const range = document.createRange();
      // Seuls les textes qui portent un nom saisi : les bandeaux décoratifs
      // (« JOYEUX ANNIVERSAIRE · … ») débordent volontairement.
      const keys = names
        .map((n) => n.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr-FR"))
        .filter((n) => n.length >= 3);
      if (!keys.length) return;
      for (const el of Array.from(root.querySelectorAll<HTMLElement>("*"))) {
        const own = Array.from(el.childNodes)
          .filter((c) => c.nodeType === 3)
          .map((c) => c.textContent ?? "")
          .join(" ")
          .replace(/\s+/g, " ")
          .toLocaleLowerCase("fr-FR");
        const o = own.trim();
        // Le nom entier, ou un morceau d'au moins 4 lettres (titre coupé sur deux lignes) ;
        // pas un chiffre seul comme le grand « 40 » décoratif.
        if (
          !o ||
          !keys.some((k) => o.includes(k) || (o.length >= 4 && /\p{L}/u.test(o) && k.includes(o)))
        )
          continue;
        const cs = getComputedStyle(el);
        // Étendue réelle du texte, et non de la boîte (souvent pleine largeur).
        range.selectNodeContents(el);
        const t = range.getBoundingClientRect();
        if (!t.width) continue;
        const r = el.getBoundingClientRect();
        // Un mot plus long que sa colonne déborde même quand le texte peut passer à la ligne.
        const wrapped = cs.whiteSpace !== "nowrap" && cs.whiteSpace !== "pre";
        const right = wrapped ? Math.min(box.right - margin, r.right) : box.right - margin;
        const left = wrapped ? Math.max(box.left + margin, r.left) : box.left + margin;
        const overRight = t.right > right + 1;
        const overLeft = t.left < left - 1;
        if (!overRight && !overLeft) continue;
        const ratio =
          overRight && overLeft
            ? (right - left) / t.width
            : overRight
              ? (right - Math.max(t.left, left)) / t.width
              : (Math.min(t.right, right) - left) / t.width;
        if (ratio < 0.97 && ratio > 0) {
          const size = parseFloat(cs.fontSize);
          // Taille d'origine (style en ligne de la maquette), pour la rétablir au passage suivant.
          el.dataset.miFit = el.style.fontSize || "-";
          el.style.fontSize = `${Math.max(size * 0.45, size * ratio)}px`;
        }
      }
    };
    const id = requestAnimationFrame(fit);
    // Les polices du thème arrivent après le premier rendu, et élargissent le texte.
    const onFonts = () => requestAnimationFrame(fit);
    document.fonts?.addEventListener?.("loadingdone", onFonts);
    void document.fonts?.ready.then(onFonts);
    const late = window.setTimeout(fit, 1500);
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
      window.clearTimeout(late);
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

function useFitZoom(ref: React.RefObject<HTMLDivElement | null>) {
  const [zoom, setZoom] = React.useState(1);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setZoom(Math.min(1, w / DESIGN_WIDTH));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return zoom;
}

export function createV2Template(mod: V2ThemeModule, family: V2Family, extras?: V2Extras) {
  function V2Template({ couple, ceremonies, rsvpSlot, guestbookSlot }: TemplateProps) {
    useFonts(mod.fonts);
    const outer = React.useRef<HTMLDivElement>(null);
    const zoom = useFitZoom(outer);
    const d = React.useMemo(() => {
      const base = buildData(couple, ceremonies, family, mod.blocks ?? []);
      // Clés propres à la maquette (dates dans son format), puis les vraies données.
      const merged = mod.sample
        ? (mergeData(adaptSample(mod.sample, base.localISO, base.hasTime), base) as V2Data)
        : base;
      return extras ? (mergeData(merged, extras(merged, couple)) as V2Data) : merged;
    }, [couple, ceremonies]);
    const app = React.useMemo(
      () => buildApp(couple, ceremonies, d, rsvpSlot, guestbookSlot),
      [couple, ceremonies, d, rsvpSlot, guestbookSlot],
    );
    const accent = couple.accentColor || mod.defaultAccent || undefined;
    const fonts = v2Fonts(couple.customFontTitle, couple.customFontBody);
    const overrideCss = v2OverrideCss(mod.scope, { accent: couple.accentColor });
    const themeCss = React.useMemo(
      () => swapThemeFonts(mod.css, fonts.title, fonts.body),
      [fonts.title, fonts.body],
    );
    const Logic = mod.Logic;
    // Rendu dans le navigateur seulement : le compte à rebours dépend de
    // l'heure, qui diffère entre le serveur et l'appareil de l'invité.
    const [mounted, setMounted] = React.useState(false);
    React.useEffect(() => setMounted(true), []);
    const inner = React.useRef<HTMLDivElement>(null);
    useFitText(inner, [couple.partner1Name || "", couple.partner2Name || ""], [mounted, d, zoom]);
    return (
      <div
        ref={outer}
        className={`mi-v2 ${mod.scope}`}
        style={{ width: "100%", display: "flex", justifyContent: "center" }}
      >
        {fonts.href ? <link rel="stylesheet" href={fonts.href} /> : null}
        <style>{themeCss + V2_BASE_CSS + V2_GUESTBOOK_CSS + overrideCss}</style>
        <div ref={inner} style={{ width: DESIGN_WIDTH, zoom, flex: "none" }}>
          {mounted ? (
            <Logic
              d={d}
              app={app}
              markup={mod.markup}
              accent={accent}
              showStory={
                couple.storyEnabled !== false &&
                normalizeStoryMode(couple.storyLayout) !== "stories"
              }
            />
          ) : (
            <div style={{ minHeight: "100dvh" }} />
          )}
        </div>
      </div>
    );
  }
  V2Template.displayName = `V2Template(${mod.slug})`;
  return V2Template;
}

/** Le formulaire de réponse de l'application, posé dans le bloc de la maquette. */
const V2_BASE_CSS = `
.mi-v2 .mi-slot{width:100%;text-align:left}
.mi-v2 .k-rsvp .mi-slot{margin-top:6px}
.mi-v2 .k-rsvp .mi-slot:has(.mi-rsvp-v2),.mi-v2 .mi-rsvp-v2{display:contents}
.mi-v2 .k-rsvp:has(.mi-rsvp-done)>.k-eb,.mi-v2 .k-rsvp:has(.mi-rsvp-done)>.k-h2,.mi-v2 .k-rsvp:has(.mi-rsvp-done)>.k-p{display:none}
.mi-v2 .mi-rsvp-v2 .k-ok+.k-h2{margin-top:18px}
.mi-v2 .mi-rsvp-v2 .k-lnk{min-height:44px}
.mi-v2 .k-sec:has(>.k-rsvp .mi-slot:empty){display:none}

/* ---- Galerie générique : fondu, mosaïque ou défilement portrait ---- */
.mi-v2 .mi-gal{margin-top:18px;width:100%;--gr:var(--R,16px)}
.mi-v2 .mi-gph{display:block;width:100%;height:100%;padding:0;border:0;background:var(--alt,#EDE9E2);cursor:zoom-in;overflow:hidden;border-radius:var(--gr);-webkit-tap-highlight-color:transparent}
.mi-v2 .mi-gph img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.2,.7,.2,1)}
.mi-v2 .mi-gph:active img{transform:scale(1.03)}
.mi-v2 .mi-gph:focus-visible{outline:2px solid var(--acc,#16110F);outline-offset:2px}
/* fondu */
.mi-v2 .mi-fd-stage{position:relative;aspect-ratio:4/5;border-radius:var(--gr);overflow:hidden;background:var(--alt,#EDE9E2)}
.mi-v2 .mi-fd-img{position:absolute;inset:0;opacity:0;transition:opacity 1.2s ease;pointer-events:none}
.mi-v2 .mi-fd-img.on{opacity:1;pointer-events:auto}
.mi-v2 .mi-fd-img img{transform:scale(1.06);transition:transform 6s ease-out}
.mi-v2 .mi-fd-img.on img{transform:scale(1)}
.mi-v2 .mi-fd-dots{display:flex;justify-content:center;flex-wrap:wrap;margin-top:6px}
.mi-v2 .mi-fd-dots button{width:28px;height:44px;border:0;padding:0;background:none;cursor:pointer;display:grid;place-items:center}
.mi-v2 .mi-fd-dots span{display:block;width:7px;height:7px;border-radius:999px;background:var(--ink,#16110F);opacity:.25;transition:width .3s ease,opacity .3s ease}
.mi-v2 .mi-fd-dots button.on span{width:20px;opacity:.9}
/* mosaïque */
.mi-v2 .mi-gal-bento{display:flex;flex-direction:column;gap:10px}
.mi-v2 .mi-bt{display:grid;gap:10px}
.mi-v2 .mi-bt-3{grid-template-columns:1.25fr 1fr;grid-template-rows:repeat(2,140px)}
.mi-v2 .mi-bt-3>.mi-gph:first-child{grid-row:span 2}
.mi-v2 .mi-bt-3.mi-bt-rev{grid-template-columns:1fr 1.25fr}
.mi-v2 .mi-bt-3.mi-bt-rev>.mi-gph:first-child{grid-column:2;grid-row:1/span 2}
.mi-v2 .mi-bt-3.mi-bt-rev>.mi-gph:nth-child(2){grid-column:1;grid-row:1}
.mi-v2 .mi-bt-3.mi-bt-rev>.mi-gph:nth-child(3){grid-column:1;grid-row:2}
.mi-v2 .mi-bt-2{grid-template-columns:1fr 1fr}
.mi-v2 .mi-bt-2>.mi-gph{aspect-ratio:4/5}
.mi-v2 .mi-bt-1>.mi-gph{aspect-ratio:16/10}
/* défilement portrait */
.mi-v2 .mi-gal-pt{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -24px;padding:0 24px;scroll-padding:0 24px;overscroll-behavior-x:contain}
.mi-v2 .mi-gal-pt::-webkit-scrollbar{display:none}
.mi-v2 .mi-gal-pt>.mi-gph{flex:none;width:58%;aspect-ratio:2/3;height:auto;scroll-snap-align:start}
.mi-v2 .mi-gal[data-n="1"] .mi-gal-pt>.mi-gph{width:100%}
@media (prefers-reduced-motion:reduce){
  .mi-v2 .mi-fd-img,.mi-v2 .mi-fd-img img{transition:none}
}

/* ---- Visionneuse (portail hors du gabarit zoomé) ---- */
.mi-v2-lbx{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(10,8,7,.92);padding:16px}
.mi-v2-lbx img{max-width:100%;max-height:86vh;border-radius:10px;object-fit:contain}
.mi-v2-lbx button{border:0;cursor:pointer;background:rgba(255,255,255,.14);color:#fff;border-radius:999px;display:grid;place-items:center}
.mi-v2-lbx .mi-v2-lbx-x{position:absolute;top:14px;right:14px;width:44px;height:44px;font-size:17px}
.mi-v2-lbx .mi-v2-lbx-nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;font-size:26px;line-height:1}
.mi-v2-lbx .mi-v2-lbx-prev{left:10px}
.mi-v2-lbx .mi-v2-lbx-next{right:10px}
.mi-v2-lbx .mi-v2-lbx-ct{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);color:#fff;font-size:13px;opacity:.8}

/* ---- Notre histoire : années (onglets) et stories ---- */
.mi-v2 .k-chip[aria-selected=true]{background:var(--acc);color:var(--on,#fff);border-color:var(--acc)}
/* Bouton « Ajouter à mon agenda » sans lien (pas de date saisie) : on le retire. */
.mi-v2 a.k-btn2[href="#"]{display:none}
.mi-v2 .k-chip{transition:background .2s,color .2s,border-color .2s}
.mi-v2 .mi-sty-an{display:block;font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.65;margin-bottom:4px}
.mi-v2 .mi-sts{position:relative;width:100%;aspect-ratio:4/5;margin-top:28px;border-radius:var(--R,16px);overflow:hidden;background:#111;color:#fff;text-align:left;isolation:isolate;user-select:none;-webkit-user-select:none;box-shadow:0 18px 40px -22px rgba(0,0,0,.55)}
.mi-v2 .mi-sts-sl{position:absolute;inset:0;opacity:0;transition:opacity .7s ease;pointer-events:none}
.mi-v2 .mi-sts-sl.is-on{opacity:1}
.mi-v2 .mi-sts-ph{position:absolute;inset:0;background-size:cover;background-position:center;transform:scale(1.02)}
.mi-v2 .mi-sts-sl.is-on .mi-sts-ph{animation:mi-sts-kb 9s ease-out both}
.mi-v2 .mi-sts-np{background:radial-gradient(120% 80% at 20% 10%,color-mix(in srgb,var(--acc) 70%,#fff 0%) 0%,var(--acc) 45%,color-mix(in srgb,var(--acc) 55%,#000) 100%)}
.mi-v2 .mi-sts-cap{position:absolute;left:0;right:0;bottom:0;padding:90px 22px 54px;background:linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,.42) 55%,transparent)}
.mi-v2 .mi-sts-np + .mi-sts-cap{background:none;top:0;display:flex;flex-direction:column;justify-content:flex-end}
.mi-v2 .mi-sts-an{display:block;font-family:var(--disp,inherit);font-size:52px;line-height:.95;letter-spacing:-.01em;margin-bottom:8px}
.mi-v2 .mi-sts-h{font-family:var(--disp,inherit);font-size:23px;line-height:1.15;margin:0 0 8px;font-weight:500;color:#fff}
.mi-v2 .mi-sts-p{font-family:var(--body,inherit);font-size:14.5px;line-height:1.5;margin:0;opacity:.92;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.mi-v2 .mi-sts-sl.is-on .mi-sts-cap > *{animation:mi-sts-up .7s cubic-bezier(.2,.7,.2,1) both}
.mi-v2 .mi-sts-sl.is-on .mi-sts-cap > *:nth-child(2){animation-delay:.08s}
.mi-v2 .mi-sts-sl.is-on .mi-sts-cap > *:nth-child(3){animation-delay:.16s}
.mi-v2 .mi-sts::before{content:"";position:absolute;inset:0 0 auto;height:90px;background:linear-gradient(to bottom,rgba(0,0,0,.38),transparent);z-index:1;pointer-events:none}
.mi-v2 .mi-sts-bar{position:absolute;top:12px;left:12px;right:12px;display:flex;gap:4px;z-index:3}
.mi-v2 .mi-sts-bar span{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.35);overflow:hidden}
.mi-v2 .mi-sts-bar i{display:block;height:100%;width:0;background:#fff;border-radius:3px}
.mi-v2 .mi-sts-bar i.is-done{width:100%}
.mi-v2 .mi-sts-bar i.is-run{animation:mi-sts-fill 6.5s linear forwards}
.mi-v2 .mi-sts-tap{position:absolute;top:0;bottom:0;z-index:2;background:transparent;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mi-v2 .mi-sts-prev{left:0;width:34%}
.mi-v2 .mi-sts-next{right:0;width:66%}
.mi-v2 .mi-sts-tap:focus-visible{outline:2px solid #fff;outline-offset:-4px}
.mi-v2 .mi-sts-pp{position:absolute;top:22px;right:10px;z-index:4;width:44px;height:44px;border:0;border-radius:999px;background:transparent;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:.9}
.mi-v2 .mi-sts-pp:focus-visible{outline:2px solid #fff;outline-offset:-6px}
.mi-v2 .mi-sts-ct{position:absolute;left:22px;bottom:20px;z-index:3;font-family:var(--body,inherit);font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;opacity:.75;pointer-events:none}
@keyframes mi-sts-fill{from{width:0}to{width:100%}}
@keyframes mi-sts-kb{from{transform:scale(1.02)}to{transform:scale(1.1)}}
@keyframes mi-sts-up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.mi-v2 .mi-sts-sl,.mi-v2 .mi-sts-sl.is-on .mi-sts-ph,.mi-v2 .mi-sts-sl.is-on .mi-sts-cap > *{animation:none;transition:none}}

/* Pastilles des blocs dress code dédiés : à la ligne au-delà de 5 couleurs. */
.mi-v2 .k-sws{flex-wrap:wrap;justify-content:center}
/* ---- Dress code : planche d'inspirations ---- */
.mi-v2 .mi-drb{width:100%;margin-top:30px}
.mi-v2 .mi-drb-eb{display:block;font-family:var(--body,inherit);font-size:11px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--mu,currentColor);opacity:.85;margin-bottom:12px}
.mi-v2 .mi-drb-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}
.mi-v2 .mi-drb-grid.is-one{grid-template-columns:1fr;max-width:78%;margin:0 auto}
.mi-v2 .mi-drb-col{display:flex;flex-direction:column;gap:10px}
.mi-v2 .mi-drb-col:nth-child(2){padding-top:34px}
.mi-v2 .mi-drb-ph{display:block;width:100%;padding:0;border:0;background:var(--alt,#eee);border-radius:calc(var(--R,16px) * .75);overflow:hidden;cursor:zoom-in;aspect-ratio:3/4}
.mi-v2 .mi-drb-col .mi-drb-ph:nth-child(even){aspect-ratio:4/5}
.mi-v2 .mi-drb-ph img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s ease}
.mi-v2 .mi-drb-ph:hover img{transform:scale(1.04)}

/* ---- Thème du mariage : citation ou bandeau ---- */
.mi-v2 .mi-tb-card{position:relative;margin-top:30px;overflow:visible}
.mi-v2 .mi-tb-q{display:block;font-family:var(--disp,serif);font-size:64px;line-height:.6;height:30px;color:var(--acc);opacity:.85}
.mi-v2 .mi-tb-card .k-p{margin-top:14px}
.mi-v2 .mi-tb-ref{margin:16px 0 0;font-family:var(--body,inherit);font-size:12px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--acc)}
.mi-v2 .mi-tb-band{width:calc(100% + 48px);margin:0 -24px;padding:58px 32px 60px;background:var(--acc);color:var(--on,#fff);text-align:center;display:flex;flex-direction:column;align-items:center}
.mi-v2 .mi-tb-eb{font-family:var(--body,inherit);font-size:11.5px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;opacity:.85}
.mi-v2 .mi-tb-rule{display:block;width:38px;height:1px;background:currentColor;opacity:.5;margin:18px 0 20px}
.mi-v2 .mi-tb-title{margin:0;font-family:var(--disp,serif);font-weight:var(--dw,400);font-size:36px;line-height:1.12;letter-spacing:-.005em}
.mi-v2 .mi-tb-txt{margin:16px 0 0;font-family:var(--body,inherit);font-size:15.5px;line-height:1.6;opacity:.92;max-width:30ch}
.mi-v2 .mi-tb-band .mi-tb-ref{color:inherit;opacity:.8}

/* ---- Dress code générique ---- */
.mi-v2 .mi-drs{margin-top:14px}
.mi-v2 .mi-drs-sws{display:flex;justify-content:center;flex-wrap:wrap;gap:12px;margin-top:16px}
.mi-v2 .mi-drs-sw{width:34px;height:34px;border-radius:999px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}
`;
