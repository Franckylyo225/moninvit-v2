// Chiffres de la page Admin > Cohortes et fidélité.
//
// Server-only. Une ligne par compte, puis tout se calcule par mois d'inscription.
// L'activité mois par mois n'est pas enregistrée : on connaît la dernière date
// d'activité, donc « encore active au mois n, ou plus tard », jamais le détail.

import { sql } from "drizzle-orm";
import { db } from "@/db/index.server";

const num = (v: unknown) => Number(v ?? 0);
const DAY = 86_400_000;
/** En dessous, un second événement est le plus souvent un essai ou une copie. */
export const RETURN_DAYS = 30;
const MAX_MONTHS = 12;

/** Abidjan vit à l'heure UTC : le mois du serveur est celui des clientes. */
const monthOf = (d: string | Date) => {
  const x = new Date(d);
  return x.getUTCFullYear() * 12 + x.getUTCMonth();
};
const monthKey = (m: number) => `${Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, "0")}`;

export interface AccountFacts {
  createdAt: string;
  lastActive: string | null;
  events: { createdAt: string; publishedAt: string | null; family: string }[];
  payments: { at: string; amount: number }[];
}

export interface Cohort {
  month: string;
  accounts: number;
  /** Une valeur par mois écoulé, mois d'inscription compris. */
  active: number[];
  published: number[];
  paid: number[];
  /** Encaissé depuis l'inscription, en francs. */
  revenue: number[];
}

const median = (list: number[]) => {
  if (!list.length) return null;
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export function buildCohorts(all: AccountFacts[], months: number | null, now = new Date()) {
  const current = monthOf(now);
  const oldest = months ? current - months + 1 : -Infinity;
  const accounts = all.filter((a) => {
    const m = monthOf(a.createdAt);
    return m >= oldest && m <= current;
  });

  const byMonth = new Map<number, AccountFacts[]>();
  for (const a of accounts) {
    const m = monthOf(a.createdAt);
    byMonth.set(m, [...(byMonth.get(m) ?? []), a]);
  }
  const cohorts: Cohort[] = [...byMonth.entries()]
    .sort(([a], [b]) => a - b)
    .map(([m, list]) => {
      const span = Array.from({ length: Math.min(MAX_MONTHS, current - m + 1) }, (_, i) => m + i);
      const count = (test: (a: AccountFacts, until: number) => boolean) =>
        span.map((until) => list.filter((a) => test(a, until)).length);
      return {
        month: monthKey(m),
        accounts: list.length,
        active: count(
          (a, until) => until === m || (!!a.lastActive && monthOf(a.lastActive) >= until),
        ),
        published: count((a, until) =>
          a.events.some((e) => !!e.publishedAt && monthOf(e.publishedAt) <= until),
        ),
        paid: count((a, until) => a.payments.some((p) => monthOf(p.at) <= until)),
        revenue: span.map((until) =>
          list.reduce(
            (s, a) =>
              s + a.payments.reduce((t, p) => t + (monthOf(p.at) <= until ? p.amount : 0), 0),
            0,
          ),
        ),
      };
    });

  // Un retour : un événement créé bien après le premier, pas un essai du même jour.
  const withEvent = accounts.filter((a) => a.events.length > 0);
  const returns = withEvent.flatMap((a) => {
    const list = [...a.events].sort((x, y) => x.createdAt.localeCompare(y.createdAt));
    const first = list[0];
    const gap = (e: { createdAt: string }) =>
      (Date.parse(e.createdAt) - Date.parse(first.createdAt)) / DAY;
    const next = list.find((e) => gap(e) >= RETURN_DAYS);
    return next ? [{ from: first.family, to: next.family, days: gap(next) }] : [];
  });
  const firstFamily = new Map<string, number>();
  for (const a of withEvent) {
    const f = a.events.reduce((x, y) => (y.createdAt < x.createdAt ? y : x)).family;
    firstFamily.set(f, (firstFamily.get(f) ?? 0) + 1);
  }
  const pairs = new Map<string, { from: string; to: string; n: number }>();
  for (const r of returns) {
    const key = `${r.from}>${r.to}`;
    const p = pairs.get(key) ?? { from: r.from, to: r.to, n: 0 };
    p.n++;
    pairs.set(key, p);
  }

  const publishers = accounts.filter((a) => a.events.some((e) => e.publishedAt));
  const payers = accounts.filter((a) => a.payments.length > 0);
  const companies = accounts.filter((a) => a.events.some((e) => e.family === "entreprise"));
  const size = (test: (n: number) => boolean) =>
    accounts.filter((a) => test(a.events.length)).length;

  return {
    cohorts,
    accounts: accounts.length,
    withEvent: withEvent.length,
    returned: returns.length,
    returnDelay: median(returns.map((r) => r.days)),
    publishers: publishers.length,
    publishedTwice: publishers.filter((a) => a.events.filter((e) => e.publishedAt).length > 1)
      .length,
    payers: payers.length,
    revenue: payers.reduce((s, a) => s + a.payments.reduce((t, p) => t + p.amount, 0), 0),
    companies: companies.length,
    companiesAgain: companies.filter(
      (a) => a.events.filter((e) => e.family === "entreprise").length > 1,
    ).length,
    next: [...pairs.values()]
      .map((p) => ({ ...p, of: firstFamily.get(p.from) ?? 0 }))
      .sort((a, b) => b.n - a.n)
      .slice(0, 6),
    sizes: {
      none: size((n) => n === 0),
      one: size((n) => n === 1),
      two: size((n) => n === 2),
      more: size((n) => n > 2),
    },
  };
}

export async function readCohorts(months: number | null) {
  const [users, [idle]] = await Promise.all([
    db.execute(sql`
      select u.created_at,
        greatest(u.last_sign_in_at,
          (select max(greatest(e.created_at, e.updated_at, e.published_at)) from events e where e.owner_id = u.id),
          (select max(coalesce(p.confirmed_at, p.created_at)) from payments p where p.user_id = u.id and p.status = 'success')
        ) as last_active,
        coalesce((select json_agg(json_build_object(
          'createdAt', e.created_at, 'publishedAt', e.published_at, 'family', e.family))
          from events e where e.owner_id = u.id), '[]') as events,
        coalesce((select json_agg(json_build_object(
          'at', coalesce(p.confirmed_at, p.created_at), 'amount', p.amount_fcfa))
          from payments p where p.user_id = u.id and p.status = 'success'), '[]') as payments
      from auth.users u
      where u.created_at is not null`) as unknown as Promise<Record<string, unknown>[]>,
    // Fête passée, et rien de nouveau depuis : tous comptes confondus.
    db.execute(sql`
      select count(distinct e.owner_id)::int as n
      from events e join auth.users u on u.id = e.owner_id
      where e.published_at is not null and e.event_date < current_date and e.family <> 'hommage'
        and not exists (select 1 from events f where f.owner_id = e.owner_id
          and (f.created_at::date > e.event_date or f.event_date >= current_date))`) as unknown as Promise<
      Record<string, unknown>[]
    >,
  ]);
  const facts = users.map((r) => ({
    createdAt: new Date(String(r.created_at)).toISOString(),
    lastActive: r.last_active ? new Date(String(r.last_active)).toISOString() : null,
    events: (r.events as AccountFacts["events"]).map((e) => ({
      ...e,
      createdAt: new Date(e.createdAt).toISOString(),
    })),
    payments: r.payments as AccountFacts["payments"],
  }));
  return { ...buildCohorts(facts, months), idle: num(idle?.n) };
}
