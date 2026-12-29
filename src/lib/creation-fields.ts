import { z } from "zod";

/**
 * Ce qu'une invitation contient avant l'inscription : le strict nécessaire
 * pour l'afficher. Partagé par le navigateur (brouillon) et le serveur, qui
 * revalide tout avant d'écrire.
 *
 * Aucune adresse e-mail, aucun téléphone, aucun droit : ni offre, ni
 * publication, ni propriétaire.
 */
export const CREATION_FAMILIES = [
  "mariage",
  "anniversaire",
  "bapteme",
  "entreprise",
  "autres",
  "hommage",
] as const;
export type CreationFamily = (typeof CREATION_FAMILIES)[number];

/** Les mots des liens du site et des anciens événements, vers un type proposé. */
const FAMILY_ALIAS: Record<string, CreationFamily> = {
  inauguration: "entreprise",
  gala: "autres",
  soiree: "autres",
};

/** Le type à proposer pour cette valeur, ou `null` si elle ne dit rien. */
export function creationFamily(v: string | null | undefined): CreationFamily | null {
  if (!v) return null;
  if ((CREATION_FAMILIES as readonly string[]).includes(v)) return v as CreationFamily;
  return FAMILY_ALIAS[v] ?? null;
}

export const NAME_MAX = 40;
export const VENUE_MAX = 120;
export const CITY_MAX = 60;

// Retours à la ligne et caractères invisibles : jamais dans un nom ou un lieu.
export const cleanLine = (v: string) =>
  // eslint-disable-next-line no-control-regex
  v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]+/g, " ").trim();
const line = (max: number) =>
  z
    .string()
    .max(max * 2)
    .transform(cleanLine)
    .pipe(z.string().max(max));

export function isDay(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export const creationFieldsSchema = z
  .object({
    family: z.enum(CREATION_FAMILIES),
    first: line(NAME_MAX).pipe(z.string().min(1)),
    second: line(NAME_MAX),
    date: z.string().refine((v) => v === "" || isDay(v)),
    time: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/),
    venue: line(VENUE_MAX),
    city: line(CITY_MAX),
    theme: z.string().regex(/^$|^[a-z0-9-]{2,60}$/),
  })
  .strict()
  .refine((v) => v.family !== "mariage" || v.second !== "");

export type CreationFields = z.infer<typeof creationFieldsSchema>;

/** Identifiant et jeton du brouillon, tirés au hasard par le navigateur. */
export const creationKeySchema = z
  .object({ id: z.string().uuid(), token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) })
  .strict();

export type CreationKey = z.infer<typeof creationKeySchema>;

/** « id.jeton », pour un lien ou un compte. */
export const packKey = (k: CreationKey) => `${k.id}.${k.token}`;
export function unpackKey(v: unknown): CreationKey | null {
  if (typeof v !== "string") return null;
  const i = v.indexOf(".");
  const parsed = creationKeySchema.safeParse({ id: v.slice(0, i), token: v.slice(i + 1) });
  return parsed.success ? parsed.data : null;
}

/** Le mot d'accueil d'une page neuve, à réécrire dans l'éditeur. */
export const FIRST_MESSAGE: Record<CreationFamily, string> = {
  mariage:
    "Nous avons la joie de vous inviter à célébrer notre union, entourés de ceux que nous aimons.",
  anniversaire:
    "Un anniversaire se fête avec les personnes que l'on aime. Votre présence compte beaucoup.",
  bapteme: "Nous avons la joie de vous inviter à partager ce jour de baptême en famille.",
  entreprise:
    "Nous avons le plaisir de vous convier à ce rendez-vous et serons heureux de vous y accueillir.",
  autres:
    "Nous avons le plaisir de vous convier à cette soirée et serons heureux de vous y accueillir.",
  hommage: "La famille vous remercie de votre présence et de vos pensées.",
};

/** Le nom de la première étape du programme. */
export const FIRST_STEP_NAME: Record<CreationFamily, string> = {
  mariage: "Cérémonie",
  anniversaire: "La fête",
  bapteme: "Le baptême",
  entreprise: "L'événement",
  autres: "La soirée",
  hommage: "La cérémonie",
};

/** Un mot d'accueil posé d'office, que personne n'a encore réécrit. */
export const isFirstMessage = (v: string | null | undefined) =>
  !v?.trim() || Object.values(FIRST_MESSAGE).includes(v.trim());

/** Un nom d'étape posé d'office. */
export const isFirstStepName = (v: string | null | undefined) =>
  Object.values(FIRST_STEP_NAME).includes((v ?? "").trim());

const daysBefore = (date: string, n: number) =>
  new Date(Date.parse(`${date}T12:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);

/** Réponses attendues 30 jours avant ; la veille quand l'événement est plus proche. */
export function firstRsvpDeadline(date: string, today: string): string {
  // Un jour passé n'attend plus de réponse.
  if (!isDay(date) || date < today) return "";
  if (daysBefore(date, 30) > today) return daysBefore(date, 30);
  return daysBefore(date, 1) >= today ? daysBefore(date, 1) : date;
}

/**
 * La date limite quand la date de l'événement passe de `from` à `to`. Celle que
 * l'organisateur a choisie lui-même reste, tant qu'elle précède l'événement.
 */
export function nextRsvpDeadline(
  current: string | null | undefined,
  from: string | null | undefined,
  to: string,
  today: string,
): string {
  const auto =
    !current ||
    (!!from && isDay(from) && [from, daysBefore(from, 1), daysBefore(from, 30)].includes(current));
  if (!auto && current && current >= today && (!to || current <= to)) return current;
  return firstRsvpDeadline(to, today);
}

/**
 * La date limite quand la date d'un événement déjà créé change. `saved` est la
 * date enregistrée, `shown` celle que la page affiche (à défaut de date
 * enregistrée, celle de la première étape). Même calcul dans l'éditeur et sur
 * le serveur.
 */
export function followedRsvpDeadline(
  event: { deadline?: string | null; saved?: string | null; shown?: string | null },
  to: string,
  today: string,
): string {
  const { deadline, saved, shown } = event;
  if ((shown ?? "") === to) return deadline ?? "";
  // Retirée par l'organisateur : elle ne revient pas toute seule.
  if (!deadline && saved && saved >= today) return "";
  return nextRsvpDeadline(deadline, shown, to, today);
}
