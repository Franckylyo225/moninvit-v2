/**
 * Données de l'événement → textes d'une page d'ouverture de maquette.
 *
 * Chaque maquette nomme ses textes à sa façon (a, b, A, prenom, host, t1…).
 * Pour chaque clé affichée :
 * 1. une clé connue est remplie depuis l'événement (prénoms, lieu, âge…), en
 *    gardant la casse de l'exemple (« AÏCHA » reste en capitales) ;
 * 2. sinon, une date ou une heure d'exemple est réécrite dans le même format
 *    (« 14 · 02 · 2027 », « SAMEDI », « à 16 h »…) ;
 * 3. sinon, un texte de décor générique (« Joyeux anniversaire », couleurs)
 *    est gardé ;
 * 4. tout le reste est vidé : aucun nom ni lieu d'exemple ne doit apparaître
 *    sur la page d'un invité.
 */
import type { Ceremony, Couple } from "@/lib/wedding-store";
import {
  mainCeremony,
  mainDate,
  mainTimeAndVenue,
  pageLocation,
  pageProgramme,
} from "@/lib/page-model";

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
const MONTHS_DOT = [
  "janv.",
  "févr.",
  "mars",
  "avr.",
  "mai",
  "juin",
  "juil.",
  "août",
  "sept.",
  "oct.",
  "nov.",
  "déc.",
];
const MONTHS_3 = [
  "jan",
  "fév",
  "mar",
  "avr",
  "mai",
  "juin",
  "juil",
  "août",
  "sept",
  "oct",
  "nov",
  "déc",
];
const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

interface When {
  y: number;
  m: number;
  d: number;
  wd: number;
  hh: number;
  mm: number;
  hasTime: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");
const up = (s: string) => s.toLocaleUpperCase("fr-FR");
const low = (s: string) => s.toLocaleLowerCase("fr-FR");
const cap = (s: string) => (s ? up(s[0]) + s.slice(1) : s);
const h = (w: When) => (w.mm ? `${w.hh} h ${pad(w.mm)}` : `${w.hh} h`);
const hm = (w: When) => `${pad(w.hh)}:${pad(w.mm)}`;
const longDay = (w: When) => `${cap(DAYS[w.wd])} ${w.d} ${MONTHS[w.m]} ${w.y}`;

type Kind = "d" | "m" | "y" | "w" | "t" | "x";

/** Formats rencontrés dans les maquettes ; la comparaison ignore la casse. */
const FORMATS: Array<[Kind, (w: When) => string]> = [
  ["d", (w) => pad(w.d)],
  ["d", (w) => String(w.d)],
  ["m", (w) => pad(w.m + 1)],
  ["m", (w) => MONTHS[w.m]],
  ["m", (w) => MONTHS_DOT[w.m]],
  ["m", (w) => MONTHS_3[w.m]],
  ["y", (w) => String(w.y)],
  ["y", (w) => String(w.y).slice(2)],
  ["w", (w) => DAYS[w.wd]],
  ["w", (w) => DAYS[w.wd].slice(0, 3)],
  ["w", (w) => `${DAYS[w.wd].slice(0, 3)}.`],
  ["t", (w) => h(w)],
  ["t", (w) => `à ${h(w)}`],
  ["t", (w) => `${w.hh} h ${pad(w.mm)}`],
  ["t", (w) => (w.mm ? `à ${w.hh} h ${pad(w.mm)}` : `à ${w.hh} heures`)],
  ["t", (w) => `dès ${h(w)}`],
  ["t", (w) => hm(w)],
  ["t", (w) => `${pad(w.hh)}h${pad(w.mm)}`],
  ["x", (w) => longDay(w)],
  ["x", (w) => (w.hasTime ? `${longDay(w)} · ${h(w)}` : longDay(w))],
  ["x", (w) => `${cap(DAYS[w.wd])} ${w.d} ${MONTHS[w.m]}`],
  ["x", (w) => `${w.d} ${MONTHS[w.m]} ${w.y}`],
  [
    "x",
    (w) =>
      w.hasTime
        ? `${w.d} ${MONTHS[w.m]} ${w.y} | ${pad(w.hh)}h${pad(w.mm)}`
        : `${w.d} ${MONTHS[w.m]} ${w.y}`,
  ],
  ["x", (w) => `${w.d} ${MONTHS[w.m]}`],
  ["x", (w) => `${MONTHS[w.m]} ${w.y}`],
  ["x", (w) => `${pad(w.d)} · ${pad(w.m + 1)} · ${w.y}`],
  ["x", (w) => `${pad(w.d)} · ${pad(w.m + 1)}`],
  ["x", (w) => `${pad(w.d)}.${pad(w.m + 1)}.${w.y}`],
  ["x", (w) => `${pad(w.d)}.${pad(w.m + 1)}.${String(w.y).slice(2)}`],
  ["x", (w) => `${pad(w.d)}.${pad(w.m + 1)}`],
  ["x", (w) => `${pad(w.d)}/${pad(w.m + 1)}/${w.y}`],
  ["x", (w) => `${pad(w.d)} / ${pad(w.m + 1)} / ${String(w.y).slice(2)}`],
];

/** Le nom de la clé départage « 10 » (jour ou mois ?) et « 27 » (jour ou année ?). */
function preferred(key: string): Kind | null {
  if (/^(mois|moisFull|month)$/i.test(key)) return "m";
  if (/^(jour|num|day)$/.test(key)) return "d";
  if (/^(an|an2|annee|year)$/.test(key)) return "y";
  if (/^(jn|js|jourSem|weekday)$/.test(key)) return "w";
  if (/^(heure|time)$/.test(key)) return "t";
  return null;
}

/** Garde la casse de l'exemple : tout en capitales, tout en minuscules, ou telle quelle. */
function likeCase(sample: string, value: string): string {
  if (!/\p{L}/u.test(sample)) return value;
  if (sample === up(sample)) return up(value);
  if (sample === low(sample)) return low(value);
  return value;
}

function reformat(value: string, key: string, from: When, to: When | null): string | null {
  const hit = reformatAt(value, key, from, to);
  if (hit !== null) return hit;
  // Certaines maquettes écrivent un jour de semaine faux (« Samedi 20 janvier
  // 2027 » est un mercredi) : c'est le jour écrit qui fait foi.
  const wd = DAYS.findIndex((d) => low(value).includes(d) || low(value) === d.slice(0, 3));
  return wd >= 0 && wd !== from.wd ? reformatAt(value, key, { ...from, wd }, to) : null;
}

function reformatAt(value: string, key: string, from: When, to: When | null): string | null {
  const pref = preferred(key);
  const ordered = pref
    ? [...FORMATS.filter((f) => f[0] === pref), ...FORMATS.filter((f) => f[0] !== pref)]
    : FORMATS;
  const v = low(value.trim());
  for (const [kind, fn] of ordered) {
    if (low(fn(from)) !== v) continue;
    if (!to) return "";
    if (kind === "t" && !to.hasTime) return "";
    return likeCase(value, fn(to));
  }
  return null;
}

function whenOf(iso: string | null | undefined, hasTime?: boolean): When | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso ?? "");
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  return {
    y,
    m: mo,
    d,
    wd: new Date(y, mo, d).getDay(),
    hh: Number(m[4] ?? 12),
    mm: Number(m[5] ?? 0),
    hasTime: hasTime ?? m[4] != null,
  };
}

// ---------- L'événement, réduit à ce que les pages d'ouverture affichent ----------

export interface DcEventData {
  family: string;
  p1: string;
  p2: string;
  /** « 2027-02-14T16:00 » (heure facultative). */
  whenISO: string | null;
  endTime: string | null;
  venue: string;
  city: string;
  slug: string;
  rsvpDeadline: string | null;
  dressNote: string;
  firstLabel: string;
  quote: string;
}

const hhmm = (t?: string | null) => (t && /^\d{2}:\d{2}/.test(t) ? t.slice(0, 5) : "");

export function dcEventData(
  couple: Pick<
    Couple,
    | "partner1Name"
    | "partner2Name"
    | "eventDate"
    | "city"
    | "slug"
    | "rsvpDeadline"
    | "dressCodeNote"
    | "dressCodeEnabled"
  >,
  ceremonies: Ceremony[] | undefined,
  family: string,
  quote?: string | null,
): DcEventData {
  // Même date, heure et lieu que la page (voir `page-model`).
  const day = mainDate(couple, ceremonies);
  const { time: mainTime } = mainTimeAndVenue(couple, ceremonies);
  const { venue } = pageLocation(couple, ceremonies);
  const time = hhmm(mainTime);
  const main = mainCeremony(couple, ceremonies);
  const first = main ?? pageProgramme(ceremonies)[0];
  return {
    family,
    p1: (couple.partner1Name ?? "").trim(),
    p2: (couple.partner2Name ?? "").trim(),
    whenISO: /^\d{4}-\d{2}-\d{2}$/.test(day) ? (time ? `${day}T${time}` : day) : null,
    endTime: hhmm(main?.timeEnd) || null,
    venue,
    city: (couple.city ?? "").trim(),
    slug: couple.slug ?? "",
    rsvpDeadline: couple.rsvpDeadline ?? null,
    dressNote:
      couple.dressCodeEnabled === false
        ? ""
        : (first?.dressCode || couple.dressCodeNote || "").trim(),
    firstLabel: (first?.label || first?.name || "").trim(),
    quote: (quote ?? "").trim(),
  };
}

// ---------- Clé par clé ----------

type Group = "mar" | "ann" | "bap" | "ent" | "gala" | "pro" | "hom";

function groupOf(modelId: string, variant: string): Group {
  if (variant === "ann" || variant === "bap" || variant === "ent" || variant === "gala")
    return variant;
  const n = Number(modelId.slice(1));
  if (n === 11) return "ann";
  if (n === 13 || n >= 42) return "hom";
  if (n === 18 || n === 19) return "pro";
  return "mar";
}

const words = (s: string) => s.split(/\s+/).filter(Boolean);
const initial = (s: string) => (s.trim()[0] ? up(s.trim()[0]) : "");
const initials = (s: string, n = 2) =>
  words(s.replace(/[&-]/g, " "))
    .map((w) => up(w[0]))
    .slice(0, n)
    .join("");
const join = (...parts: string[]) => {
  const seen = new Set<string>();
  return parts
    .map((p) => p.trim())
    .filter((p) => p && !seen.has(low(p)) && seen.add(low(p)))
    .join(" · ");
};

/** Années (ou dates complètes) de naissance et de décès, écrites « 1948 – 2026 ». */
function lifeParts(text: string) {
  const parts = text.split(/\s*[–—-]\s*/).filter(Boolean);
  const year = (p?: string) => /(\d{4})/.exec(p ?? "")?.[1] ?? "";
  return { full1: parts[0] ?? "", full2: parts[1] ?? "", y1: year(parts[0]), y2: year(parts[1]) };
}

const FAMILY_WORDS: Record<string, { eb: string; scr: string; pre: string }> = {
  entreprise: { eb: "Invitation", scr: "Événement", pre: "Vous êtes invité·e à un" },
  inauguration: { eb: "Inauguration", scr: "Inauguration", pre: "Vous êtes invité·e à une" },
  autres: { eb: "Invitation", scr: "Événement", pre: "Vous êtes invité·e à un" },
};

/** Phrases d'exemple gardées, retouchées pour la charte (vouvoiement, pas de point d'exclamation). */
const COPY_FIXES: Record<string, string> = {
  "Fais un vœu, on arrive !": "Faites un vœu, nous arrivons",
  "Partie trop tôt, jamais oubliée": "Pour toujours dans nos cœurs",
};

/** Textes de décor génériques : gardés tels quels. */
const STATIC_KEYS: Partial<Record<Group, string[]>> = {
  ann: ["titre", "t1", "t2", "kind", "cta", "accroche"],
  bap: ["titre", "t1", "t2", "kind", "cta", "accroche", "ligne"],
  hom: ["phrase"],
};

function semantic(group: Group, key: string, ev: DcEventData, w: When | null): string | undefined {
  const { p1, p2 } = ev;
  const fw = FAMILY_WORDS[ev.family] ?? FAMILY_WORDS.entreprise;
  const pro = group === "ent" || group === "gala" || group === "pro";
  const nom = p2 || p1;
  const host = p2 ? p1 : "";
  const age = /\d+/.exec(p2)?.[0] ?? "";
  const life = lifeParts(p2);
  const deadline = whenOf(ev.rsvpDeadline);

  // Communes à toutes les familles.
  switch (key) {
    case "lieu":
      return pro ? ev.venue || ev.city : join(ev.venue, ev.city);
    case "ville":
      return ev.city;
    case "l1":
    case "lieu1":
      return ev.venue || ev.city;
    case "l2":
    case "lieu2":
      return ev.venue ? ev.city : "";
    case "adr":
      return ev.city;
    case "adr2":
      return "";
    case "site":
      return ev.slug ? `moninvit.com/${ev.slug}` : "moninvit.com";
    case "rsvp":
      return deadline ? `Réponse avant le ${deadline.d} ${MONTHS[deadline.m]}` : "";
    case "num":
      return w ? `N° ${pad(w.d)}${pad(w.m + 1)}` : "";
  }

  if (group === "mar") {
    const split = (s: string) => ({ first: words(s)[0] ?? "", rest: words(s).slice(1).join(" ") });
    switch (key) {
      case "a":
      case "b": {
        const p = key === "a" ? p1 : p2;
        return p;
      }
      case "A":
        return p1;
      case "B":
        return p2;
      case "m1":
      case "mono1":
        return initial(p1);
      case "m2":
      case "mono2":
        return initial(p2);
      case "s1":
      case "sa":
        return split(p1).rest;
      case "s2":
      case "sb":
        return split(p2).rest;
      case "p1":
      case "p2":
      case "depuis":
        return "";
    }
    return undefined;
  }

  if (group === "ann" || group === "bap") {
    switch (key) {
      case "prenom":
        return p1;
      case "ini":
        return initial(p1);
      case "age":
        return age;
      case "sous":
        if (group === "bap") return "recevra le baptême";
        return age ? `fête ses ${age} ans` : "fête son anniversaire";
      case "ligne":
        if (group === "bap") return undefined;
        return age ? `${age} ans de joie` : "une journée de joie";
    }
    return undefined;
  }

  if (group === "hom") {
    switch (key) {
      case "nom":
        return p1;
      case "prenom":
        return words(p1)[0] ?? "";
      case "famille":
        return words(p1).slice(1).join(" ");
      case "dates":
        return p2;
      case "an1":
        return life.y1;
      case "an2":
        return life.y2;
      case "dn":
        return life.full1;
      case "dd":
        return life.full2;
      case "ceremonie":
        return ev.firstLabel;
      case "phrase":
        return ev.quote || undefined;
    }
    return undefined;
  }

  // Entreprise, gala, inauguration, soirées.
  const nameWords = words(nom);
  switch (key) {
    case "nom":
      return nom;
    case "host":
      return host;
    case "ini":
      return initials(host || nom);
    case "eb":
      return fw.eb;
    case "scr":
      return fw.scr;
    case "pre":
      return fw.pre;
    case "t1":
      if (group === "pro") return nameWords.slice(0, Math.ceil(nameWords.length / 2)).join(" ");
      return nameWords[0] ?? "";
    case "t2":
      if (group === "pro") return nameWords.slice(Math.ceil(nameWords.length / 2)).join(" ");
      return nameWords.length >= 3 ? nameWords.slice(1, -1).join(" ") : "";
    case "t3":
      return nameWords.length >= 2 ? nameWords[nameWords.length - 1] : "";
    case "big1":
      return nameWords[0] ?? "";
    case "big2":
      return nameWords.slice(1).join(" ");
    case "s1":
    case "s2":
      return "";
    case "sous":
      return host;
    case "dress":
      if (!ev.dressNote) return "";
      return group === "pro" ? `Dress code : ${ev.dressNote}` : ev.dressNote;
    case "accueil":
      return w?.hasTime ? `Accueil des invités : ${hm(w)}` : "";
    case "heure":
      if (group !== "pro") return undefined;
      if (!w?.hasTime) return "";
      return ev.endTime ? `${hm(w)} – ${ev.endTime}` : hm(w);
    case "titre":
      return nom;
  }
  return undefined;
}

/** Les textes de la couverture, prêts à afficher. */
export function dcValues(
  modelId: string,
  variant: string,
  sample: Record<string, string>,
  sampleISO: string,
  ev: DcEventData,
): Record<string, string> {
  const group = groupOf(modelId, variant);
  const from = whenOf(sampleISO, /T/.test(sampleISO));
  const to = whenOf(ev.whenISO);
  const out: Record<string, string> = {};
  for (const [key, ex] of Object.entries(sample)) {
    const sem = semantic(group, key, ev, to);
    if (sem !== undefined) {
      out[key] = likeCase(ex, sem);
      continue;
    }
    const date = from && ex ? reformat(ex, key, from, to) : null;
    if (date !== null) {
      out[key] = date;
      continue;
    }
    const isDecor = /^(#[0-9a-f]{3,8}|rgba?\(.*\)|\d+% \d+%)$/i.test(ex.trim());
    if (isDecor || STATIC_KEYS[group]?.includes(key)) {
      out[key] = (COPY_FIXES[ex] ?? ex).replace(/\s*!\s*$/, "");
      continue;
    }
    out[key] = "";
  }
  return out;
}
