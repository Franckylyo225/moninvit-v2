import { useSyncExternalStore } from "react";
import {
  creationFieldsSchema,
  creationKeySchema,
  CREATION_FAMILIES,
  packKey,
  type CreationFamily,
  type CreationFields,
  type CreationKey,
} from "@/lib/creation-fields";

/**
 * L'invitation d'un visiteur qui n'a pas encore de compte, gardée dans son
 * navigateur. Elle survit au rechargement, à la fermeture, à l'aller-retour chez
 * Google et à un changement de compte. Elle s'efface après 30 jours, et dès
 * qu'elle est enregistrée dans un compte.
 */
export interface CreationDraft extends Omit<CreationFields, "family"> {
  v: 1;
  /** Dernière modification. */
  at: number;
  id: string;
  token: string;
  family: CreationFamily | null;
  /** Choisis sur le site avant d'entrer : l'écran correspondant est passé. */
  preset: { family?: boolean; theme?: boolean };
  /** Le thème montré en direct avant d'être choisi. */
  look?: string;
  /** Le type cliqué avant d'être validé : l'aperçu en prend la photo et les mots. */
  lookFamily?: CreationFamily;
  /** La révélation a déjà été jouée. */
  revealed?: boolean;
  /** D'où venait le visiteur (« facebook », « google.com »), pour la mesure. */
  source?: string;
}

const KEY = "mi-creation";
const MAX_AGE_MS = 30 * 24 * 3600 * 1000;
/** Au-delà, une connexion ne rattache plus l'invitation sans le demander. */
const SAVING_MS = 24 * 3600 * 1000;

const listeners = new Set<() => void>();
// Navigation privée ou mémoire pleine : le parcours marche, sans survivre à la page.
let memory: string | null = null;
let blocked = false;

function readRaw(): string | null {
  if (typeof window === "undefined") return null;
  if (blocked) return memory;
  try {
    return localStorage.getItem(KEY);
  } catch {
    blocked = true;
    return memory;
  }
}

function writeRaw(raw: string | null) {
  memory = raw;
  if (!blocked) {
    try {
      if (raw === null) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, raw);
    } catch {
      blocked = true;
    }
  }
  listeners.forEach((l) => l());
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

function parse(raw: string | null): CreationDraft | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as CreationDraft;
    if (d?.v !== 1 || !(Date.now() - d.at < MAX_AGE_MS)) return null;
    if (!creationKeySchema.safeParse({ id: d.id, token: d.token }).success) return null;
    return {
      ...d,
      family: CREATION_FAMILIES.includes(d.family as CreationFamily) ? d.family : null,
      lookFamily: CREATION_FAMILIES.includes(d.lookFamily as CreationFamily)
        ? d.lookFamily
        : undefined,
      first: str(d.first, 80),
      second: str(d.second, 80),
      date: str(d.date, 10),
      time: str(d.time, 5),
      venue: str(d.venue, 240),
      city: str(d.city, 120),
      theme: str(d.theme, 60),
      source: str(d.source, 40) || undefined,
      preset: d.preset && typeof d.preset === "object" ? d.preset : {},
    };
  } catch {
    return null;
  }
}

let cachedRaw: string | null = null;
let cached: CreationDraft | null = null;
export function readCreation(): CreationDraft | null {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parse(raw);
  }
  return cached;
}

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function randomId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Une nouvelle invitation, à la place de celle en cours. */
export function startCreation(init: Partial<CreationDraft> = {}, key?: CreationKey): CreationDraft {
  const draft: CreationDraft = {
    first: "",
    second: "",
    date: "",
    time: "",
    venue: "",
    city: "Abidjan",
    theme: "",
    family: null,
    preset: {},
    ...init,
    v: 1,
    at: Date.now(),
    id: key?.id ?? randomId(),
    token: key?.token ?? randomToken(),
  };
  writeRaw(JSON.stringify(draft));
  return draft;
}

export function updateCreation(patch: Partial<CreationDraft>) {
  const cur = readCreation();
  if (!cur) return;
  writeRaw(JSON.stringify({ ...cur, ...patch, at: Date.now() }));
}

export function clearCreation() {
  writeRaw(null);
}

/**
 * L'invitation `saved` est enregistrée dans le compte : elle quitte l'appareil.
 * Une autre commencée entre-temps reste. Si celle-ci diffère de ce qui a été
 * enregistré (`stored`), même incomplète, elle devient une nouvelle invitation
 * plutôt que de disparaître.
 */
export function settleCreation(saved: Pick<CreationDraft, "id">, stored: CreationFields | null) {
  const cur = readCreation();
  if (cur?.id !== saved.id) return;
  const now = creationFields(cur);
  if (now && stored && JSON.stringify(now) === JSON.stringify(stored)) return clearCreation();
  startCreation(cur);
}

/*
 * L'attente du compte appartient à l'onglet qui a demandé l'enregistrement (elle
 * y survit à l'aller-retour chez Google). Une autre personne qui se connecte
 * plus tard sur le même appareil ne reçoit donc pas cette invitation : elle lui
 * est seulement proposée. Une fois la connexion faite, l'attente retient aussi
 * qui s'est connecté : si le compte change ensuite, rien n'est rattaché.
 */
const TAB_KEY = "mi-creation-attente";
let tabMemory: string | null = null;

function writeTab(value: string | null) {
  tabMemory = value;
  try {
    if (value === null) sessionStorage.removeItem(TAB_KEY);
    else sessionStorage.setItem(TAB_KEY, value);
  } catch {
    /* gardé pour cette page */
  }
}

/** Demande l'enregistrement : la connexion qui suit, dans cet onglet, le fera. */
export function awaitAccount() {
  const d = readCreation();
  if (d) writeTab(`${d.id} ${Date.now()}`);
}

export const cancelAwait = () => writeTab(null);

/** Une connexion vient d'aboutir dans cet onglet : l'attente est pour cette personne. */
export function bindAwait(userId: string) {
  if (awaitsAccount(readCreation())) writeTab([...readTab().slice(0, 2), userId].join(" "));
}

/** La personne pour qui cet onglet doit enregistrer l'invitation, une fois connue. */
export const awaitedUser = (d: CreationDraft | null | undefined): string | null =>
  awaitsAccount(d) ? (readTab()[2] ?? null) : null;

function readTab(): string[] {
  let raw = tabMemory;
  try {
    raw = sessionStorage.getItem(TAB_KEY) ?? raw;
  } catch {
    /* mémoire de la page */
  }
  return (raw ?? "").split(" ");
}

/** L'invitation attend-elle la connexion faite dans cet onglet ? */
export function awaitsAccount(d: CreationDraft | null | undefined): d is CreationDraft {
  if (!d) return false;
  const [id, at] = readTab();
  return id === d.id && Date.now() - Number(at) < SAVING_MS;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Les autres documents du site : un second onglet, ou le téléphone en direct.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Le brouillon en cours ; `undefined` tant que le navigateur n'a pas la main. */
export function useCreation(): CreationDraft | null | undefined {
  return useSyncExternalStore<CreationDraft | null | undefined>(
    subscribe,
    readCreation,
    () => undefined,
  );
}

/** Les champs prêts à enregistrer, ou `null` s'il en manque. */
export function creationFields(d: CreationDraft | null): CreationFields | null {
  if (!d) return null;
  const { family, first, second, date, time, venue, city, theme } = d;
  const parsed = creationFieldsSchema.safeParse({
    family,
    first,
    second,
    date,
    time,
    venue,
    city,
    theme,
  });
  return parsed.success ? parsed.data : null;
}

export const creationKey = (d: CreationDraft): CreationKey => ({ id: d.id, token: d.token });

/** Une invitation assez avancée pour qu'on propose de la reprendre. */
export const hasStarted = (d: CreationDraft | null | undefined): d is CreationDraft =>
  !!d && !!d.family && !!d.first.trim();

/** Après une connexion : l'écran qui enregistre l'invitation, si elle attend. */
export function pendingCreationPath(): "/creer/enregistrement" | null {
  const d = readCreation();
  if (!awaitsAccount(d)) return null;
  return creationFields(d) ? "/creer/enregistrement" : null;
}

/**
 * Copie temporaire sur le serveur. Rend la clé à emporter (dans le compte ou
 * dans un lien), ou `null` si la copie n'a pas pu se faire : le brouillon du
 * navigateur suffit alors dans la plupart des cas.
 */
export async function parkCreation(): Promise<string | null> {
  const d = readCreation();
  const fields = creationFields(d);
  if (!d || !fields) return null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { parkCreationDraft } = await import("@/lib/creation.functions");
      const { ok } = await parkCreationDraft({ data: { key: creationKey(d), fields } });
      return ok ? packKey(creationKey(d)) : null;
    } catch (e) {
      console.error("[creation] copie", e);
    }
  }
  return null;
}
