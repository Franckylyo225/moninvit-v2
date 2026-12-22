import { sql } from "drizzle-orm";
import { db } from "@/db/index.server";

/** Statistiques du journal d'envoi pour la page E-mails du back-office. */
export async function readEmailStats(days: number) {
  const [byTemplate, daily, totals, recent] = await Promise.all([
    db.execute(sql`
      select template_name as template,
             count(*) filter (where created_at >= now() - make_interval(days => ${days}))::int as sent_period,
             count(*) filter (where status = 'sent' and created_at >= now() - make_interval(days => ${days}))::int as ok_period,
             count(*) filter (where status in ('failed','bounced','rejected','complained','suppressed')
                              and created_at >= now() - make_interval(days => ${days}))::int as ko_period,
             count(*)::int as sent_all,
             max(created_at) as last_at
        from email_send_log
       group by template_name
       order by max(created_at) desc`),
    db.execute(sql`
      select d::date as day,
             count(l.id) filter (where l.status = 'sent')::int as ok,
             count(l.id) filter (where l.status in ('failed','bounced','rejected','complained','suppressed'))::int as ko,
             count(l.id) filter (where l.status = 'pending')::int as pending
        from generate_series((now() - make_interval(days => ${days - 1}))::date, now()::date, interval '1 day') d
        left join email_send_log l on l.created_at::date = d::date
       group by d order by d`),
    db.execute(sql`
      select count(*) filter (where created_at >= now() - make_interval(days => ${days}))::int as sent,
             count(*) filter (where status = 'sent' and created_at >= now() - make_interval(days => ${days}))::int as ok,
             count(*) filter (where status in ('failed','bounced','rejected','complained','suppressed')
                              and created_at >= now() - make_interval(days => ${days}))::int as ko,
             count(*) filter (where status = 'pending' and created_at >= now() - make_interval(days => ${days}))::int as pending,
             count(*) filter (where status = 'bounced')::int as bounced_all,
             count(*) filter (where created_at >= now() - make_interval(days => ${days * 2})
                              and created_at < now() - make_interval(days => ${days}))::int as sent_prev
        from email_send_log`),
    db.execute(sql`
      select id, template_name as template, recipient_email as email, status, error_message as error, created_at
        from email_send_log
       order by created_at desc
       limit 40`),
  ]);
  return {
    byTemplate: byTemplate as unknown as {
      template: string;
      sent_period: number;
      ok_period: number;
      ko_period: number;
      sent_all: number;
      last_at: string | null;
    }[],
    daily: daily as unknown as { day: string; ok: number; ko: number; pending: number }[],
    totals: (totals as unknown as { sent: number; ok: number; ko: number; pending: number; bounced_all: number; sent_prev: number }[])[0],
    recent: recent as unknown as { id: string; template: string; email: string; status: string; error: string | null; created_at: string }[],
  };
}
