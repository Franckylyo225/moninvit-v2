/**
 * Brouillons gardés sur l'appareil : les changements de l'éditeur que le
 * serveur n'a pas encore confirmés. Si la connexion tombe ou si le téléphone
 * ferme l'onglet, ils sont repris à la prochaine ouverture de la page.
 *
 * Chaque valeur est rangée avec celles que le serveur peut encore avoir (la
 * dernière confirmée, et les envois restés sans réponse). À la reprise, un
 * champ qui vaut autre chose a été modifié ailleurs depuis : on n'y touche pas.
 */
import { cancelAwait } from "@/lib/creation-draft";

type Row = Record<string, unknown>;

export interface DraftField {
  value: unknown;
  known: unknown[];
}
export interface LocalDraft {
  v: 1;
  at: number;
  page: Record<string, DraftField>;
  steps: Record<string, Record<string, DraftField>>;
}

const PREFIX = "mi-brouillon:";
const MAX_AGE_MS = 30 * 24 * 3600 * 1000;

export function readDraft(eventId: string): LocalDraft | null {
  try {
    const raw = localStorage.getItem(PREFIX + eventId);
    if (!raw) return null;
    const d = JSON.parse(raw) as LocalDraft;
    if (d?.v !== 1 || !d.page || !d.steps || !(Date.now() - d.at < MAX_AGE_MS)) {
      clearDraft(eventId);
      return null;
    }
    return d;
  } catch {
    return null;
  }
}

/** Faux si l'appareil refuse (navigation privée, mémoire pleine). */
export function writeDraft(eventId: string, draft: Omit<LocalDraft, "v" | "at">): boolean {
  try {
    localStorage.setItem(PREFIX + eventId, JSON.stringify({ v: 1, at: Date.now(), ...draft }));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(eventId: string) {
  try {
    localStorage.removeItem(PREFIX + eventId);
  } catch {
    /* rien à effacer */
  }
}

/**
 * Déconnexion : rien de ce compte ne reste sur l'appareil. Une invitation pas
 * encore enregistrée n'est à aucun compte : elle reste, pour se connecter à un
 * autre sans la perdre.
 */
export function clearAllDrafts() {
  cancelAwait();
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(PREFIX)) localStorage.removeItem(key);
    }
  } catch {
    /* rien à effacer */
  }
}

/** Forme stable d'une valeur : vide, `null` et absent sont la même chose, l'ordre des clés ne compte pas. */
function canonical(v: unknown): unknown {
  if (v === undefined || v === null || v === "") return null;
  if (Array.isArray(v)) return v.map(canonical);
  if (typeof v === "object") {
    return Object.fromEntries(
      Object.entries(v as Row)
        .map(([k, x]) => [k, canonical(x)] as const)
        .filter(([, x]) => x !== null)
        .sort(([a], [b]) => (a < b ? -1 : 1)),
    );
  }
  return v;
}
export const sameValue = (a: unknown, b: unknown) =>
  JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

/** Ce qu'il faut reprendre d'une série de champs, face aux valeurs du serveur. */
export function pickDraft(fields: Record<string, DraftField>, current: Row) {
  const patch: Row = {};
  let changedElsewhere = false;
  for (const [k, f] of Object.entries(fields)) {
    // Déjà enregistré : l'envoi était passé, seule sa réponse s'est perdue.
    if (sameValue(current[k], f.value)) continue;
    if (f.known.some((x) => sameValue(current[k], x))) patch[k] = f.value;
    else changedElsewhere = true;
  }
  return { patch, changedElsewhere };
}
