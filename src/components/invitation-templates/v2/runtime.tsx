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

export type V2Family = "mariage" | "entreprise" | "anniversaire" | "bapteme" | "hommage";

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
  // Même instant, en heure locale de l'événement : sert à réécrire les dates des maquettes.
  const localISO = day ? `${day.getFullYear()}-${pad2(day.getMonth() + 1)}-${pad2(day.getDate())}T${time}` : "";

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
    titre: family === "mariage" ? [a, b].filter(Boolean).join(" & ") : a,
    couple: { a, b },
    dateISO,
    dateLong: longDate(day),
    dateCourte: shortDate(day),
    ville: couple.city || "",
    mot: {
      titre: family === "mariage" ? "Nous nous disons oui" : "",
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
    localISO,
    ...familyFields(couple, cers, day, family, { a, b, infos, dress: { titre: couple.dressCodeTitle || "Dress code", texte: couple.dressCodeNote || "", couleurs: couple.dressCodeColors ?? [] } }),
  };
  return base;
}

const MONTHS_UP_DOT = ["JANV.", "FÉV.", "MARS", "AVR.", "MAI", "JUIN", "JUIL.", "AOÛT", "SEPT.", "OCT.", "NOV.", "DÉC."];
const MONTHS_CAP_DOT = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];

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
  const first = cers[0];
  const time = hhmm(first?.timeStart);
  const fmtH = (t: string) => (t ? t.replace(/^(\d{2}):(\d{2})$/, (_, hh, mm) => `${Number(hh)} h${mm === "00" ? "" : ` ${mm}`}`) : "");
  const cap = (s: string) => (s ? s[0].toLocaleUpperCase("fr-FR") + s.slice(1) : s);
  const words = a.split(/\s+/).filter(Boolean);
  const life = family === "hommage" ? lifeDates(b) : { nais: { j: "", m: "", a: "" }, dec: { j: "", m: "", a: "" } };
  return {
    prenom: family === "hommage" ? words[0] ?? "" : a,
    nom: family === "hommage" ? words.slice(1).join(" ") : "",
    nomComplet: a,
    age: family === "anniversaire" ? (/\d+/.exec(b)?.[0] ?? "") : "",
    ageBebe: family === "bapteme" ? b : "",
    dates: family === "hommage" ? b : "",
    nais: life.nais,
    dec: life.dec,
    famille: family === "hommage" ? couple.contactName || "" : "",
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
    lieuCourt: first?.venue || couple.city || "",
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
    g1: gallery[0] || "",
    g2: gallery[1] || "",
    g3: gallery[2] || "",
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
      annonce: has(d.annonce),
      hommage: has(d.hommage?.texte),
      pm: has(d.parrain?.nom) || has(d.marraine?.nom),
      perks: (d.avantages ?? []).length > 0,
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
      const keys = names.map((n) => n.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr-FR")).filter((n) => n.length >= 3);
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
        if (!o || !keys.some((k) => o.includes(k) || (o.length >= 4 && /\p{L}/u.test(o) && k.includes(o)))) continue;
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
        const ratio = overRight && overLeft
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
      const base = buildData(couple, ceremonies, family);
      // Clés propres à la maquette (dates dans son format), puis les vraies données.
      const merged = mod.sample ? (mergeData(adaptSample(mod.sample, base.localISO), base) as V2Data) : base;
      return extras ? (mergeData(merged, extras(merged, couple)) as V2Data) : merged;
    }, [couple, ceremonies]);
    const app = React.useMemo(() => buildApp(couple, ceremonies, d, rsvpSlot, guestbookSlot), [couple, ceremonies, d, rsvpSlot, guestbookSlot]);
    const accent = couple.accentColor || mod.defaultAccent || undefined;
    const Logic = mod.Logic;
    // Rendu dans le navigateur seulement : le compte à rebours dépend de
    // l'heure, qui diffère entre le serveur et l'appareil de l'invité.
    const [mounted, setMounted] = React.useState(false);
    React.useEffect(() => setMounted(true), []);
    const inner = React.useRef<HTMLDivElement>(null);
    useFitText(inner, [couple.partner1Name || "", couple.partner2Name || ""], [mounted, d, zoom]);
    return (
      <div ref={outer} className={`mi-v2 ${mod.scope}`} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <style>{mod.css + V2_BASE_CSS + V2_GUESTBOOK_CSS}</style>
        <div ref={inner} style={{ width: DESIGN_WIDTH, zoom, flex: "none" }}>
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
.mi-v2 .k-rsvp .mi-slot:has(.mi-rsvp-v2),.mi-v2 .mi-rsvp-v2{display:contents}
.mi-v2 .k-rsvp:has(.mi-rsvp-done)>.k-eb,.mi-v2 .k-rsvp:has(.mi-rsvp-done)>.k-h2,.mi-v2 .k-rsvp:has(.mi-rsvp-done)>.k-p{display:none}
.mi-v2 .mi-rsvp-v2 .k-ok+.k-h2{margin-top:18px}
.mi-v2 .mi-rsvp-v2 .k-lnk{min-height:44px}
.mi-v2 .k-sec:has(>.k-rsvp .mi-slot:empty){display:none}
`;
