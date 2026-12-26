/*
 * Le contenu du résumé du soir : qui a répondu, qui a écrit, et les totaux.
 * Sans base ni envoi, pour que les règles se vérifient seules.
 */
import { tallyReplies, type ReplyGuest, type ReplyLine } from "@/lib/replies";

export interface SummaryGuest extends ReplyGuest {
  /** A répondu par son lien personnel pendant la période. */
  isNew: boolean;
}

export interface SummaryLine extends ReplyLine {
  isNew: boolean;
  message: string | null;
}

export interface SummaryWord {
  authorName: string;
  message: string;
  isPrivate: boolean;
  isApproved: boolean;
}

export interface SummaryContent {
  replies: { name: string; coming: boolean; heads: number; message: string | null }[];
  moreReplies: number;
  newReplies: number;
  words: { name: string; message: string | null; state: "public" | "pending" | "private" }[];
  moreWords: number;
  newWords: number;
  totals: { confirmed: number; heads: number; declined: number; pending: number };
}

/** Au-delà, l'e-mail devient une liste : le reste se lit dans l'application. */
const MAX_REPLIES = 10;
const MAX_WORDS = 5;

const norm = (s: string) => s.trim().toLowerCase();

function excerpt(text: string | null, max = 160): string | null {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return null;
  const chars = Array.from(clean);
  return chars.length > max ? `${chars.slice(0, max).join("").trimEnd()}…` : clean;
}

/** Le résumé de la période, ou `null` s'il ne s'est rien passé. */
export function buildDailySummary(
  guests: SummaryGuest[],
  lines: SummaryLine[],
  words: SummaryWord[],
): SummaryContent | null {
  const tally = tallyReplies(guests, lines);
  const fresh = lines.filter((l) => l.isNew);

  // Chaque personne une fois, quel que soit le nombre de cérémonies.
  const ids = new Set(guests.map((g) => g.id));
  const byId = new Map<string, SummaryLine[]>();
  const byName = new Map<string, SummaryLine[]>();
  for (const l of fresh) {
    const linked = l.guestId !== null && ids.has(l.guestId);
    const map = linked ? byId : byName;
    const key = linked ? (l.guestId as string) : norm(l.guestName);
    map.set(key, [...(map.get(key) ?? []), l]);
  }

  const replies: SummaryContent["replies"] = [];
  const add = (
    name: string,
    reply: { status: string; heads: number } | undefined,
    own: SummaryLine[],
  ) => {
    if (!reply || reply.status === "pending") return;
    replies.push({
      name: name.trim() || "Un invité",
      coming: reply.status === "confirmed",
      heads: reply.heads,
      message: excerpt(own.find((l) => l.message?.trim())?.message ?? null),
    });
  };
  const seen = new Set<string>();
  for (const g of guests) {
    const key = norm(g.name);
    // Une ligne sans lien va au premier invité de ce nom, comme dans le comptage.
    const own = byId.get(g.id) ?? (seen.has(key) ? [] : (byName.get(key) ?? []));
    seen.add(key);
    if (g.isNew || own.length) add(g.name, tally.byGuest.get(g.id), own);
  }
  for (const u of tally.unlisted) {
    const own = u.lines.filter((l) => l.isNew);
    if (own.length) add(u.name, u, own);
  }

  if (!replies.length && !words.length) return null;

  return {
    replies: replies.slice(0, MAX_REPLIES),
    moreReplies: Math.max(0, replies.length - MAX_REPLIES),
    newReplies: replies.length,
    words: words.slice(0, MAX_WORDS).map((w) => ({
      name: w.authorName.trim() || "Un invité",
      // Un mot privé se lit dans l'application, pas dans une boîte mail.
      message: w.isPrivate ? null : excerpt(w.message),
      state: w.isPrivate ? "private" : w.isApproved ? "public" : "pending",
    })),
    moreWords: Math.max(0, words.length - MAX_WORDS),
    newWords: words.length,
    totals: {
      confirmed: tally.confirmed,
      heads: tally.confirmedHeads,
      declined: tally.declined,
      pending: tally.pending,
    },
  };
}
