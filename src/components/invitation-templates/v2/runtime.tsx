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
import * as React from "react";
import type { Ceremony, Couple } from "@/lib/wedding-store";
import type { TemplateProps } from "../types";
import { V2_GUESTBOOK_CSS } from "./guestbook-form";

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
      : prop.replace(/^-(webkit|moz|ms)-/, (_, p) => `${p[0].toUpperCase()}${p.slice(1)}-`).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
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

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

function parseDay(iso: string | undefined | null): Date | null {
  if (!iso) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}
const pad2 = (n: number) => String(n).padStart(2, "0");
function longDate(d: Date | null) {
  if (!d) return "";
  return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
function shortDate(d: Date | null) {
  return d ? `${pad2(d.getDate())} · ${pad2(d.getMonth() + 1)} · ${d.getFullYear()}` : "";
}
function dayMonth(iso: string | undefined | null) {
  const d = parseDay(iso);
  return d ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : "";
}
const hhmm = (t?: string | null) => (t ? t.slice(0, 5) : "");

export type V2Family = "mariage" | "entreprise";

export interface V2Data {
  [key: string]: any;
}

export function publishedCeremonies(ceremonies: Ceremony[]) {
  const pub = ceremonies.filter((c) => c.status === "publiée");
  return (pub.length ? pub : ceremonies).slice().sort((a, b) => `${a.date} ${a.timeStart}`.localeCompare(`${b.date} ${b.timeStart}`));
}

export function buildData(couple: Couple, ceremonies: Ceremony[], family: V2Family): V2Data {
  const cers = publishedCeremonies(ceremonies);
  const first = cers[0];
  const day = parseDay(first?.date || couple.eventDate);
  const time = hhmm(first?.timeStart) || "12:00";
  const dateISO = day ? new Date(`${day.getFullYear()}-${pad2(day.getMonth() + 1)}-${pad2(day.getDate())}T${time}:00`).toISOString() : new Date(Date.now() + 864e5 * 60).toISOString();

  // Programme : un séparateur par jour quand il y en a plusieurs.
  const days = new Set(cers.map((c) => c.date).filter(Boolean));
  const programme: any[] = [];
  let lastDay = "";
  for (const c of cers) {
    if (days.size > 1 && c.date && c.date !== lastDay) {
      lastDay = c.date;
      const d = parseDay(c.date);
      programme.push({ jour: d ? d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) : c.date });
    }
    programme.push({ heure: hhmm(c.timeStart), titre: c.label || c.name, lieu: c.venue || "" });
    for (const p of c.program ?? []) {
      programme.push({ heure: hhmm(p.time), titre: p.title, lieu: p.location || p.description || "" });
    }
  }

  const venueCer = cers.find((c) => c.venue) ?? first;
  const infos = [couple.practicalParking, couple.practicalAccommodation, ...(couple.practicalCustomFields ?? []).map((f) => (f.label ? `${f.label} : ${f.value}` : f.value))]
    .map((x) => (x ?? "").trim())
    .filter(Boolean);
  const steps = (couple.storySteps ?? []).filter((s) => s.title || s.text || s.year);
  const histoire = steps.map((s) => ({ annee: s.year || "", titre: s.title || "", texte: s.text || "", photo: s.photoUrl || "" }));

  const a = couple.partner1Name || "";
  const b = couple.partner2Name || "";
  const h = heroFields(couple, cers, day, family);
  const base: V2Data = {
    titre: family === "entreprise" ? a : [a, b].filter(Boolean).join(" & "),
    couple: { a, b },
    dateISO,
    dateLong: longDate(day),
    dateCourte: shortDate(day),
    ville: couple.city || "",
    mot: {
      titre: (family === "entreprise" ? "" : "Nous nous disons oui"),
      texte: couple.introMessage || "",
      auteur: couple.contactName || "",
      role: "",
    },
    histoire,
    programme,
    lieu: { nom: venueCer?.venue || couple.city || "", adresse: couple.city || "", infos },
    acces: infos,
    dress: { titre: couple.dressCodeTitle || "Dress code", texte: couple.dressCodeNote || "", couleurs: couple.dressCodeColors ?? [] },
    cadeaux: couple.registryNote || "",
    rsvpAvant: dayMonth(couple.rsvpDeadline),
    merci: { titre: "Merci pour votre réponse", texte: "Elle a bien été enregistrée." },
    galerie: couple.galleryImages ?? [],
    contact: { titre: "Contact", nom: couple.contactName || "", tel: couple.contactPhone || "" },
    contacts: [couple.contactName && { nom: couple.contactName, tel: couple.contactPhone || "", role: "" }].filter(Boolean),
    themeBlock: { titre: couple.themeBlockTitle || "", texte: couple.themeBlockBody || "", reference: couple.themeBlockReference || "" },
    // Entreprise
    event: b || a,
    accroche: b || a,
    cdLabel: "Dans",
    intervenants: (couple.speakers ?? [])
      .filter((s) => s.nom?.trim())
      .map((s) => ({ nom: s.nom.trim(), role: s.role?.trim() || "", quand: s.quand?.trim() || "" })),
    avantages: (couple.perks ?? [])
      .filter((p) => p.v?.trim() || p.t?.trim())
      .map((p) => ({ v: p.v?.trim() || "", t: p.t?.trim() || "" })),
    partenaires: (couple.partners ?? []).filter((p) => p.nom?.trim()).length,
    partenairesNoms: (couple.partners ?? []).filter((p) => p.nom?.trim()).map((p) => p.nom.trim()),
    partenairesLogos: (couple.partners ?? []).filter((p) => p.nom?.trim()).map((p) => p.logoUrl || ""),
    inscription: { avant: dayMonth(couple.rsvpDeadline), note: "" },
    h,
  };
  return base;
}

/** Textes du haut de page, qui remplacent les exemples écrits en dur (scripts/dc-hero-fixes.mjs). */
function heroFields(couple: Couple, cers: Ceremony[], day: Date | null, family: V2Family) {
  const up = (s: string) => s.toLocaleUpperCase("fr-FR");
  const cap = (s: string) => (s ? s[0].toLocaleUpperCase("fr-FR") + s.slice(1) : s);
  const first = cers[0];
  const second = cers[1];
  const time = hhmm(first?.timeStart);
  const city = couple.city || "";
  const venue = first?.venue || "";
  const lastDay = parseDay(cers[cers.length - 1]?.date) ?? day;
  const multi = !!(day && lastDay && lastDay.getTime() !== day.getTime());
  const fmtH = (t: string) => (t ? t.replace(/^(\d{2}):(\d{2})$/, (_, hh, mm) => `${Number(hh)} h${mm === "00" ? "" : ` ${mm}`}`) : "");
  const weekday = day ? day.toLocaleDateString("fr-FR", { weekday: "long" }) : "";
  const dateFr = day ? cap(day.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })) : "";
  const yyyy = day ? String(day.getFullYear()) : "";
  const endTime = hhmm(cers[cers.length - 1]?.timeEnd || first?.timeEnd);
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
    weekdayTimeUpper: up([weekday, [fmtH(time), fmtH(endTime)].filter(Boolean).join(" – ")].filter(Boolean).join(" · ")),
    second: second ? [second.label || second.name, second.venue].filter(Boolean).join(" à ") : "",
    secondTimeLabel: second ? up(`${hhmm(second.timeStart)} ${second.label || second.name}`.trim()) : "",
    labels: cers.map((c) => c.label || c.name).filter(Boolean).join(", "),
    families: "LES FAMILLES VOUS INVITENT",
    flight: day ? `${(p1[0] ?? "M").toUpperCase()}${(p2[0] ?? "I").toUpperCase()}${yyyy} · ${pad2(day.getDate())}.${pad2(day.getMonth() + 1)}` : "",
    dd: day ? pad2(day.getDate()) : "",
    mm: day ? pad2(day.getMonth() + 1) : "",
    yyyy,
    dateCompact: day ? (multi && lastDay ? `${pad2(day.getDate())}–${pad2(lastDay.getDate())}.${pad2(lastDay.getMonth() + 1)}.${yyyy}` : `${pad2(day.getDate())}.${pad2(day.getMonth() + 1)}.${yyyy}`) : "",
    dateRange: day ? (multi && lastDay ? `${day.getDate()} et ${lastDay.getDate()} ${MONTHS[lastDay.getMonth()]}` : `${day.getDate()} ${MONTHS[day.getMonth()]}`) : "",
    duration: multi && day && lastDay ? `${Math.round((lastDay.getTime() - day.getTime()) / 864e5) + 1} jours` : "1 jour",
    org: family === "entreprise" ? p1 : "",
    event: family === "entreprise" ? p2 || p1 : "",
    ini: (p1[0] ?? "M").toUpperCase(),
  };
}

// ---------- Ce que l'application ajoute aux valeurs de la maquette ----------

function mapsUrl(couple: Couple, ceremonies: Ceremony[]) {
  const c = publishedCeremonies(ceremonies).find((x) => x.mapsUrl || x.venue);
  if (c?.mapsUrl) return c.mapsUrl;
  const q = [c?.venue, couple.city].filter(Boolean).join(", ");
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : "";
}

function googleCalendar(d: V2Data, couple: Couple) {
  const start = new Date(d.dateISO);
  const end = new Date(start.getTime() + 4 * 36e5);
  const fmt = (x: Date) => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const p = new URLSearchParams({ action: "TEMPLATE", text: d.titre || "Invitation", dates: `${fmt(start)}/${fmt(end)}`, location: [d.lieu?.nom, couple.city].filter(Boolean).join(", ") });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

export function buildApp(couple: Couple, ceremonies: Ceremony[], d: V2Data, rsvpSlot: React.ReactNode, guestbookSlot: React.ReactNode = null) {
  const gallery = d.galerie as string[];
  const imgs: Record<string, string> = {
    hero: couple.heroImageUrl || "",
    fig1: gallery[0] || "",
    fig2: gallery[1] || "",
    fig3: gallery[2] || "",
  };
  const cap: Record<string, string> = { fig1: "", fig2: "", fig3: "" };
  const has = (s?: string | null) => !!(s && s.trim());
  return {
    slots: { rsvp: rsvpSlot, guestbook: guestbookSlot },
    show: {
      mot: has(d.mot.texte),
      prog: d.programme.length > 0,
      lieu: has(d.lieu.nom),
      dress: couple.dressCodeEnabled !== false && (has(d.dress.texte) || d.dress.couleurs.length > 0),
      gifts: couple.registryEnabled === true && has(d.cadeaux),
      guestbook: !!guestbookSlot,
      contacts: has(couple.contactName) || has(couple.contactPhone),
      infos: couple.practicalInfoEnabled !== false && d.acces.length > 0,
      themeBlock: couple.themeBlockEnabled === true && (has(couple.themeBlockTitle) || has(couple.themeBlockBody)),
      spk: d.intervenants.length > 0,
      parts: d.partenaires > 0,
      gallery: gallery.length > 0,
      countdown: couple.countdownEnabled !== false,
    },
    links: {
      agenda: googleCalendar(d, couple),
      maps: mapsUrl(couple, ceremonies),
      registry: (couple.registryStores ?? []).find((s) => s.url)?.url || "",
      tel: couple.contactPhone ? `tel:${couple.contactPhone.replace(/\s+/g, "")}` : "",
    },
    img: (key: string) => imgs[key] || "",
    imgStyle: (key: string): React.CSSProperties =>
      imgs[key] ? { backgroundImage: `url("${imgs[key]}")`, backgroundSize: "cover", backgroundPosition: "center" } : {},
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
  fonts: string[];
  css: string;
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
      const base = buildData(couple, ceremonies, family);
      return extras ? { ...base, ...extras(base, couple) } : base;
    }, [couple, ceremonies]);
    const app = React.useMemo(() => buildApp(couple, ceremonies, d, rsvpSlot, guestbookSlot), [couple, ceremonies, d, rsvpSlot, guestbookSlot]);
    const accent = couple.accentColor || mod.defaultAccent || undefined;
    const Logic = mod.Logic;
    // Rendu dans le navigateur seulement : le compte à rebours dépend de
    // l'heure, qui diffère entre le serveur et l'appareil de l'invité.
    const [mounted, setMounted] = React.useState(false);
    React.useEffect(() => setMounted(true), []);
    return (
      <div ref={outer} className={`mi-v2 ${mod.scope}`} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <style>{mod.css + V2_BASE_CSS + V2_GUESTBOOK_CSS}</style>
        <div style={{ width: DESIGN_WIDTH, zoom, flex: "none" }}>
          {mounted ? (
            <Logic d={d} app={app} markup={mod.markup} accent={accent} showStory={couple.storyEnabled !== false} />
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
`;
