/**
 * Données d'exemple d'une maquette → données de l'événement.
 *
 * Chaque maquette écrit ses dates à sa façon : « MARS », « 06 », « janv. »,
 * « Sam. 20 mars », « 19 h 30 »… Plutôt que de coder chaque thème, on retrouve
 * le format de chaque valeur d'exemple en la comparant à la date d'exemple
 * (dateISO), puis on écrit la vraie date dans ce même format.
 *
 * Tout autre texte d'exemple (noms, lieux, phrases) est vidé : il ne doit
 * jamais apparaître sur la page d'un invité. Les vraies valeurs viennent
 * ensuite de buildData() et des retouches par thème (extras.ts).
 */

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

export interface When {
  y: number;
  m: number; // 0-11
  d: number;
  wd: number; // 0 = dimanche
  hh: number;
  mm: number;
}

const pad = (n: number) => String(n).padStart(2, "0");
const up = (s: string) => s.toLocaleUpperCase("fr-FR");
const cap = (s: string) => (s ? up(s[0]) + s.slice(1) : s);
const h = (w: When) => (w.mm ? `${w.hh} h ${pad(w.mm)}` : `${w.hh} h`);

type Fmt = [kind: "d" | "m" | "y" | "w" | "t" | "x", fn: (w: When) => string];

const FORMATS: Fmt[] = [
  ["d", (w) => pad(w.d)],
  ["d", (w) => String(w.d)],
  ["m", (w) => pad(w.m + 1)],
  ["m", (w) => MONTHS[w.m]],
  ["m", (w) => cap(MONTHS[w.m])],
  ["m", (w) => up(MONTHS[w.m])],
  ["m", (w) => MONTHS_DOT[w.m]],
  ["m", (w) => cap(MONTHS_DOT[w.m])],
  ["m", (w) => up(MONTHS_DOT[w.m])],
  ["m", (w) => up(MONTHS_3[w.m])],
  ["m", (w) => cap(MONTHS_3[w.m])],
  ["y", (w) => String(w.y)],
  ["y", (w) => String(w.y).slice(2)],
  ["w", (w) => cap(DAYS[w.wd])],
  ["w", (w) => up(DAYS[w.wd])],
  ["w", (w) => DAYS[w.wd]],
  ["w", (w) => `${cap(DAYS[w.wd].slice(0, 3))}.`],
  ["w", (w) => up(DAYS[w.wd].slice(0, 3))],
  ["t", (w) => h(w)],
  ["t", (w) => up(h(w))],
  ["t", (w) => `à ${h(w)}`],
  ["t", (w) => `Dès ${h(w)}`],
  ["t", (w) => `${pad(w.hh)}:${pad(w.mm)}`],
  ["t", (w) => `${pad(w.hh)}h${pad(w.mm)}`],
  ["x", (w) => `${cap(DAYS[w.wd].slice(0, 3))}. ${w.d} ${MONTHS[w.m]}`],
  ["x", (w) => `${up(DAYS[w.wd].slice(0, 3))} ${w.d} ${up(MONTHS_3[w.m])}`],
  ["x", (w) => `${cap(MONTHS[w.m])} ${w.y}`],
  ["x", (w) => `${up(MONTHS[w.m])} ${w.y}`],
  ["x", (w) => `${cap(MONTHS_DOT[w.m])} ${w.y}`],
  ["x", (w) => `${w.d} ${MONTHS[w.m]} ${w.y}`],
  ["x", (w) => `${w.d} ${MONTHS[w.m]}`],
  ["x", (w) => `${w.d} ${up(MONTHS[w.m])}`],
  ["x", (w) => `${pad(w.d)} · ${pad(w.m + 1)}`],
  ["x", (w) => `${pad(w.d)}.${pad(w.m + 1)}`],
  ["x", (w) => `${pad(w.d)}.${pad(w.m + 1)}.${w.y}`],
  ["x", (w) => `${pad(w.d)} · ${pad(w.m + 1)} · ${w.y}`],
];

/** Le nom de la clé départage « 10 » (jour ou mois ?) et « 27 » (jour ou année ?). */
function preferred(key: string): Fmt[0] | null {
  if (/^(mois|moisNum|month|m)$/i.test(key)) return "m";
  if (/^(jour|num|j|d|day)$/i.test(key)) return "d";
  if (/^(an|annee|year|a|y)$/i.test(key)) return "y";
  if (/^(jourNom|jn|weekday)$/i.test(key)) return "w";
  if (/^(heure|heureTxt|time)$/i.test(key)) return "t";
  return null;
}

export function whenOf(iso: string | null | undefined): When | null {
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
  };
}

function reformat(value: string, key: string, from: When, to: When): string | null {
  const pref = preferred(key);
  const ordered = pref
    ? [...FORMATS.filter((f) => f[0] === pref), ...FORMATS.filter((f) => f[0] !== pref)]
    : FORMATS;
  for (const [kind, fn] of ordered) {
    if (fn(from) !== value) continue;
    // Pas d'heure saisie : la place reste vide, plutôt qu'un midi inventé.
    return kind === "t" && Number.isNaN(to.hh) ? "" : fn(to);
  }
  return null;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function walk(v: any, key: string, from: When | null, to: When | null): any {
  if (typeof v === "string") {
    if (!v || !from || !to) return "";
    return reformat(v.trim(), key, from, to) ?? "";
  }
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") {
    const out: Record<string, any> = {};
    for (const [k, x] of Object.entries(v)) out[k] = walk(x, k, from, to);
    return out;
  }
  return v;
}

/** Les clés de la maquette, vidées, avec ses dates réécrites pour l'événement. */
export function adaptSample(
  sample: Record<string, any> | undefined,
  realISO: string,
  /** Faux : l'heure de `realISO` n'est qu'un repère, aucune n'est affichée. */
  hasTime = true,
): Record<string, any> {
  if (!sample) return {};
  const from = whenOf(sample.dateISO);
  const to = whenOf(realISO);
  return walk(sample, "", from, to && !hasTime ? { ...to, hh: NaN } : to);
}

/** Fusion sur deux niveaux : un objet de la maquette (hero, cer…) garde ses clés non fournies. */
export function mergeData(...layers: Array<Record<string, any> | undefined>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const layer of layers) {
    if (!layer) continue;
    for (const [k, v] of Object.entries(layer)) {
      const cur = out[k];
      if (
        v &&
        typeof v === "object" &&
        !Array.isArray(v) &&
        cur &&
        typeof cur === "object" &&
        !Array.isArray(cur)
      ) {
        out[k] = { ...cur, ...v };
      } else out[k] = v;
    }
  }
  return out;
}
