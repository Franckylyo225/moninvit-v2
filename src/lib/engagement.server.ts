// Chiffres de la page Admin > Engagement des invités.
//
// Server-only. Les réponses se comptent par personne, avec la même règle que le
// tableau de bord des organisateurs (`tallyReplies`) : les chiffres concordent.

import { sql } from "drizzle-orm";
import { db } from "@/db/index.server";
import { tallyReplies } from "@/lib/replies";

type Row = Record<string, unknown>;
const num = (v: unknown) => Number(v ?? 0);
const DAY = 86_400_000;
const rows = async (q: ReturnType<typeof sql>) => (await db.execute(q)) as unknown as Row[];
const day = (v: unknown) => new Date(String(v)).toISOString().slice(0, 10);
const norm = (s: unknown) =>
  String(s ?? "")
    .trim()
    .toLowerCase();

/** Jours entre la réponse et la fête, du plus tôt au plus tard. */
export const LEAD = ["60+", "30-60", "14-30", "7-14", "0-7", "after"] as const;
const leadOf = (days: number) =>
  days < 0 ? 5 : days < 7 ? 4 : days < 14 ? 3 : days < 30 ? 2 : days < 60 ? 1 : 0;

export async function readEngagement(days: number) {
  const start = new Date(Date.now() - (days - 1) * DAY);
  start.setUTCHours(0, 0, 0, 0);
  const from = start.toISOString().slice(0, 10);
  const prevFrom = new Date(start.getTime() - days * DAY).toISOString().slice(0, 10);

  const [views, [viewsPrev], events, guests, lines, [features], [arrivals]] = await Promise.all([
    rows(
      sql`select created_at::date::text as day, count(*)::int as n from page_views where created_at >= ${from}::date group by 1`,
    ),
    rows(sql`
      select count(*) filter (where created_at >= ${prevFrom}::date and created_at < ${from}::date)::int as n,
        min(created_at)::date::text as since
      from page_views`),
    rows(
      sql`select id, family::text as family, event_date::text as event_date from events where published_at is not null`,
    ),
    rows(sql`
      select g.id, g.event_id, g.name, g.rsvps, g.responded_at, g.arrived_at
      from guests g join events e on e.id = g.event_id where e.published_at is not null`),
    rows(sql`
      select r.event_id, r.guest_id, r.guest_name, r.guest_phone, r.attending, r.companions, r.created_at
      from rsvps r join events e on e.id = r.event_id where e.published_at is not null`),
    rows(sql`
      select count(*)::int as pages,
        count(*) filter (where e.rsvp_enabled)::int as rsvp,
        count(*) filter (where exists (select 1 from ceremonies c where c.event_id = e.id and nullif(c.time_start, '') is not null))::int as programme,
        count(*) filter (where exists (select 1 from ceremonies c where c.event_id = e.id and coalesce(nullif(trim(c.venue), ''), nullif(c.maps_url, '')) is not null))::int as carte,
        count(*) filter (where e.story_enabled and (nullif(e.story_body, '') is not null or exists (select 1 from story_steps s where s.event_id = e.id)))::int as histoire,
        count(*) filter (where e.gallery_enabled and cardinality(e.gallery_images) > 0)::int as galerie,
        count(*) filter (where e.music_enabled)::int as musique,
        count(*) filter (where e.dress_code_enabled)::int as tenue,
        count(*) filter (where e.registry_enabled)::int as cadeaux,
        count(*) filter (where e.has_guestbook)::int as livre,
        count(*) filter (where exists (select 1 from seating_tables t where t.event_id = e.id))::int as tables,
        (select count(*) from guestbook_messages m join events x on x.id = m.event_id where x.is_published)::int as messages,
        (select count(*) from guests g join events x on x.id = g.event_id where x.is_published and g.table_id is not null)::int as places
      from events e where e.is_published`),
    rows(sql`
      select count(*)::int as guests, count(distinct event_id)::int as events
      from guests where arrived_at >= ${from}::date`),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const inWeek = new Date(Date.now() + 6 * DAY).toISOString().slice(0, 10);
  const group = (list: Row[]) => {
    const map = new Map<string, Row[]>();
    for (const r of list) {
      const key = String(r.event_id);
      const own = map.get(key);
      if (own) own.push(r);
      else map.set(key, [r]);
    }
    return map;
  };
  const guestsOf = group(guests);
  const linesOf = group(lines);

  const index = new Map<string, number>();
  for (let i = 0; i < days; i++)
    index.set(new Date(start.getTime() + i * DAY).toISOString().slice(0, 10), i);
  const opens = new Array<number>(days).fill(0);
  for (const v of views) {
    const i = index.get(String(v.day));
    if (i != null) opens[i] = num(v.n);
  }

  const replies = new Array<number>(days).fill(0);
  const lead = new Array<number>(LEAD.length).fill(0);
  const got = { confirmed: 0, declined: 0 };
  const gotPrev = { confirmed: 0, declined: 0 };
  const lists = { guests: 0, answered: 0, confirmed: 0, declined: 0 };
  const families = new Map<string, { guests: number; answered: number }>();
  const door = { confirmed: 0, arrived: 0, events: 0 };
  const week = { events: 0, heads: 0 };

  for (const e of events) {
    const id = String(e.id);
    const date = e.event_date ? String(e.event_date) : null;
    const own = guestsOf.get(id) ?? [];
    const ownLines = (linesOf.get(id) ?? []).map((l) => ({
      guestId: l.guest_id ? String(l.guest_id) : null,
      guestName: String(l.guest_name ?? ""),
      guestPhone: l.guest_phone ? String(l.guest_phone) : null,
      attending: l.attending === true,
      companions: num(l.companions),
      at: day(l.created_at),
    }));
    const t = tallyReplies(
      own.map((g) => ({ id: String(g.id), name: String(g.name ?? ""), rsvps: g.rsvps })),
      ownLines,
    );

    // Une personne répond une fois : sa première réponse, quel que soit le nombre d'étapes.
    const first = new Map<string, string>();
    const note = (key: string, at: string) => {
      const known = first.get(key);
      if (!known || at < known) first.set(key, at);
    };
    for (const l of ownLines) note(l.guestId ?? `nom:${norm(l.guestName)}`, l.at);
    const seen = (status: string, at: string | null | undefined) => {
      if (!at || status === "pending") return;
      const key = status as "confirmed" | "declined";
      if (at >= prevFrom && at < from) gotPrev[key]++;
      const i = index.get(at);
      if (i == null) return;
      got[key]++;
      replies[i]++;
      if (date) lead[leadOf(Math.round((Date.parse(date) - Date.parse(at)) / DAY))]++;
    };
    for (const g of own) {
      const reply = t.byGuest.get(String(g.id));
      const at =
        first.get(String(g.id)) ??
        first.get(`nom:${norm(g.name)}`) ??
        (g.responded_at ? day(g.responded_at) : null);
      seen(reply?.status ?? "pending", at);
    }
    for (const u of t.unlisted) {
      seen(
        u.status,
        u.lines.reduce((a, l) => (l.at < a ? l.at : a), u.lines[0].at),
      );
    }

    if (date && date >= today && date <= inWeek) {
      week.events++;
      week.heads += t.confirmedHeads;
    }
    // Les listes qui comptent : fêtes à venir, ou passées pendant la période.
    if (date && date < from) continue;
    if (own.length) {
      const listed = [...t.byGuest.values()];
      const yes = listed.filter((r) => r.status === "confirmed").length;
      const no = listed.filter((r) => r.status === "declined").length;
      lists.guests += own.length;
      lists.confirmed += yes;
      lists.declined += no;
      lists.answered += yes + no;
      const f = families.get(String(e.family)) ?? { guests: 0, answered: 0 };
      f.guests += own.length;
      f.answered += yes + no;
      families.set(String(e.family), f);
      const arrived = own.filter((g) => g.arrived_at).length;
      if (arrived && date && date <= today) {
        door.events++;
        door.arrived += arrived;
        door.confirmed += own.filter(
          (g) => g.arrived_at || t.byGuest.get(String(g.id))?.status === "confirmed",
        ).length;
      }
    }
  }

  const since = viewsPrev?.since ? String(viewsPrev.since) : null;
  return {
    days,
    from,
    opens,
    /** Pas de comparaison avec une période où les visites n'étaient pas comptées. */
    opensPrev: since && since <= prevFrom ? num(viewsPrev?.n) : null,
    opensSince: since,
    replies,
    got,
    gotPrev,
    lead,
    lists,
    families: [...families.entries()].map(([family, f]) => ({ family, ...f })),
    door,
    week,
    arrivals: { guests: num(arrivals?.guests), events: num(arrivals?.events) },
    pages: num(features?.pages),
    features: Object.fromEntries(
      Object.entries(features ?? {})
        .filter(([k]) => k !== "pages")
        .map(([k, v]) => [k, num(v)]),
    ) as Record<string, number>,
  };
}
