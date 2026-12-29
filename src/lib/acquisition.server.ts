// Acquisition : compteur anonyme de la création sans compte, et chiffres de la
// page Admin > Acquisition.
//
// Server-only. Le compteur n'écrit que des nombres par jour (voir la migration
// 0015) ; tout le reste se lit dans les comptes et les événements.

import { sql } from "drizzle-orm";
import { db } from "@/db/index.server";
import { CREATION_STEPS, type CreationStep } from "@/lib/creation-steps";

/** Une liste fermée : la provenance ne garde jamais une adresse. */
const CHANNELS: [RegExp, string][] = [
  [/(^|\.)(facebook|fb)(\.|$)|^fb$/, "facebook"],
  [/(^|\.)(instagram|ig)(\.|$)|^ig$/, "instagram"],
  [/whatsapp|(^|\.)wa\.me$/, "whatsapp"],
  [/tiktok/, "tiktok"],
  [/youtube|youtu\.be/, "youtube"],
  [/google|bing|duckduckgo|yahoo/, "recherche"],
];
export function channelOf(source: string | null | undefined): string {
  const s = (source ?? "").trim().toLowerCase();
  if (!s) return "";
  return CHANNELS.find(([re]) => re.test(s))?.[1] ?? "autre";
}

/** Ne lève jamais : un comptage manqué ne doit rien bloquer. */
export async function countSteps(
  steps: readonly CreationStep[],
  family: string | null | undefined,
  source: string | null | undefined,
): Promise<void> {
  // Toujours dans l'ordre du parcours : deux comptages simultanés s'attendent
  // au lieu de se bloquer.
  const list = CREATION_STEPS.filter((s) => steps.includes(s));
  if (list.length === 0) return;
  const rows = list.map((s) => sql`(current_date, ${s}, ${family ?? ""}, ${channelOf(source)}, 1)`);
  try {
    await db.execute(sql`
      insert into creation_steps_daily (day, step, family, source, n)
      values ${sql.join(rows, sql`, `)}
      on conflict (day, step, family, source) do update set n = creation_steps_daily.n + 1`);
  } catch (error) {
    console.error("[acquisition] étape non comptée", error);
  }
}

type Row = Record<string, unknown>;
const rows = async (q: ReturnType<typeof sql>) => (await db.execute(q)) as unknown as Row[];
const num = (v: unknown) => (v == null ? 0 : Number(v));
const DAY = 86_400_000;

/** Les comptages, ou `null` tant que la table n'existe pas. */
async function readSteps(from: string) {
  try {
    const [list, [first]] = await Promise.all([
      rows(sql`
        select step, family, source, sum(n)::int as n
        from creation_steps_daily where day >= ${from}::date group by 1, 2, 3`),
      rows(sql`select min(day)::text as day from creation_steps_daily`),
    ]);
    return {
      since: first?.day ? String(first.day) : null,
      list: list.map((r) => ({
        step: String(r.step) as CreationStep,
        family: String(r.family),
        source: String(r.source),
        n: num(r.n),
      })),
    };
  } catch (error) {
    console.error("[acquisition] comptages illisibles", error);
    return null;
  }
}

export async function readAcquisition(days: number) {
  const start = new Date(Date.now() - (days - 1) * DAY);
  start.setUTCHours(0, 0, 0, 0);
  const cur = start.toISOString();
  const prev = new Date(start.getTime() - days * DAY).toISOString();

  const [steps, series, cohorts, [delay]] = await Promise.all([
    readSteps(cur.slice(0, 10)),
    rows(sql`
      with d as (
        select generate_series(${cur}::timestamptz, ${cur}::timestamptz + make_interval(days => ${days - 1}), interval '1 day') as day
      )
      select count(u.id)::int as n
      from d left join auth.users u on u.created_at >= d.day and u.created_at < d.day + interval '1 day'
      group by d.day order by d.day`),
    // Ce que sont devenus les comptes créés sur la période, et sur la précédente.
    rows(sql`
      with e as (
        select owner_id,
          bool_or(onboarding_step >= 4 or published_at is not null) as ready,
          bool_or(published_at is not null) as published,
          bool_or(tier = 'premium') as premium
        from events group by owner_id
      )
      select (u.created_at >= ${cur}) as current,
        count(*)::int as accounts,
        count(u.email_confirmed_at)::int as confirmed,
        count(*) filter (where e.ready)::int as ready,
        count(*) filter (where e.published)::int as published,
        count(*) filter (where e.premium)::int as premium
      from auth.users u left join e on e.owner_id = u.id
      where u.created_at >= ${prev}
      group by 1`),
    // Du premier brouillon à la première mise en ligne.
    rows(sql`
      with p as (
        select extract(epoch from published_at - created_at) / 86400 as d
        from events where published_at >= ${cur} and published_at >= created_at
      )
      select count(*)::int as n,
        percentile_cont(0.5) within group (order by d) as median,
        count(*) filter (where d < 1)::int as day1,
        count(*) filter (where d >= 1 and d < 7)::int as week1,
        count(*) filter (where d >= 7 and d < 30)::int as month1,
        count(*) filter (where d >= 30)::int as later
      from p`),
  ]);

  const cohort = (current: boolean) => {
    const r = cohorts.find((c) => c.current === current);
    return {
      accounts: num(r?.accounts),
      confirmed: num(r?.confirmed),
      ready: num(r?.ready),
      published: num(r?.published),
      premium: num(r?.premium),
    };
  };

  return {
    days,
    from: cur.slice(0, 10),
    steps,
    signups: series.map((r) => num(r.n)),
    cohort: cohort(true),
    cohortPrev: cohort(false),
    delay: {
      n: num(delay?.n),
      median: delay?.median == null ? null : Number(delay.median),
      day1: num(delay?.day1),
      week1: num(delay?.week1),
      month1: num(delay?.month1),
      later: num(delay?.later),
    },
  };
}
