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
}

export class SaveQueue<P extends Row = Row> {
  private page: Partial<P> = {};
  private steps = new Map<string, Row>();
  /** Le lot d'étapes en cours d'envoi, pour qu'une suppression le retrouve. */
  private sending = new Map<string, Row>();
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
  /** Un délai a expiré pendant un envoi : un seul envoi suivra. */
  private followUp = false;
  private disposed = false;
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
    if (this.busy > 0 || this.outstanding.size > 0) {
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
    return this.hasPending() || this.busy > 0 || this.outstanding.size > 0;
  }

  setPage(patch: Partial<P>) {
    this.page = { ...this.page, ...patch };
    this.schedule();
  }

  setStep(stepId: string, row: Row) {
    if (Object.keys(row).length === 0 || this.deleted.has(stepId)) return;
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
    const tracked = p
      .then(
        (v) => v,
        (e) => {
          this.trackFailed = true;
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
    let ok = true;

    if (Object.keys(page).length > 0) {
      try {
        await this.opts.savePage(page as P);
      } catch (e) {
        this.opts.onError?.("page", e);
        ok = false;
        this.page = { ...page, ...this.page };
      }
    }
    for (const [id, row] of steps) {
      if (this.deleted.has(id)) continue;
      try {
        await this.opts.saveStep(id, row);
      } catch (e) {
        // Supprimée pendant l'envoi : rien à remettre.
        if (this.deleted.has(id)) continue;
        this.opts.onError?.("étape", e);
        ok = false;
        this.steps.set(id, { ...row, ...(this.steps.get(id) ?? {}) });
      }
    }
    this.sending = new Map();
    return ok;
  }

  /** Envoie ce qui attend, après l'envoi en cours. */
  drain(): Promise<boolean> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    const run = this.chain.then(async () => {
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
    for (let i = 0; i < 50; i++) {
      if (this.outstanding.size > 0) {
        await Promise.allSettled([...this.outstanding]);
        continue;
      }
      const ok = await this.drain();
      if (!ok) return false;
      if (!this.hasPending() && this.outstanding.size === 0) break;
    }
    if (this.hasUnsaved()) return false;
    // Une opération suivie a échoué : on le dit une fois, puis on repart à zéro.
    if (this.trackFailed) {
      this.trackFailed = false;
      this.setStatus("error");
      return false;
    }
    this.refreshStatus();
    return true;
  }

  /** Abandonner ce qui attend (l'utilisateur quitte sans enregistrer). */
  discard() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.followUp = false;
    this.page = {};
    this.steps = new Map();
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
