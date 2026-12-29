import { sql } from "drizzle-orm";
import { db } from "@/db/index.server";

/**
 * Chiffres de la vue d'ensemble du back-office (maquette A01), sur les
 * `days` derniers jours et la période précédente de même durée.
 *
 * Tout vient de la base : paiements réussis, pages publiées, comptes créés.
 * L'audience du site n'est pas mesurée : rien ici ne l'invente.
 */

type Row = Record<string, unknown>;
const rows = async <T extends Row>(q: ReturnType<typeof sql>) =>
  (await db.execute(q)) as unknown as T[];
const num = (v: unknown) => (v == null ? 0 : Number(v));

/** Un point par jour, jours vides compris, sur [debut, fin]. */
async function dailySeries(
  source: "paid" | "published" | "signups",
  from: string,
  days: number,
): Promise<number[]> {
  const inner =
    source === "paid"
      ? sql`select coalesce(confirmed_at, created_at) as t, amount_fcfa::numeric as v from payments where status = 'success'`
      : source === "published"
        ? sql`select published_at as t, 1::numeric as v from events where is_published and published_at is not null`
        : sql`select created_at as t, 1::numeric as v from auth.users`;
  const r = await rows<{ v: number }>(sql`
    with d as (
      select generate_series(date_trunc('day', ${from}::timestamptz), date_trunc('day', ${from}::timestamptz) + (${days - 1} || ' days')::interval, interval '1 day') as day
    ), s as (${inner})
    select coalesce(sum(s.v), 0) as v
    from d left join s on date_trunc('day', s.t) = d.day
    group by d.day order by d.day
  `);
  return r.map((x) => num(x.v));
}

export async function readOverview(days: number) {
  const now = Date.now();
  const DAY = 86_400_000;
  const startCur = new Date(now - (days - 1) * DAY);
  startCur.setUTCHours(0, 0, 0, 0);
  const startPrev = new Date(startCur.getTime() - days * DAY);
  const cur = startCur.toISOString();
  const prev = startPrev.toISOString();

  const [paid, paidPrev, pub, pubPrev, sign, signPrev] = await Promise.all([
    dailySeries("paid", cur, days),
    dailySeries("paid", prev, days),
    dailySeries("published", cur, days),
    dailySeries("published", prev, days),
    dailySeries("signups", cur, days),
    dailySeries("signups", prev, days),
  ]);

  const [counts] = await rows<Row>(sql`
    select
      (select count(*) from payments where status = 'success' and coalesce(confirmed_at, created_at) >= ${cur}) as pay_n,
      (select count(*) from payments where status = 'success' and coalesce(confirmed_at, created_at) >= ${prev} and coalesce(confirmed_at, created_at) < ${cur}) as pay_n_prev,
      (select count(*) from events where is_published and published_at >= ${cur} and tier = 'premium') as prem,
      (select count(*) from events where is_published and published_at >= ${prev} and published_at < ${cur} and tier = 'premium') as prem_prev,
      (select count(*) from events where created_at >= ${cur}) as drafts
  `);

  const funnel = {
    signups: sign.reduce((a, b) => a + b, 0),
    drafts: num(counts.drafts),
    published: pub.reduce((a, b) => a + b, 0),
    premium: num(counts.prem),
  };

  const byFamily = await rows<{ family: string; v: number }>(sql`
    select coalesce(e.family::text, 'autres') as family, sum(p.amount_fcfa) as v
    from payments p left join events e on e.id = p.event_id
    where p.status = 'success' and coalesce(p.confirmed_at, p.created_at) >= ${cur}
    group by 1 order by 2 desc
  `);

  const latest = await rows<Row>(sql`
    select id, partner1_name, partner2_name, family::text as family, tier::text as tier, published_at
    from events where is_published and published_at is not null
    order by published_at desc limit 6
  `);

  const [watch] = await rows<Row>(sql`
    select
      (select count(*) from payments where status = 'pending' and created_at >= now() - interval '7 days') as pending7,
      (select count(*) from payments where status = 'success' and created_at >= now() - interval '7 days') as success7,
      (select count(*) from events where not is_published and updated_at < now() - interval '14 days'
         and event_date between current_date and current_date + 60) as dormant,
      (select count(*) from support_tickets where status <> 'resolved' and status <> 'closed') as tickets,
      (select count(*) from profiles where deletion_requested_at is not null) as deletions,
      (select count(*) from profiles where deletion_requested_at < now() - interval '30 days') as deletions_late
  `);

  const [today] = await rows<Row>(sql`
    select
      (select count(*) from rsvps where created_at >= date_trunc('day', now())) as rsvps,
      (select count(*) from guests where created_at >= date_trunc('day', now())) as guests,
      (select count(*) from events where is_published and published_at >= date_trunc('day', now())) as published,
      (select count(distinct owner_id) from events where updated_at >= date_trunc('day', now())) as active_owners
  `);

  const heat = await rows<{ dow: number; slot: number; n: number }>(sql`
    select extract(isodow from published_at)::int as dow, (extract(hour from published_at)::int / 2) as slot, count(*) as n
    from events where is_published and published_at >= now() - interval '90 days'
    group by 1, 2
  `);
  const heatmap = Array.from({ length: 7 }, () => Array(12).fill(0) as number[]);
  for (const h of heat) heatmap[num(h.dow) - 1][num(h.slot)] = num(h.n);

  const [month] = await rows<Row>(sql`
    select coalesce(sum(amount_fcfa), 0) as v,
      extract(day from now())::int as elapsed,
      extract(day from (date_trunc('month', now()) + interval '1 month - 1 day'))::int as total
    from payments where status = 'success' and coalesce(confirmed_at, created_at) >= date_trunc('month', now())
  `);

  const labels = Array.from({ length: days }, (_, i) =>
    new Date(startCur.getTime() + i * DAY).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
  );

  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  return {
    days,
    labels,
    paid,
    paidPrev,
    pub,
    sign,
    totals: {
      paid: sum(paid),
      paidPrev: sum(paidPrev),
      published: sum(pub),
      publishedPrev: sum(pubPrev),
      signups: sum(sign),
      signupsPrev: sum(signPrev),
      payN: num(counts.pay_n),
      payNPrev: num(counts.pay_n_prev),
      premium: num(counts.prem),
      premiumPrev: num(counts.prem_prev),
    },
    funnel,
    byFamily: byFamily.map((f) => ({ family: f.family, value: num(f.v) })),
    latest: latest.map((e) => ({
      id: String(e.id),
      names: [e.partner1_name, e.partner2_name].filter(Boolean).join(" & ") || "Sans nom",
      family: String(e.family ?? "autres"),
      tier: e.tier ? String(e.tier) : null,
      publishedAt: String(e.published_at),
    })),
    watch: {
      pending7: num(watch.pending7),
      success7: num(watch.success7),
      dormant: num(watch.dormant),
      tickets: num(watch.tickets),
      deletions: num(watch.deletions),
      deletionsLate: num(watch.deletions_late),
    },
    today: {
      rsvps: num(today.rsvps),
      guests: num(today.guests),
      published: num(today.published),
      activeOwners: num(today.active_owners),
    },
    heatmap,
    month: { paid: num(month.v), elapsed: num(month.elapsed), total: num(month.total) },
  };
}

export type Overview = Awaited<ReturnType<typeof readOverview>>;
