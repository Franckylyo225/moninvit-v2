/**
 * Répartition automatique : qui va à quelle table. Module pur, sans base.
 *
 * Un invité et ses accompagnants occupent `size` places à la même table. Quand
 * on regroupe, un groupe part sur la table où il tient en entier, sinon sur la
 * plus libre, puis la remplit avant d'en ouvrir une autre.
 */
export interface PlanTable {
  id: string;
  capacity: number;
  locked: boolean;
}

export interface PlanGuest {
  id: string;
  name: string;
  /** Le groupe tel qu'il s'affiche, ou rien. */
  group: string | null;
  size: number;
  /** La table déjà choisie, qu'on ne change pas. */
  tableId: string | null;
}

export interface PlanOptions {
  byGroup: boolean;
  respectLocked: boolean;
  createIfNeeded: boolean;
  /** Les groupes à placer d'abord, dans l'ordre. */
  priority: string[];
}

export interface SeatingPlan {
  /** `tableId` d'une table existante, ou l'identifiant d'une de `newTables`. */
  assignments: Array<{ guestId: string; tableId: string }>;
  newTables: Array<{ id: string; capacity: number }>;
}

const NEW_TABLE_SEATS = 10;

const key = (group: string | null) => (group ?? "").trim().toLowerCase();

export function planSeating(
  tables: PlanTable[],
  guests: PlanGuest[],
  options: PlanOptions,
): SeatingPlan {
  const seats = tables.map((t) => ({
    id: t.id,
    free: t.capacity,
    open: !(options.respectLocked && t.locked),
    /** Personnes de chaque groupe à cette table. */
    groups: new Map<string, number>(),
  }));
  const sit = (seat: (typeof seats)[number], g: PlanGuest) => {
    seat.free -= g.size;
    const k = key(g.group);
    if (k) seat.groups.set(k, (seat.groups.get(k) ?? 0) + g.size);
  };
  for (const g of guests) {
    const seat = g.tableId ? seats.find((s) => s.id === g.tableId) : null;
    if (seat) sit(seat, g);
  }

  const rank = new Map(options.priority.map((g, i) => [key(g), i]));
  const rankOf = (g: PlanGuest) => {
    const k = key(g.group);
    // Sans groupe : en dernier, pour combler les places qui restent.
    return k ? (rank.get(k) ?? rank.size) : Infinity;
  };
  const todo = guests
    .filter((g) => !g.tableId)
    .sort((a, b) => {
      if (options.byGroup) {
        const ra = rankOf(a);
        const rb = rankOf(b);
        if (ra !== rb) return ra - rb;
        const byGroup = key(a.group).localeCompare(key(b.group));
        if (byGroup !== 0) return byGroup;
      }
      // Les plus grandes tablées d'abord : elles sont les plus dures à caser.
      return b.size - a.size || a.name.localeCompare(b.name);
    });

  /** Places encore nécessaires à chaque groupe. */
  const waiting = new Map<string, number>();
  for (const g of todo) waiting.set(key(g.group), (waiting.get(key(g.group)) ?? 0) + g.size);

  const plan: SeatingPlan = { assignments: [], newTables: [] };
  const tightest = (list: typeof seats) =>
    list.reduce<(typeof seats)[number] | null>((a, b) => (!a || b.free < a.free ? b : a), null);
  const widest = (list: typeof seats) =>
    list.reduce<(typeof seats)[number] | null>((a, b) => (!a || b.free > a.free ? b : a), null);

  for (const g of todo) {
    const k = key(g.group);
    const fits = seats.filter((s) => s.open && s.free >= g.size);
    let seat: (typeof seats)[number] | null;
    if (options.byGroup && k) {
      const need = waiting.get(k) ?? g.size;
      seat =
        fits
          .filter((s) => s.groups.has(k))
          .sort((a, b) => (b.groups.get(k) ?? 0) - (a.groups.get(k) ?? 0))[0] ??
        tightest(fits.filter((s) => s.free >= need)) ??
        widest(fits);
    } else {
      seat = tightest(fits);
    }
    if (!seat && options.createIfNeeded) {
      const capacity = Math.max(NEW_TABLE_SEATS, g.size);
      const id = `new-${plan.newTables.length + 1}`;
      plan.newTables.push({ id, capacity });
      seat = { id, free: capacity, open: true, groups: new Map() };
      seats.push(seat);
    }
    waiting.set(k, (waiting.get(k) ?? 0) - g.size);
    if (!seat) continue;
    sit(seat, g);
    plan.assignments.push({ guestId: g.id, tableId: seat.id });
  }
  return plan;
}
