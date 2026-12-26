/*
 * Compter les réponses, une seule fois et de la même façon partout : tableau de
 * bord, Réponses, Organisation, Invités et export.
 *
 * Une réponse peut vivre à deux endroits : une ligne par cérémonie dans `rsvps`,
 * et l'état recopié dans la fiche de l'invité (`guests.rsvps`). Un refus par le
 * lien personnel n'écrit que la fiche. Et une ligne peut venir d'une personne
 * absente de la liste : elle compte, à part.
 */

export type ReplyStatus = "confirmed" | "declined" | "pending";

export interface ReplyGuest {
  id: string;
  name: string;
  /** Contenu de `guests.rsvps`, tel quel : sa forme est vérifiée ici. */
  rsvps?: unknown;
}

export interface ReplyLine {
  guestId: string | null;
  guestName: string;
  guestPhone?: string | null;
  attending: boolean;
  companions: number | null;
}

export interface GuestReply {
  status: ReplyStatus;
  /** Personnes attendues : l'invité et ses accompagnants, 0 s'il ne vient pas. */
  heads: number;
}

export interface UnlistedReply<L extends ReplyLine = ReplyLine> extends GuestReply {
  name: string;
  lines: L[];
}

export interface ReplyTally<L extends ReplyLine = ReplyLine> {
  byGuest: Map<string, GuestReply>;
  /** Une entrée par personne absente de la liste d'invités. */
  unlisted: UnlistedReply<L>[];
  confirmed: number;
  confirmedHeads: number;
  declined: number;
  pending: number;
}

const norm = (s: string | null | undefined) => (s ?? "").trim().toLowerCase();
const extra = (n: unknown) => (typeof n === "number" && n > 0 ? Math.trunc(n) : 0);

/**
 * Venir à une cérémonie sur deux, c'est venir. Les accompagnants sont les mêmes
 * personnes d'une cérémonie à l'autre : on garde le plus grand nombre, sans
 * additionner.
 */
function fromAnswers(answers: { yes: boolean; plus: number }[]): GuestReply {
  const yes = answers.filter((a) => a.yes);
  if (yes.length > 0)
    return { status: "confirmed", heads: 1 + Math.max(...yes.map((a) => a.plus)) };
  return { status: answers.length > 0 ? "declined" : "pending", heads: 0 };
}

const fromLines = (lines: ReplyLine[]) =>
  fromAnswers(lines.map((l) => ({ yes: l.attending, plus: extra(l.companions) })));

function fromCard(card: unknown): GuestReply {
  if (!Array.isArray(card)) return fromAnswers([]);
  const answers = card.flatMap((c: { status?: unknown; plusOnes?: unknown } | null) =>
    c?.status === "confirmé" || c?.status === "décliné"
      ? [{ yes: c.status === "confirmé", plus: extra(c.plusOnes) }]
      : [],
  );
  return fromAnswers(answers);
}

export function tallyReplies<L extends ReplyLine>(guests: ReplyGuest[], lines: L[]): ReplyTally<L> {
  const ids = new Set(guests.map((g) => g.id));
  const linked = new Map<string, L[]>();
  const named = new Map<string, L[]>();
  const push = (map: Map<string, L[]>, key: string, l: L) => {
    const list = map.get(key);
    if (list) list.push(l);
    else map.set(key, [l]);
  };
  for (const l of lines) {
    if (l.guestId && ids.has(l.guestId)) push(linked, l.guestId, l);
    else push(named, norm(l.guestName), l);
  }

  const out: ReplyTally<L> = {
    byGuest: new Map(),
    unlisted: [],
    confirmed: 0,
    confirmedHeads: 0,
    declined: 0,
    pending: 0,
  };
  const count = (r: GuestReply) => {
    out[r.status]++;
    out.confirmedHeads += r.heads;
  };

  const claimed = new Set<string>();
  for (const g of guests) {
    // Le lien vers la fiche d'abord ; le nom seulement pour une ligne sans lien.
    let own = linked.get(g.id);
    const key = norm(g.name);
    if (!own && named.has(key) && !claimed.has(key)) {
      own = named.get(key);
    }
    claimed.add(key);
    const reply = own ? fromLines(own) : fromCard(g.rsvps);
    out.byGuest.set(g.id, reply);
    count(reply);
  }

  // Le reste : une personne par nom et téléphone, quel que soit le nombre de
  // cérémonies. Une ligne au nom d'un invité est la sienne, pas une personne de plus.
  const others = new Map<string, L[]>();
  for (const [key, list] of named) {
    if (claimed.has(key)) continue;
    for (const l of list) push(others, `${key}|${(l.guestPhone ?? "").replace(/\s/g, "")}`, l);
  }
  for (const list of others.values()) {
    const reply = fromLines(list);
    out.unlisted.push({ name: list[0].guestName.trim(), lines: list, ...reply });
    count(reply);
  }
  return out;
}
