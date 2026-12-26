/*
 * Résumé du soir : un e-mail par événement Premium en ligne, seulement s'il y a
 * du nouveau. Appelé par la planification de l'hébergeur (voir vercel.json).
 *
 * Deux passages par soir : le second rattrape un envoi manqué. La ligne
 * (event_id, day) de `daily_summaries` garantit un seul e-mail par jour.
 */
import { sql } from "drizzle-orm";
import { db } from "@/db/index.server";
import {
  buildDailySummary,
  type SummaryGuest,
  type SummaryLine,
  type SummaryWord,
} from "@/lib/daily-summary";
import { eventName, pageFamily } from "@/lib/event-family";
import { familyCopy } from "@/lib/family-copy";
import { ResendSendError } from "@/lib/email-resend.server";
import { sendTemplateEmail } from "@/lib/email-templates/send-email";

/** Un soir manqué se rattrape le lendemain ; au-delà, ce n'est plus du nouveau. */
const LOOKBACK = "48 hours";
/** Une réponse encore en cours d'écriture attend le résumé suivant. */
const SETTLE = "1 minute";
/** Un envoi interrompu (fonction coupée) redevient libre après ce délai. */
const STALE_CLAIM = "10 minutes";
/** Le passage s'arrête avant la limite de l'hébergeur ; le suivant reprend. */
const TIME_BUDGET_MS = 45_000;

interface Due {
  id: string;
  since: string;
  until: string;
}

export interface DailySummaryRun {
  due: number;
  sent: number;
  skipped: number;
  failed: number;
  /** Non traités faute de temps. */
  left: number;
}

/** Les conditions d'envoi, relues au moment de réserver. */
const eligible = sql`
      e.tier = 'premium'
  and e.is_published
  and (e.online_until is null or e.online_until > now())
  and p.daily_summary
  and p.deletion_requested_at is null
  and coalesce(u.email, p.email) is not null
  and not exists (
    select 1 from suppressed_emails x where lower(x.email) = lower(coalesce(u.email, p.email))
  )`;

/** Les événements qui ont du nouveau depuis leur dernier résumé. */
async function dueEvents(): Promise<Due[]> {
  return (await db.execute(sql`
    with candidats as (
      select e.id,
             e.has_guestbook and e.guestbook_notify_email as with_words,
             greatest(
               now() - ${LOOKBACK}::interval,
               (select max(d.until_at) from daily_summaries d
                 where d.event_id = e.id and d.status = 'sent')
             ) as since,
             -- Une reprise garde la période du premier essai : même contenu, même e-mail.
             coalesce(t.until_at, now() - ${SETTLE}::interval) as until
        from events e
        join profiles p on p.id = e.owner_id
        join auth.users u on u.id = e.owner_id
        left join daily_summaries t
          on t.event_id = e.id and t.day = (now() at time zone 'Africa/Abidjan')::date
       where ${eligible}
         and (t.event_id is null
              or t.status = 'failed'
              or (t.status = 'sending' and t.claimed_at < now() - ${STALE_CLAIM}::interval))
    )
    select c.id, c.since::text as since, c.until::text as until
      from candidats c
     where exists (select 1 from rsvps r
                    where r.event_id = c.id and r.created_at > c.since and r.created_at <= c.until)
        or exists (select 1 from guests g
                    where g.event_id = c.id and g.responded_at > c.since and g.responded_at <= c.until)
        or (c.with_words and exists (
              select 1 from guestbook_messages m
               where m.event_id = c.id and m.created_at > c.since and m.created_at <= c.until))
     order by c.since, c.id`)) as unknown as Due[];
}

/** Réserve le résumé du jour ; faux si un autre passage l'a déjà pris. */
async function claim(due: Due): Promise<boolean> {
  const rows = (await db.execute(sql`
    insert into daily_summaries as d (event_id, day, until_at)
    select e.id, (now() at time zone 'Africa/Abidjan')::date, ${due.until}::timestamptz
      from events e
      join profiles p on p.id = e.owner_id
      join auth.users u on u.id = e.owner_id
     where e.id = ${due.id} and ${eligible}
    on conflict (event_id, day) do update
       set status = 'sending', claimed_at = now()
     where d.status = 'failed'
        or (d.status = 'sending' and d.claimed_at < now() - ${STALE_CLAIM}::interval)
    returning d.event_id`)) as unknown as unknown[];
  return rows.length > 0;
}

/** Clôt la réservation du jour, ou la libère quand il n'y avait rien à dire. */
async function settle(eventId: string, status: "sent" | "failed" | "nothing"): Promise<void> {
  const today = sql`event_id = ${eventId} and status = 'sending'
    and day = (select max(day) from daily_summaries where event_id = ${eventId})`;
  await db.execute(
    status === "nothing"
      ? sql`delete from daily_summaries where ${today}`
      : sql`update daily_summaries set status = ${status} where ${today}`,
  );
}

async function load(due: Due) {
  const isNew = (column: ReturnType<typeof sql>) =>
    sql`coalesce(${column} > ${due.since}::timestamptz and ${column} <= ${due.until}::timestamptz, false)`;
  const [events, guests, lines, words] = (await Promise.all([
    db.execute(sql`
      select coalesce(u.email, p.email) as email, e.partner1_name as p1, e.partner2_name as p2,
             e.family, e.theme
        from events e
        join profiles p on p.id = e.owner_id
        join auth.users u on u.id = e.owner_id
       where e.id = ${due.id}`),
    db.execute(sql`
      select id, name, rsvps, ${isNew(sql`responded_at`)} as "isNew"
        from guests where event_id = ${due.id} order by responded_at, created_at, id`),
    db.execute(sql`
      select guest_id as "guestId", guest_name as "guestName", guest_phone as "guestPhone",
             attending, companions, message, ${isNew(sql`created_at`)} as "isNew"
        from rsvps where event_id = ${due.id} order by created_at, id`),
    db.execute(sql`
      select m.author_name as "authorName", m.message, m.is_private as "isPrivate",
             m.is_approved as "isApproved"
        from guestbook_messages m join events e on e.id = m.event_id
       where m.event_id = ${due.id} and e.has_guestbook and e.guestbook_notify_email
         and ${isNew(sql`m.created_at`)}
       order by m.created_at, m.id`),
  ])) as unknown as [
    {
      email: string;
      p1: string | null;
      p2: string | null;
      family: string | null;
      theme: string | null;
    }[],
    SummaryGuest[],
    SummaryLine[],
    SummaryWord[],
  ];
  return { event: events[0], guests, lines, words };
}

/** Envoie, avec un second essai si le service d'e-mail est momentanément indisponible. */
async function deliver(to: string, templateData: Record<string, unknown>, key: string) {
  for (let attempt = 1; ; attempt++) {
    try {
      await sendTemplateEmail("daily-summary", to, { templateData, idempotencyKey: key });
      return;
    } catch (error) {
      const status = error instanceof ResendSendError ? error.status : 0;
      // Même clé, contenu un peu différent : le premier essai était bien parti.
      if (status === 409 && /invalid_idempotent_request/.test((error as ResendSendError).body))
        return;
      const retryable = status === 0 || status === 409 || status === 429 || status >= 500;
      if (!retryable || attempt === 2) throw error;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
}

export async function runDailySummaries(): Promise<DailySummaryRun> {
  const started = Date.now();
  const due = await dueEvents();
  const run: DailySummaryRun = { due: due.length, sent: 0, skipped: 0, failed: 0, left: 0 };

  for (const [i, d] of due.entries()) {
    if (Date.now() - started > TIME_BUDGET_MS) {
      run.left = due.length - i;
      break;
    }
    let claimed = false;
    try {
      claimed = await claim(d);
      if (!claimed) {
        run.skipped++;
        continue;
      }
      const { event, guests, lines, words } = await load(d);
      const content = event ? buildDailySummary(guests, lines, words) : null;
      if (!content) {
        await settle(d.id, "nothing");
        run.skipped++;
        continue;
      }
      const family = pageFamily({ ...event, partner1Name: event.p1, partner2Name: event.p2 });
      const day = d.until.slice(0, 10);
      await deliver(
        event.email,
        {
          ...content,
          eventId: d.id,
          eventLabel: eventName(family, event.p1, event.p2),
          guestbookTitle: familyCopy(family).guestbookTitle,
          email: event.email,
        },
        `daily-summary-${d.id}-${day}`,
      );
      // L'e-mail est parti : à partir d'ici, ne jamais marquer l'envoi comme manqué.
      claimed = false;
      await settle(d.id, "sent");
      run.sent++;
    } catch (error) {
      run.failed++;
      console.error("[résumé du soir] non envoyé", d.id, error);
      if (claimed) await settle(d.id, "failed").catch(() => {});
    }
  }
  if (run.left) console.warn("[résumé du soir] reste à envoyer", run.left);
  return run;
}
