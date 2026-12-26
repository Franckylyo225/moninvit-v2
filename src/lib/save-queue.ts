/**
 * File d'enregistrement de l'éditeur, sans React (voir `autosave-context`).
 *
 * - Les modifications rapprochées sont fusionnées et partent `delay` ms après
 *   la dernière.
 * - Un seul envoi à la fois, dans l'ordre ; des modifications arrivées pendant
 *   un envoi partent après lui, en un seul envoi.
 * - Un envoi refusé ou perdu remet ses changements en attente, sous les
 *   modifications plus récentes : rien n'est oublié, rien n'est écrasé. Il
 *   n'est pas relancé tout seul : une nouvelle modification, le retour de la
 *   connexion ou « Réessayer » le renvoient.
 * - Les opérations qui ne passent pas par la file (ajout, suppression ou
 *   déplacement d'une étape, envoi d'une photo) peuvent y être suivies avec
 *   `track` : la sortie de l'éditeur les attend aussi.
 * - La sortie de l'éditeur n'attend pas plus de `flushTimeoutMs` : au-delà,
 *   elle répond « pas enregistré » (fenêtre Réessayer / Rester / Quitter).
 *   Une requête lente n'est pas relancée pour autant : la suivante part
 *   seulement quand elle a répondu, pour que l'ordre reste juste.
 * - « Quitter sans enregistrer » (`discard`) gèle la file : ce qui arrive
 *   ensuite (photo qui finit de partir, envoi en échec) est ignoré, jusqu'au
 *   retour dans l'éditeur (`thaw`).
 */
export type SaveStatus = "idle" | "pending" | "saving" | "saved" | "error";

type Row = Record<string, unknown>;

export interface SaveQueueOptions<P extends Row> {
  /** Enregistre la page ; lève une erreur en cas d'échec. */
  savePage: (patch: P) => Promise<void>;
  /** Enregistre une étape ; lève une erreur en cas d'échec. */
  saveStep: (stepId: string, row: Row) => Promise<void>;
  onStatus: (s: SaveStatus) => void;
  delay?: number;
  onError?: (what: string, e: unknown) => void;
  /** La page a bien enregistré ces valeurs (pour revenir à la version enregistrée). */
  onPageSaved?: (patch: P, info: { stale: boolean }) => void;
  /** L'étape a bien enregistré ces colonnes. */
  onStepSaved?: (stepId: string, row: Row, info: { stale: boolean }) => void;
  /** Ce qui n'est pas encore enregistré a peut-être changé (voir `unsaved`). */
  onChange?: () => void;
  /** Attente maximum de la sortie de l'éditeur (30 s par défaut). */
  flushTimeoutMs?: number;
}

const TIMED_OUT = Symbol("délai dépassé");

/** Attend `p`, ou rend `TIMED_OUT` au bout de `ms` (sans arrêter `p`). */
function within<T>(p: Promise<T>, ms: number): Promise<T | typeof TIMED_OUT> {
  let t: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<typeof TIMED_OUT>((r) => {
    t = setTimeout(() => r(TIMED_OUT), Math.max(0, ms));
  });
  return Promise.race([p, deadline]).finally(() => clearTimeout(t));
}

export class SaveQueue<P extends Row = Row> {
  private page: Partial<P> = {};
  private steps = new Map<string, Row>();
  /** Le lot d'étapes en cours d'envoi, pour qu'une suppression le retrouve. */
  private sending = new Map<string, Row>();
  /** La partie page du lot en cours d'envoi. */
  private sendingPage: Partial<P> = {};
  /** Étapes supprimées : un envoi déjà parti ne doit pas les faire revenir. */
  private deleted = new Set<string>();
  private outstanding = new Set<Promise<unknown>>();
  /** Une opération suivie a échoué depuis le dernier `flush` réussi. */
  private trackFailed = false;
  /** Le dernier envoi a échoué (ses changements sont remis en attente). */
  private drainFailed = false;
  /** La sauvegarde finale en cours, partagée par tous ceux qui la demandent. */
  private flushing: Promise<boolean> | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private savedTimer: ReturnType<typeof setTimeout> | null = null;
  private chain: Promise<boolean> = Promise.resolve(true);
  private busy = 0;
  /** Génération de l'envoi en cours : un envoi d'avant l'abandon ne retient pas la sortie. */
  private sendingGen = -1;
  /** Pourquoi la dernière sauvegarde finale a échoué. */
  private failure: "patches" | "operation" | "timeout" | null = null;
  /** Un délai a expiré pendant un envoi : un seul envoi suivra. */
  private followUp = false;
  private disposed = false;
  /** Gelée après « Quitter sans enregistrer ». */
  private frozen = false;
  /** Change à chaque abandon : un envoi parti avant ne remet rien en attente. */
  private generation = 0;
  private status: SaveStatus = "idle";

  constructor(private opts: SaveQueueOptions<P>) {}

  private setStatus(s: SaveStatus) {
    if (this.disposed || s === this.status) return;
    this.status = s;
    this.opts.onStatus(s);
  }

  /**
   * L'état affiché, recalculé à partir de ce qui reste : un envoi ou une
   * opération en cours, un échec, des changements en attente, ou rien.
   */
  private refreshStatus(justSaved = false) {
    this.opts.onChange?.();
    if (this.currentBusy() || this.outstanding.size > 0) {
      if (this.savedTimer) clearTimeout(this.savedTimer);
      this.setStatus("saving");
    } else if ((this.drainFailed && this.hasPending()) || this.trackFailed) {
      if (this.savedTimer) clearTimeout(this.savedTimer);
      this.setStatus("error");
    } else if (this.hasPending()) {
      if (this.savedTimer) clearTimeout(this.savedTimer);
      this.setStatus("pending");
    } else if (justSaved) {
      this.setStatus("saved");
      if (this.savedTimer) clearTimeout(this.savedTimer);
      // Seulement si rien n'a changé entre-temps : une erreur arrivée depuis reste affichée.
      if (!this.disposed) {
        this.savedTimer = setTimeout(() => {
          if (this.status === "saved") this.setStatus("idle");
        }, 2000);
      }
    } else if (this.status !== "saved") {
      this.setStatus("idle");
    }
  }

  hasPending(): boolean {
    return Object.keys(this.page).length > 0 || this.steps.size > 0;
  }

  /** Des changements pas encore enregistrés : en attente, en cours d'envoi ou suivis. */
  hasUnsaved(): boolean {
    // Abandonné : plus rien à protéger.
    if (this.frozen) return false;
    return this.hasPending() || this.currentBusy() || this.outstanding.size > 0 || this.trackFailed;
  }

  /** Un envoi de la session actuelle est en cours. */
  private currentBusy(): boolean {
    return this.busy > 0 && this.sendingGen === this.generation;
  }

  /** La raison du dernier échec de `flush`. */
  lastFailure() {
    return this.failure;
  }

  /** Les champs de la page modifiés et pas encore partis. */
  pendingPageKeys(): string[] {
    return Object.keys(this.page);
  }

  /** Les champs d'une étape modifiés et pas encore partis. */
  pendingStepKeys(stepId: string): string[] {
    return Object.keys(this.steps.get(stepId) ?? {});
  }

  isFrozen(): boolean {
    return this.frozen;
  }

  /**
   * Début d'une opération asynchrone (envoi de photo, ajout d'étape…) : la
   * fonction rendue dit si son résultat compte encore. Après « Quitter sans
   * enregistrer », il ne compte plus, même une fois revenu dans l'éditeur.
   */
  beginOp(): () => boolean {
    const gen = this.generation;
    return () => gen === this.generation && !this.frozen;
  }

  /** Les champs de la page pas encore enregistrés (en attente ou en cours d'envoi). */
  unsavedPageKeys(): string[] {
    return [...new Set([...Object.keys(this.sendingPage), ...Object.keys(this.page)])];
  }

  /** Les étapes avec des changements pas encore enregistrés. */
  unsavedStepIds(): string[] {
    return [...new Set([...this.sending.keys(), ...this.steps.keys()])];
  }

  /** Les valeurs pas encore enregistrées : en attente ou en cours d'envoi. */
  unsaved(): { page: Partial<P>; steps: Map<string, Row> } {
    const steps = new Map<string, Row>();
    for (const id of this.unsavedStepIds()) {
      if (this.deleted.has(id)) continue;
      steps.set(id, { ...(this.sending.get(id) ?? {}), ...(this.steps.get(id) ?? {}) });
    }
    return { page: { ...this.sendingPage, ...this.page }, steps };
  }

  /** Retour dans l'éditeur après un abandon. */
  thaw() {
    this.frozen = false;
  }

  setPage(patch: Partial<P>) {
    if (this.frozen) return;
    this.page = { ...this.page, ...patch };
    this.schedule();
  }

  setStep(stepId: string, row: Row) {
    if (this.frozen || Object.keys(row).length === 0 || this.deleted.has(stepId)) return;
    this.steps.set(stepId, { ...(this.steps.get(stepId) ?? {}), ...row });
    this.schedule();
  }

  /**
   * Une étape est supprimée : on oublie ce qui l'attendait et on rend ces
   * changements, pour les remettre si la suppression échoue (`restoreStep`).
   */
  dropStep(stepId: string): Row | undefined {
    // Ce qui attend, et ce qui est peut-être en train de partir : le plus récent l'emporte.
    const sending = this.sending.get(stepId);
    const waiting = this.steps.get(stepId);
    const row = sending || waiting ? { ...(sending ?? {}), ...(waiting ?? {}) } : undefined;
    this.steps.delete(stepId);
    this.deleted.add(stepId);
    this.settleIfEmpty();
    return row;
  }

  /** La suppression a échoué : l'étape revient, avec ses changements en attente. */
  restoreStep(stepId: string, row?: Row) {
    this.deleted.delete(stepId);
    if (this.frozen) return;
    if (row && Object.keys(row).length > 0) {
      this.steps.set(stepId, { ...row, ...(this.steps.get(stepId) ?? {}) });
      this.schedule();
    }
  }

  /**
   * Suit une opération faite hors de la file : la sortie de l'éditeur l'attend,
   * et son échec (promesse rejetée) fait échouer le `flush` suivant.
   */
  track<T>(p: Promise<T>): Promise<T> {
    const gen = this.generation;
    const tracked = p
      .then(
        (v) => v,
        (e) => {
          // Une opération d'avant l'abandon ne compte plus.
          if (gen === this.generation) this.trackFailed = true;
          this.opts.onError?.("opération", e);
          throw e;
        },
      )
      .finally(() => {
        this.outstanding.delete(tracked);
        this.settleIfEmpty();
      });
    this.outstanding.add(tracked);
    this.refreshStatus();
    // L'erreur reste à l'appelant ; ici on évite seulement un rejet orphelin.
    tracked.catch(() => undefined);
    return tracked;
  }

  private settleIfEmpty() {
    if (!this.hasUnsaved()) {
      if (this.timer) clearTimeout(this.timer);
      this.timer = null;
    }
    this.refreshStatus();
  }

  private schedule() {
    if (this.disposed) return;
    if (this.timer) clearTimeout(this.timer);
    this.refreshStatus();
    this.timer = setTimeout(() => {
      this.timer = null;
      if (this.busy > 0) this.followUp = true;
      else void this.drain();
    }, this.opts.delay ?? 500);
  }

  /** Un envoi : la page, puis les étapes. */
  private async sendOnce(): Promise<boolean> {
    const page = this.page;
    const steps = this.steps;
    this.page = {};
    this.steps = new Map();
    this.sending = steps;
    this.sendingPage = page;
    const gen = this.generation;
    this.sendingGen = gen;
    // Abandonné pendant l'envoi : un échec ne remet rien en attente.
    const abandoned = () => gen !== this.generation;
    let ok = true;

    if (Object.keys(page).length > 0 && !abandoned()) {
      try {
        await this.opts.savePage(page as P);
        this.opts.onPageSaved?.(page as P, { stale: abandoned() });
      } catch (e) {
        this.opts.onError?.("page", e);
        if (!abandoned()) {
          ok = false;
          this.page = { ...page, ...this.page };
        }
      }
    }
    for (const [id, row] of steps) {
      if (this.deleted.has(id) || abandoned()) continue;
      try {
        await this.opts.saveStep(id, row);
        this.opts.onStepSaved?.(id, row, { stale: abandoned() });
      } catch (e) {
        // Supprimée pendant l'envoi, ou abandonnée : rien à remettre.
        if (this.deleted.has(id) || abandoned()) continue;
        this.opts.onError?.("étape", e);
        ok = false;
        this.steps.set(id, { ...row, ...(this.steps.get(id) ?? {}) });
      }
    }
    if (!abandoned()) {
      this.sending = new Map();
      this.sendingPage = {};
    }
    return ok;
  }

  /** Envoie ce qui attend, après l'envoi en cours. */
  drain(): Promise<boolean> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    const run = this.chain.then(async () => {
      const gen = this.generation;
      this.followUp = false;
      // Un échec remet ses changements en attente : rien en attente, tout est parti.
      if (!this.hasPending()) {
        this.drainFailed = false;
        this.refreshStatus();
        return true;
      }
      this.busy += 1;
      this.refreshStatus();
      let ok = false;
      try {
        ok = await this.sendOnce();
      } finally {
        this.busy -= 1;
      }
      // Abandonné pendant l'envoi : ce résultat appartient à l'ancienne
      // session, il ne touche ni l'échec, ni la minuterie de la nouvelle.
      if (gen !== this.generation) {
        this.refreshStatus();
        return ok;
      }
      this.drainFailed = !ok;
      if (!ok) {
        // Pas de nouvel essai automatique : nouvelle modification, retour de
        // la connexion ou « Réessayer ».
        this.followUp = false;
        if (this.timer) clearTimeout(this.timer);
        this.timer = null;
        this.refreshStatus();
      } else if (this.hasPending()) {
        // Modifié pendant l'envoi : on attend la fin de la saisie, une fois.
        if (this.followUp || !this.timer) this.schedule();
        else this.refreshStatus();
      } else {
        this.refreshStatus(true);
      }
      return ok;
    });
    this.chain = run.catch(() => false);
    return run;
  }

  /**
   * Tout enregistrer : attend les opérations suivies, puis envoie jusqu'à ce
   * qu'il ne reste rien. Vrai si tout est enregistré, faux au premier échec.
   */
  flush(): Promise<boolean> {
    // Une seule sauvegarde finale à la fois : la sortie de l'éditeur et
    // l'envoi de la photo principale reçoivent la même réponse.
    if (!this.flushing) {
      this.flushing = this.runFlush().finally(() => {
        this.flushing = null;
      });
    }
    return this.flushing;
  }

  private async runFlush(): Promise<boolean> {
    this.failure = null;
    // Rien de cette session à enregistrer : on part tout de suite, même si un
    // envoi d'avant l'abandon traîne encore.
    if (!this.hasUnsaved()) return true;
    const deadline = Date.now() + (this.opts.flushTimeoutMs ?? 30_000);
    const late = () => {
      // Trop long (réseau coupé, photo bloquée) : on répond « pas enregistré ».
      // Ce qui est parti continue ; « Réessayer » l'attendra de nouveau.
      this.failure = "timeout";
      this.setStatus("error");
      return false;
    };
    for (let i = 0; i < 50; i++) {
      if (this.outstanding.size > 0) {
        const r = await within(Promise.allSettled([...this.outstanding]), deadline - Date.now());
        if (r === TIMED_OUT) return late();
        continue;
      }
      if (!this.hasPending() && !this.currentBusy()) break;
      const ok = await within(this.drain(), deadline - Date.now());
      if (ok === TIMED_OUT) return late();
      if (!ok) {
        this.failure = "patches";
        return false;
      }
      if (!this.hasPending() && this.outstanding.size === 0) break;
    }
    if (this.hasPending() || this.currentBusy() || this.outstanding.size > 0) {
      this.failure = "patches";
      return false;
    }
    // Une opération suivie a échoué (photo, ordre des étapes) : elle ne peut
    // pas être refaite d'ici. L'échec reste signalé jusqu'à ce que
    // l'utilisateur l'ait vu (`acknowledgeFailure`) : un enregistrement fait
    // en coulisse (photo principale) ne l'efface pas.
    if (this.trackFailed) {
      this.failure = "operation";
      this.setStatus("error");
      return false;
    }
    this.refreshStatus();
    return true;
  }

  /** L'utilisateur a vu l'échec d'une opération : la sortie ne le signale plus. */
  acknowledgeFailure() {
    if (!this.trackFailed) return;
    this.trackFailed = false;
    if (this.failure === "operation") this.failure = null;
    this.refreshStatus();
  }

  /**
   * Abandonner ce qui attend (l'utilisateur quitte sans enregistrer). La file
   * est gelée jusqu'à `thaw` : rien de ce qui arrive ensuite n'est enregistré.
   */
  discard() {
    this.frozen = true;
    this.generation += 1;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.followUp = false;
    this.page = {};
    this.steps = new Map();
    // Le lot en cours d'envoi n'est plus repris (suppression d'étape, champs
    // non enregistrés) : il appartient à la session abandonnée.
    this.sending = new Map();
    this.sendingPage = {};
    // Les opérations encore en cours ne retiennent plus la sortie.
    this.outstanding = new Set();
    this.trackFailed = false;
    this.drainFailed = false;
    this.refreshStatus();
  }

  /** Le composant revient (React rejoue ses effets en mode strict). */
  revive() {
    this.disposed = false;
  }

  /**
   * L'éditeur se ferme. Ce qui attend encore part une dernière fois (la file
   * est liée à son événement, l'envoi ne peut pas viser un autre) ; plus
   * aucun état n'est signalé.
   */
  dispose() {
    if (this.savedTimer) clearTimeout(this.savedTimer);
    const pending = this.hasPending();
    this.disposed = true;
    if (pending) void this.drain();
    else if (this.timer) clearTimeout(this.timer);
  }
}
