/**
 * Ce que montre l'aperçu d'un lien d'invitation : quelle carte, quels textes.
 *
 * Module partagé : la page publique y calcule l'adresse de l'image, le serveur
 * y prend les textes à dessiner. Le dessin lui-même est dans render.server.ts.
 */
import { eventName, hostName, isOrganised, pageFamily } from "@/lib/event-family";
import { OG_ORIGIN } from "@/lib/og-image";

/** À augmenter quand le dessin change : les liens partagés ensuite prennent la nouvelle carte. */
const DESIGN = 2;

export type CardKind = "carte" | "enveloppe" | "merci";

type Text = string | null | undefined;

/** Les colonnes de l'événement utiles à la carte. */
export type CardEvent = {
  partner1_name?: Text;
  partner2_name?: Text;
  event_date?: Text;
  city?: Text;
  event_type?: Text;
  theme?: Text;
  accent_color?: Text;
  hero_image_url?: Text;
  gallery_enabled?: boolean | null;
  gallery_images?: string[] | null;
  has_guestbook?: boolean | null;
  guestbook_public?: boolean | null;
};
export type CardStep = { date?: Text };

export type CardContent = {
  kind: CardKind;
  family: string;
  theme: string;
  accent: string | null;
  kicker: string;
  /** Les noms, une ligne par entrée ; chaque ligne peut encore être coupée. */
  names: string[];
  /** Petite étiquette sous le nom (« 40 ans »). */
  tag: string;
  lines: string[];
  initials: string;
  photos: string[];
};

const day = (v: Text) => /^\d{4}-\d{2}-\d{2}/.exec(v ?? "")?.[0] ?? "";
const clean = (v: Text) => (v ?? "").replace(/\s+/g, " ").trim();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Aujourd'hui à Abidjan (UTC). */
export const cardToday = () => new Date().toISOString().slice(0, 10);

const formatDay = (iso: string, weekday = false) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", {
    weekday: weekday ? "long" : undefined,
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

/** Le jour annoncé : celui de l'événement, à défaut la première étape datée. */
function eventDay(e: CardEvent, steps: readonly CardStep[]): string {
  return (
    day(e.event_date) ||
    steps
      .map((s) => day(s.date))
      .filter(Boolean)
      .sort()[0] ||
    ""
  );
}

/** Vrai une fois la dernière étape passée. */
export function cardIsOver(e: CardEvent, steps: readonly CardStep[], today: string): boolean {
  const days = [day(e.event_date), ...steps.map((s) => day(s.date))].filter(Boolean).sort();
  const last = days[days.length - 1];
  return !!last && last < today;
}

function initialsOf(family: string, p1: string, p2: string): string {
  const first = (s: string) =>
    Array.from(s.replace(/^[^\p{L}\p{N}]+/u, ""))[0]?.toUpperCase() ?? "";
  if (family === "mariage") return [first(p1), first(p2)].filter(Boolean).join("·");
  return first(eventName(family, p1, p2));
}

function kickerFor(family: string, host: string, name: string): string {
  switch (family) {
    case "mariage":
      return "Nous nous marions";
    case "anniversaire":
      return "Joyeux anniversaire";
    case "bapteme":
      return "Le baptême de";
    case "hommage":
      return "En hommage à";
    default:
      return host && host !== name ? host : "Vous êtes invité·e";
  }
}

export function cardContent(
  e: CardEvent,
  steps: readonly CardStep[],
  opts: { today: string; guest?: string | null; kind?: CardKind },
): CardContent {
  const p1 = clean(e.partner1_name);
  const p2 = clean(e.partner2_name);
  const family = pageFamily({
    family: e.event_type,
    theme: e.theme,
    partner1Name: p1,
    partner2Name: p2,
  });
  const name = eventName(family, p1, p2);
  const guest = clean(opts.guest);
  const kind: CardKind =
    opts.kind ?? (cardIsOver(e, steps, opts.today) ? "merci" : guest ? "enveloppe" : "carte");

  const names = family === "mariage" && p1 && p2 ? [p1, `& ${p2}`] : [name || "Vous êtes invité·e"];
  const on = eventDay(e, steps);
  const city = clean(e.city);
  const photo = clean(e.hero_image_url);
  const gallery = e.gallery_enabled === false ? [] : (e.gallery_images ?? []).filter(Boolean);

  const base: CardContent = {
    kind,
    family,
    theme: e.theme ?? "",
    accent: clean(e.accent_color) || null,
    kicker: name
      ? kickerFor(family, isOrganised(family) ? hostName(family, p1, p2) : "", name)
      : "",
    names,
    tag: family === "anniversaire" && p2 ? (/^\d{1,3}$/.test(p2) ? `${p2} ans` : p2) : "",
    lines: [on ? formatDay(on) : "", city].filter(Boolean),
    initials: initialsOf(family, p1, p2),
    photos: photo ? [photo] : [],
  };

  if (kind === "enveloppe") return { ...base, kicker: "Pour", names: [guest], tag: "", photos: [] };

  if (kind === "merci") {
    const book = !!e.has_guestbook && e.guestbook_public !== false;
    const lines =
      gallery.length && book
        ? ["Les photos et le livre d’or", "sont ouverts"]
        : gallery.length
          ? ["Les photos sont en ligne"]
          : book
            ? ["Le livre d’or est ouvert"]
            : family === "hommage"
              ? ["La famille vous remercie", "de votre présence"]
              : ["Quelle joie de vous avoir", "eus parmi nous"];
    const second = gallery.find((g) => path(g) !== path(photo));
    return {
      ...base,
      kicker: family === "hommage" ? "En mémoire de" : "Merci",
      tag: "",
      lines,
      photos: [second, photo].filter((p): p is string => !!p).slice(-2),
    };
  }

  return base;
}

/** Une adresse signée change de jeton sans changer d'image. */
function path(url: string): string {
  return url.split("?")[0];
}

/** Empreinte courte du contenu : l'adresse de l'image change avec la carte, et seulement alors. */
export function cardVersion(c: CardContent): string {
  const text = JSON.stringify([DESIGN, { ...c, photos: c.photos.map(path) }]);
  let a = 0x811c9dc5;
  let b = 0x9e3779b9;
  for (let i = 0; i < text.length; i++) {
    const n = text.charCodeAt(i);
    a = Math.imul(a ^ n, 0x01000193);
    b = Math.imul(b ^ n, 0x85ebca6b) ^ (b >>> 13);
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

const TOKEN = /^[\w-]{8,128}$/;

export const cardToken = (v: unknown): string | null =>
  typeof v === "string" && TOKEN.test(v.trim()) ? v.trim() : null;

/** Chemin de l'image, avec le jeton de l'invité pour un lien personnel. */
export function cardPath(slug: string, version: string, token?: string | null): string {
  const q = new URLSearchParams({ v: version });
  if (token) q.set("g", token);
  return `/api/public/apercu/${encodeURIComponent(slug)}?${q}`;
}

/** Titre, phrase et image d'un lien d'invitation partagé. */
export function linkPreview(
  slug: string,
  e: CardEvent,
  steps: readonly CardStep[],
  defaults: { title: string; description: string; token?: string | null },
) {
  const content = cardContent(e, steps, { today: cardToday() });
  const on = eventDay(e, steps);
  const name = eventName(content.family, e.partner1_name, e.partner2_name);
  const over = content.kind === "merci";
  const where = [on ? cap(formatDay(on, true)) : "", clean(e.city)].filter(Boolean).join(", ");
  return {
    title: over && name ? `Merci · ${name}` : defaults.title,
    description: over
      ? `${content.lines.join(" ")}.`
      : [where && `${where}.`, defaults.description].filter(Boolean).join(" "),
    image: OG_ORIGIN + cardPath(slug, cardVersion(content), over ? null : defaults.token),
    alt: [content.kicker, ...content.names, ...content.lines].join(" "),
  };
}
