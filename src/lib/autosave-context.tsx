import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { saveOwnStoryStep, saveOwnWedding } from "@/lib/dashboard.functions";
import { clearDraft, pickDraft, readDraft, writeDraft, type DraftField } from "@/lib/local-drafts";
import { SaveQueue, type SaveStatus } from "@/lib/save-queue";
import { coupleToRow, useWedding, type Couple } from "@/lib/wedding-store";
import type { StoryStep } from "@/components/public/StoryTimeline";

/**
 * Enregistrement automatique de l'éditeur, partagé par l'éditeur (qui écrit)
 * et la barre du haut (qui affiche l'état). La mécanique est dans
 * `SaveQueue` : fusion des frappes, envois dans l'ordre, échecs remis en
 * attente. La sortie de l'éditeur attend `flush` (voir la page d'édition).
 */
export type { SaveStatus };

type Row = Record<string, unknown>;

interface Draft {
  commit: () => void;
  discard: () => void;
}

interface AutosaveContextValue {
  status: SaveStatus;
  /** Envoie tout ce qui attend, y compris un envoi déjà parti. Vrai si tout est enregistré. */
  flush: () => Promise<boolean>;
  /** Vrai s'il reste des changements pas encore enregistrés. */
  hasUnsaved: () => boolean;
  /** Modifier la page en direct : l'aperçu change tout de suite. */
  persistCouple: (patch: Partial<Couple>) => void;
  /** Modifier une étape de « Notre histoire » (colonnes de la table `story_steps`). */
  persistStoryStep: (stepId: string, row: Row) => void;
  /** Une étape est supprimée : rend ses changements en attente, pour `restoreStoryStep`. */
  dropStoryStep: (stepId: string) => Record<string, unknown> | undefined;
  /** La suppression a échoué : l'étape et ses changements reviennent. */
  restoreStoryStep: (stepId: string, row?: Record<string, unknown>) => void;
  /** Suit une opération hors de la file (ajout d'étape, envoi de photo…) : la sortie l'attend. */
  track: <T>(p: Promise<T>) => Promise<T>;
  /**
   * Une saisie pas encore remise à l'enregistrement (champ encore actif) :
   * `commit` est appelé avant toute sortie de l'éditeur, `discard` quand
   * l'utilisateur quitte sans enregistrer. Rend de quoi l'oublier.
   */
  registerDraft: (draft: Draft) => () => void;
  /** Un état gardé tant que l'éditeur de cet événement est ouvert, même si la fenêtre se ferme. */
  session: <T>(key: string, create: () => T) => T;
  /** Vrai tant que l'éditeur de cet événement est affiché. */
  isShown: () => boolean;
  /** Renvoie ce qui a échoué. */
  retry: () => void;
  /** L'échec d'une opération a été montré à l'utilisateur. */
  acknowledgeFailure: () => void;
  /**
   * Abandonne ce qui attend (sortie sans enregistrer) : l'aperçu revient tout
   * de suite aux dernières valeurs enregistrées, sans attendre le réseau, et
   * plus rien n'est enregistré jusqu'à `resume`.
   */
  discard: () => void;
  /** Retour dans l'éditeur après un abandon. */
  resume: () => void;
  /** Vrai après un abandon : les résultats qui arrivent encore sont ignorés. */
  isFrozen: () => boolean;
  /**
   * À appeler au début d'une opération asynchrone (envoi de photo…) : la
   * fonction rendue dit si son résultat doit encore être appliqué.
   */
  beginOp: () => () => boolean;
  /** Pourquoi la dernière sortie a échoué : changements, opération ratée, ou délai. */
  lastFailure: () => "patches" | "operation" | "timeout" | null;
  /** Vrai si tout ce qui n'est pas enregistré est gardé sur l'appareil. */
  keptOnDevice: () => boolean;
}

const Ctx = createContext<AutosaveContextValue | null>(null);

/** Colonnes de `story_steps` → noms des champs d'une étape dans l'éditeur. */
function stepFieldsOf(columns: string[]): string[] {
  return columns.map((c) => (c === "photo_url" ? "photoUrl" : c));
}

/** Colonnes de `story_steps` → champs d'une étape dans l'éditeur. */
function rowToStep(row: Row): Partial<StoryStep> {
  const out: Partial<StoryStep> = {};
  if ("year" in row) out.year = row.year as string | null;
  if ("title" in row) out.title = row.title as string | null;
  if ("text" in row) out.text = row.text as string | null;
  if ("photo_url" in row) out.photoUrl = row.photo_url as string | null;
  return out;
}

/** Les envois sans réponse retenus par champ : au-delà, les plus anciens sont oubliés. */
const MAX_ATTEMPTS = 5;

async function saveStep(stepId: string, row: Row) {
  const res = await saveOwnStoryStep({ data: { stepId, patch: row } });
  if (!res.ok) throw new Error("Étape non enregistrée");
}

export function AutosaveProvider({
  eventId,
  children,
}: {
  /** L'événement modifié : la file n'enregistre que lui. */
  eventId: string;
  children: ReactNode;
}) {
  const { previewCouple, eventId: activeId, couple } = useWedding();
  const coupleRef = useRef(couple);
  coupleRef.current = couple;
  const previewRef = useRef(previewCouple);
  previewRef.current = previewCouple;
  // Les dernières valeurs connues du serveur, champ par champ : de quoi
  // revenir à la version enregistrée sans réseau si l'on quitte sans enregistrer.
  const confirmed = useRef<Partial<Couple>>({});
  const confirmedSteps = useRef<Map<string, Partial<StoryStep>>>(new Map());
  const [status, setStatus] = useState<SaveStatus>("idle");
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;
  // Faux une fois l'éditeur fermé : un accusé de réception tardif ne touche
  // plus l'aperçu (qui peut montrer un autre événement).
  const mounted = useRef(false);
  const previewAllowed = () => mounted.current && activeIdRef.current === eventId;

  // Les valeurs envoyées dont la réponse n'est pas encore venue : le serveur
  // les a peut-être (voir `local-drafts`).
  const attempts = useRef(new Map<string, unknown[]>());
  const kept = useRef(false);
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attempted = (prefix: string, row: Row) => {
    for (const [k, v] of Object.entries(row)) {
      const list = attempts.current.get(prefix + k) ?? [];
      attempts.current.set(prefix + k, [...list, v].slice(-MAX_ATTEMPTS));
    }
  };
  const settled = (prefix: string, row: Row) => {
    for (const k of Object.keys(row)) attempts.current.delete(prefix + k);
  };
  /** Range sur l'appareil ce qui n'est pas enregistré, ou l'efface s'il ne reste rien. */
  const storeDraft = () => {
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = null;
    const q = queueRef.current;
    if (!q) return;
    const { page, steps } = q.unsaved();
    if (Object.keys(page).length === 0 && steps.size === 0) {
      kept.current = false;
      clearDraft(eventId);
      return;
    }
    const fields = (prefix: string, row: Row, base: Row) =>
      Object.fromEntries(
        Object.entries(row).map(([k, value]): [string, DraftField] => [
          k,
          // `null` et pas `undefined`, que JSON ferait disparaître.
          {
            value: value ?? null,
            known: [base[k] ?? null, ...(attempts.current.get(prefix + k) ?? [])],
          },
        ]),
      );
    kept.current = writeDraft(eventId, {
      page: fields("", page as Row, confirmed.current as Row),
      steps: Object.fromEntries(
        [...steps].map(([id, row]) => {
          const base = (confirmedSteps.current.get(id) ?? {}) as Row;
          return [id, fields(`${id}.`, row, { ...base, photo_url: base.photoUrl })];
        }),
      ),
    });
  };
  const storeDraftRef = useRef(storeDraft);
  storeDraftRef.current = storeDraft;

  const queueRef = useRef<SaveQueue<Partial<Couple>> | null>(null);
  if (!queueRef.current) {
    queueRef.current = new SaveQueue<Partial<Couple>>({
      // Directement vers le serveur, pour cet événement : la file envoie déjà
      // un lot à la fois, dans l'ordre, et décide seule du moment de l'envoi
      // (rien ne part plus tard d'une autre file d'attente).
      savePage: async (patch) => {
        const row = coupleToRow(patch);
        if (Object.keys(row).length === 0) return;
        attempted("", patch as Row);
        const res = await saveOwnWedding({ data: { eventId, patch: row } });
        if (!res.ok) throw new Error("Modification non enregistrée");
      },
      saveStep: (stepId, row) => {
        attempted(`${stepId}.`, row);
        return saveStep(stepId, row);
      },
      onStatus: (s) => {
        // L'échec s'affiche : le brouillon est déjà rangé.
        if (s === "error") storeDraftRef.current();
        setStatus(s);
      },
      onChange: () => {
        draftTimer.current ??= setTimeout(() => storeDraftRef.current(), 250);
      },
      onError: (what, e) => console.error(`[autosave] ${what}`, e),
      onPageSaved: (patch, { stale }) => {
        confirmed.current = { ...confirmed.current, ...patch };
        settled("", patch as Row);
        // Enregistré après un abandon : le serveur l'a, l'aperçu le montre
        // aussi, sauf pour un champ modifié depuis. Seulement si l'éditeur de
        // cet événement est encore ouvert.
        const q = queueRef.current;
        if (!q || !(stale || q.isFrozen()) || !previewAllowed()) return;
        const newer = new Set(q.pendingPageKeys());
        const apply = Object.fromEntries(
          Object.entries(patch).filter(([k]) => !newer.has(k)),
        ) as Partial<Couple>;
        if (Object.keys(apply).length > 0) previewRef.current(apply);
      },
      onStepSaved: (stepId, row, { stale }) => {
        const fields = rowToStep(row);
        settled(`${stepId}.`, row);
        confirmedSteps.current.set(stepId, {
          ...(confirmedSteps.current.get(stepId) ?? {}),
          ...fields,
        });
        const q = queueRef.current;
        if (!q || !(stale || q.isFrozen()) || !previewAllowed()) return;
        const newer = new Set(stepFieldsOf(q.pendingStepKeys(stepId)));
        const apply = Object.fromEntries(
          Object.entries(fields).filter(([k]) => !newer.has(k)),
        ) as Partial<StoryStep>;
        const steps = coupleRef.current.storySteps;
        if (steps && Object.keys(apply).length > 0) {
          previewRef.current({
            storySteps: steps.map((st) => (st.id === stepId ? { ...st, ...apply } : st)),
          });
        }
      },
    });
  }
  const queue = queueRef.current;

  const drafts = useRef(new Set<Draft>());
  const registerDraft = useCallback((draft: Draft) => {
    drafts.current.add(draft);
    return () => {
      drafts.current.delete(draft);
    };
  }, []);
  const sessions = useRef(new Map<string, unknown>());
  const session = useCallback(<T,>(key: string, create: () => T): T => {
    if (!sessions.current.has(key)) sessions.current.set(key, create());
    return sessions.current.get(key) as T;
  }, []);
  const isShown = useCallback(() => mounted.current && activeIdRef.current === eventId, [eventId]);
  const flush = useCallback(async () => {
    // Une saisie peut arriver pendant l'attente du réseau : on recommence
    // jusqu'à ce qu'il ne reste ni saisie, ni envoi.
    for (let i = 0; i < 20; i++) {
      drafts.current.forEach((d) => d.commit());
      if (!(await queue.flush())) return false;
      drafts.current.forEach((d) => d.commit());
      if (!queue.hasUnsaved()) return true;
    }
    return false;
  }, [queue]);
  const hasUnsaved = useCallback(() => {
    drafts.current.forEach((d) => d.commit());
    return queue.hasUnsaved();
  }, [queue]);
  const persistCouple = useCallback(
    (patch: Partial<Couple>) => {
      // Abandonné : une photo qui finit de partir ne touche plus la page.
      if (queue.isFrozen()) return;
      // Première modification de ce champ : sa valeur actuelle est l'enregistrée.
      const cur = coupleRef.current as unknown as Record<string, unknown>;
      const base = confirmed.current as Record<string, unknown>;
      for (const k of Object.keys(patch)) if (!(k in base)) base[k] = cur[k];
      previewCouple(patch);
      queue.setPage(patch);
    },
    [previewCouple, queue],
  );
  const persistStoryStep = useCallback(
    (stepId: string, row: Row) => {
      if (queue.isFrozen()) return;
      const fields = rowToStep(row);
      const known = confirmedSteps.current.get(stepId) ?? {};
      const step = (coupleRef.current.storySteps ?? []).find((x) => x.id === stepId);
      const next = { ...known } as Record<string, unknown>;
      for (const k of Object.keys(fields)) {
        if (!(k in next)) next[k] = step ? (step as unknown as Record<string, unknown>)[k] : null;
      }
      confirmedSteps.current.set(stepId, next as Partial<StoryStep>);
      queue.setStep(stepId, row);
    },
    [queue],
  );
  const dropStoryStep = useCallback((stepId: string) => queue.dropStep(stepId), [queue]);
  const restoreStoryStep = useCallback(
    (stepId: string, row?: Row) => queue.restoreStep(stepId, row),
    [queue],
  );
  const track = useCallback(<T,>(p: Promise<T>) => queue.track(p), [queue]);
  const retry = useCallback(() => {
    void queue.flush().then((ok) => {
      // Une opération ratée (photo…) ne se refait pas d'ici : « Réessayer »
      // renvoie les changements, puis efface l'alerte, déjà vue.
      if (!ok && queue.lastFailure() === "operation") queue.acknowledgeFailure();
    });
  }, [queue]);
  const acknowledgeFailure = useCallback(() => queue.acknowledgeFailure(), [queue]);
  const discard = useCallback(() => {
    // Seuls les champs pas encore enregistrés reviennent en arrière : le reste
    // de l'aperçu est déjà la version du serveur.
    const keys = queue.unsavedPageKeys();
    const stepIds = new Set(queue.unsavedStepIds());
    queue.discard();
    storeDraftRef.current();
    drafts.current.forEach((d) => d.discard());
    const restore: Record<string, unknown> = {};
    const base = confirmed.current as Record<string, unknown>;
    for (const k of keys) if (k in base) restore[k] = base[k];
    const steps = coupleRef.current.storySteps;
    if (steps && stepIds.size > 0) {
      restore.storySteps = steps.map((st) => {
        const known = stepIds.has(st.id) ? confirmedSteps.current.get(st.id) : undefined;
        return known ? { ...st, ...known } : st;
      });
    }
    // Tout de suite, même hors connexion.
    if (Object.keys(restore).length > 0) previewCouple(restore as Partial<Couple>);
  }, [queue, previewCouple]);
  const resume = useCallback(() => queue.thaw(), [queue]);
  const isFrozen = useCallback(() => queue.isFrozen(), [queue]);
  const beginOp = useCallback(() => queue.beginOp(), [queue]);
  const lastFailure = useCallback(() => queue.lastFailure(), [queue]);
  const keptOnDevice = useCallback(() => kept.current && queue.hasPending(), [queue]);

  // Reprise des changements gardés sur l'appareil, avant d'afficher l'éditeur :
  // ses champs partent ainsi des bonnes valeurs.
  const [ready, setReady] = useState(false);
  const restored = useRef(false);
  useLayoutEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const draft = readDraft(eventId);
    if (draft) {
      const now = coupleRef.current;
      const page = pickDraft(draft.page, now as unknown as Row);
      let elsewhere = page.changedElsewhere;
      // Noms fixés depuis la publication : le serveur les refuserait.
      if (now.isLocked) {
        delete page.patch.partner1Name;
        delete page.patch.partner2Name;
      }
      let count = Object.keys(page.patch).length;
      let steps = now.storySteps ?? [];
      const stepRows: Array<[string, Row]> = [];
      for (const [id, fields] of Object.entries(draft.steps)) {
        const step = steps.find((s) => s.id === id);
        if (!step) continue; // supprimée depuis
        const picked = pickDraft(fields, { ...step, photo_url: step.photoUrl });
        elsewhere ||= picked.changedElsewhere;
        if (Object.keys(picked.patch).length === 0) continue;
        count += 1;
        stepRows.push([id, picked.patch]);
        steps = steps.map((s) => (s.id === id ? { ...s, ...rowToStep(picked.patch) } : s));
      }
      if (count > 0) {
        stepRows.forEach(([id, row]) => persistStoryStep(id, row));
        if (stepRows.length > 0) previewCouple({ storySteps: steps });
        if (Object.keys(page.patch).length > 0) persistCouple(page.patch as Partial<Couple>);
        toast.success("Vos dernières modifications, gardées sur cet appareil, ont été reprises.");
      } else {
        clearDraft(eventId);
      }
      if (elsewhere) {
        toast.message(
          "Une partie des modifications gardées sur cet appareil n'a pas été reprise : la page a changé entre-temps.",
        );
      }
    }
    setReady(true);
  }, [eventId, persistCouple, persistStoryStep, previewCouple]);

  // Le téléphone passe à une autre application, ou ferme l'onglet : on range
  // tout de suite, il ne préviendra pas une seconde fois.
  useEffect(() => {
    const onHide = () => {
      if (draftTimer.current) storeDraftRef.current();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);

  // La connexion revient : on renvoie ce qui attend.
  useEffect(() => {
    const onOnline = () => {
      if (queue.hasPending()) void queue.drain();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [queue]);

  // Fermer l'onglet avec un changement pas encore parti : on prévient.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!hasUnsaved()) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsaved]);

  // Monté, démonté, remonté : React rejoue les effets en mode strict, la file
  // doit repartir après un `dispose`.
  useEffect(() => {
    mounted.current = true;
    queue.revive();
    return () => {
      mounted.current = false;
      queue.dispose();
    };
  }, [queue]);

  const value = useMemo(
    () => ({
      status,
      flush,
      hasUnsaved,
      persistCouple,
      persistStoryStep,
      dropStoryStep,
      restoreStoryStep,
      track,
      retry,
      registerDraft,
      session,
      isShown,
      acknowledgeFailure,
      discard,
      resume,
      isFrozen,
      beginOp,
      lastFailure,
      keptOnDevice,
    }),
    [
      keptOnDevice,
      lastFailure,
      resume,
      isFrozen,
      beginOp,
      status,
      flush,
      hasUnsaved,
      persistCouple,
      persistStoryStep,
      dropStoryStep,
      restoreStoryStep,
      track,
      retry,
      registerDraft,
      session,
      isShown,
      acknowledgeFailure,
      discard,
    ],
  );
  return <Ctx.Provider value={value}>{ready ? children : null}</Ctx.Provider>;
}

/** Hors de l'éditeur : chaque modification d'étape part tout de suite. */
const FALLBACK: AutosaveContextValue = {
  status: "idle",
  flush: async () => true,
  hasUnsaved: () => false,
  persistCouple: () => {},
  persistStoryStep: (stepId, row) => {
    void saveStep(stepId, row).catch((e) => console.error("[autosave] étape", e));
  },
  dropStoryStep: () => undefined,
  restoreStoryStep: () => {},
  track: (p) => p,
  retry: () => {},
  registerDraft: () => () => {},
  session: (_key, create) => create(),
  isShown: () => true,
  acknowledgeFailure: () => {},
  discard: () => {},
  resume: () => {},
  isFrozen: () => false,
  beginOp: () => () => true,
  lastFailure: () => null,
  keptOnDevice: () => false,
};

export function useAutosaveContext(): AutosaveContextValue {
  return useContext(Ctx) ?? FALLBACK;
}

/** Raccourci : la fonction d'enregistrement en direct de la page. */
export function useCouplePersist() {
  return useAutosaveContext().persistCouple;
}
