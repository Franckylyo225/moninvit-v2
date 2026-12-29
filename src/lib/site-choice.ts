import { creationFamily, type CreationFamily } from "@/lib/creation-fields";

/**
 * Le type ou le modèle cliqué sur le site avant l'inscription. Il attend sur
 * l'appareil, le temps de créer le compte, puis se retrouve présélectionné dans
 * les questions. Il n'est jamais enregistré à la place de l'organisateur.
 */
const KEY = "mi-choix-site";
const MAX_AGE_MS = 3 * 24 * 3600 * 1000;
const isTheme = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9-]{2,60}$/.test(v);

export interface SiteChoice {
  family: CreationFamily | null;
  theme: string | null;
}

export function keepSiteChoice(type: string | undefined, theme: string | undefined) {
  const family = creationFamily(type);
  const kept = isTheme(theme) ? theme : null;
  if (!family && !kept) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), family, theme: kept }));
  } catch {
    /* mémoire refusée : les questions partent de zéro */
  }
}

export function readSiteChoice(): SiteChoice | null {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? "null") as Record<string, unknown> | null;
    if (!d || !(Date.now() - Number(d.at) < MAX_AGE_MS)) return null;
    return {
      family: creationFamily(typeof d.family === "string" ? d.family : null),
      theme: isTheme(d.theme) ? d.theme : null,
    };
  } catch {
    return null;
  }
}

export function clearSiteChoice() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* rien à effacer */
  }
}
