/**
 * Moteur d'emails automatiques pilotés par l'avancement de l'utilisateur.
 *
 * Les règles de déclenchement sont fixes ici ; le délai, l'objet, le corps et
 * le bouton de chaque email sont stockés en base (table email_automations) et
 * modifiables depuis l'admin sans redéploiement.
 */
import { SITE_ORIGIN } from "@/lib/site-origin";
import { and, asc, eq, gte, isNull, lt, lte, sql } from "drizzle-orm";
import { db, qualified, schema } from "@/db/index.server";
import { sendResendEmail } from "@/lib/email-resend.server";
import { getServiceRoleKey, getSupabaseUrl } from "@/lib/server-credentials.server";
import { renderShellHtml } from "@/lib/email-templates/_layout";
import { brand as EMAIL_BRAND, fonts as EMAIL_FONTS } from "@/lib/email-templates/_brand";

const SITE_NAME = "MonInvit.com";
const FROM_DOMAIN = "moninvit.com";
const LOGO_URL = `${SITE_ORIGIN}/media/a53d13c7-logo-moninvit.png`;

export interface Automation {
  id: string;
  trigger_key: string;
  name: string;
  description: string | null;
  phase: string;
  delay_value: number;
  delay_unit: "minutes" | "hours" | "days";
  subject: string;
  body_html: string;
  cta_label: string | null;
  cta_url_pattern: string | null;
  is_active: boolean;
  max_sends_per_user: number;
  sort_order: number;
  updated_at: string;
}

export interface Candidate {
  user_id: string | null;
  event_id: string | null;
  email: string;
  first_name: string;
  partner1_name?: string;
  partner2_name?: string;
  slug?: string;
}

const {
  profiles: tProfiles,
  events: tWeddings,
  payments: tPayments,
  rsvps: tRsvps,
  emailAutomations: tAutomations,
  emailAutomationLog: tLog,
} = schema;

export function renderAutomationEmail(
  automation: Automation,
  vars: Record<string, string>,
): string {
  const ctaUrl = vars["cta_url"] ?? "";
  const ctaBlock =
    automation.cta_label && ctaUrl
      ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 26px"><tr><td align="center" bgcolor="${EMAIL_BRAND.primary}" style="border-radius:999px"><a href="${ctaUrl}" style="display:inline-block;padding:15px 32px;font-family:${EMAIL_FONTS.sans};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;line-height:1.2">${escapeHtml(
          automation.cta_label,
        )}</a></td></tr></table>`
      : "";

  const inner = substituteHtml(automation.body_html, { ...vars, cta: ctaBlock });

  // Same envelope as the React templates: one brand, one footer, one set of
  // fonts that inboxes actually have.
  return renderShellHtml({
    contentHtml: inner,
    // The subject still holds its {placeholders} here; the inbox preview line
    // would show them raw.
    preheader: escapeHtml(substitute(automation.subject, vars)),
  });
}

function substitute(html: string, vars: Record<string, string>) {
  return html.replace(/\{(\w+)\}/g, (_m, key: string) => vars[key] ?? "");
}

/** Same as substitute for HTML bodies: values are escaped, except the pre-rendered button block. */
function substituteHtml(html: string, vars: Record<string, string>) {
  return html.replace(/\{(\w+)\}/g, (_m, key: string) => {
    const value = vars[key] ?? "";
    return key === "cta" ? value : escapeHtml(value);
  });
}

function htmlToText(html: string) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr|h1|h2)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function buildVars(c: Candidate, automation: Automation) {
  const pattern = automation.cta_url_pattern ?? "";
  const path = substitute(pattern, {
    event_id: c.event_id ?? "",
    slug: c.slug ?? "",
  });
  const ctaUrl = path
    ? path.startsWith("http")
      ? path
      : `${SITE_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`
    : "";
  return {
    first_name: c.first_name || "",
    partner1_name: c.partner1_name || "",
    partner2_name: c.partner2_name || "",
    slug: c.slug || "",
    event_id: c.event_id || "",
    cta_url: ctaUrl,
    cta_label: automation.cta_label || "",
  };
}

/* ---------------------------------------------------------------- envoi --- */

export async function sendAutomationEmail(
  automation: Automation,
  candidate: Candidate,
  opts: { idempotencyKey?: string } = {},
): Promise<{ status: "sent"; messageId: string }> {
  const vars = buildVars(candidate, automation);
  const html = renderAutomationEmail(automation, vars);
  const subject = substitute(automation.subject, vars);

  const delivery = await sendResendEmail({
    to: candidate.email,
    from: `${SITE_NAME} <noreply@${FROM_DOMAIN}>`,
    subject,
    html,
    text: htmlToText(html),
    tags: [
      {
        name: "label",
        value: `automation-${automation.trigger_key}`.replace(/[^a-zA-Z0-9_-]/g, "_"),
      },
    ],
    idempotencyKey:
      opts.idempotencyKey ||
      `${automation.trigger_key}-${candidate.user_id ?? "anon"}-${candidate.event_id ?? "none"}`,
    templateName: automation.trigger_key,
    source: "automation",
    metadata: { user_id: candidate.user_id, event_id: candidate.event_id },
  });
  return { status: "sent", messageId: delivery.id };
}

/* ------------------------------------------------------------ candidats --- */

function cutoffISO(value: number, unit: string) {
  const ms =
    ({ minutes: 60000, hours: 3600000, days: 86400000 } as const)[
      unit as "minutes" | "hours" | "days"
    ] ?? 3600000;
  return new Date(Date.now() - value * ms).toISOString();
}

function addDaysISO(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

type ProfileLite = {
  id: string;
  email: string | null;
  user_first_name: string | null;
  display_name: string | null;
};

function firstNameOf(p?: ProfileLite | null) {
  return p?.user_first_name || p?.display_name?.split(" ")[0] || "";
}

async function profilesByIds(ids: (string | null)[]) {
  const uniques = [...new Set(ids.filter((x): x is string => !!x))];
  const map = new Map<string, ProfileLite>();
  if (!uniques.length) return map;
  const rows = await db
    .select({
      id: tProfiles.id,
      email: tProfiles.email,
      user_first_name: tProfiles.userFirstName,
      display_name: tProfiles.displayName,
    })
    .from(tProfiles)
    .where(sql`${tProfiles.id} = any(${uniques})`);
  for (const p of rows) map.set(p.id, p as ProfileLite);
  return map;
}

/**
 * Les événements retenus par une condition, avec le propriétaire joint.
 *
 * La jointure remplace deux requêtes successives — les événements, puis les
 * profils par identifiants — et surtout elle écarte en base les événements dont
 * le propriétaire n'a pas d'adresse, au lieu de les rapatrier pour les filtrer
 * ensuite.
 */
async function weddingCandidates(condition: ReturnType<typeof and>): Promise<Candidate[]> {
  const rows = await db
    .select({
      event_id: tWeddings.id,
      user_id: tWeddings.ownerId,
      partner1_name: tWeddings.partner1Name,
      partner2_name: tWeddings.partner2Name,
      slug: tWeddings.slug,
      email: tProfiles.email,
      user_first_name: tProfiles.userFirstName,
      display_name: tProfiles.displayName,
    })
    .from(tWeddings)
    .innerJoin(tProfiles, eq(tProfiles.id, tWeddings.ownerId))
    .where(and(condition, sql`${tProfiles.email} is not null`))
    .limit(500);
  return rows.map((r) => ({
    user_id: r.user_id,
    event_id: r.event_id,
    email: r.email as string,
    first_name: firstNameOf({
      id: r.user_id,
      email: r.email,
      user_first_name: r.user_first_name,
      display_name: r.display_name,
    } as ProfileLite),
    partner1_name: r.partner1_name ?? "",
    partner2_name: r.partner2_name ?? "",
    slug: r.slug ?? "",
  }));
}

export async function getCandidates(automation: Automation): Promise<Candidate[]> {
  const cutoff = cutoffISO(automation.delay_value, automation.delay_unit);
  const ilYa = (jours: number) => new Date(Date.now() - jours * 86400000).toISOString();

  switch (automation.trigger_key) {
    case "welcome": {
      const rows = await db
        .select({
          id: tProfiles.id,
          email: tProfiles.email,
          user_first_name: tProfiles.userFirstName,
          display_name: tProfiles.displayName,
        })
        .from(tProfiles)
        .where(
          and(
            isNull(tProfiles.welcomeEmailSentAt),
            lte(tProfiles.createdAt, cutoff),
            gte(tProfiles.createdAt, ilYa(7)),
            sql`${tProfiles.email} is not null`,
          ),
        )
        .limit(200);
      return rows.map((p) => ({
        user_id: p.id,
        event_id: null,
        email: p.email as string,
        first_name: firstNameOf(p as ProfileLite),
      }));
    }

    case "account_inactive_48h": {
      // Les comptes sans aucun événement. Le « sans » est posé en base par un
      // `not exists`, là où l'ancienne version chargeait tous les propriétaires
      // pour comparer les listes en mémoire.
      const rows = await db
        .select({
          id: tProfiles.id,
          email: tProfiles.email,
          user_first_name: tProfiles.userFirstName,
          display_name: tProfiles.displayName,
        })
        .from(tProfiles)
        .where(
          and(
            lt(tProfiles.createdAt, cutoff),
            gte(tProfiles.createdAt, ilYa(30)),
            sql`${tProfiles.email} is not null`,
            sql`not exists (select 1 from ${tWeddings} where ${tWeddings.ownerId} = ${qualified(tProfiles.id)})`,
          ),
        )
        .limit(300);
      return rows.map((p) => ({
        user_id: p.id,
        event_id: null,
        email: p.email as string,
        first_name: firstNameOf(p as ProfileLite),
      }));
    }

    case "wizard_abandoned_24h":
    case "wizard_abandoned_72h":
      return weddingCandidates(
        and(
          lt(tWeddings.onboardingStep, 4),
          eq(tWeddings.isPublished, false),
          lt(tWeddings.updatedAt, cutoff),
        ),
      );

    case "paywall_reached":
    case "publish_reminder_j3":
      return weddingCandidates(
        and(
          gte(tWeddings.onboardingStep, 4),
          eq(tWeddings.isPublished, false),
          sql`${tWeddings.paywallReachedAt} is not null`,
          lt(tWeddings.paywallReachedAt, cutoff),
        ),
      );

    case "payment_abandoned": {
      const rows = await db
        .select({
          user_id: tPayments.userId,
          event_id: tPayments.eventId,
          email: tProfiles.email,
          user_first_name: tProfiles.userFirstName,
          display_name: tProfiles.displayName,
        })
        .from(tPayments)
        .innerJoin(tProfiles, eq(tProfiles.id, tPayments.userId))
        .where(
          and(
            eq(tPayments.status, "pending"),
            lt(tPayments.createdAt, cutoff),
            gte(tPayments.createdAt, ilYa(30)),
            sql`${tProfiles.email} is not null`,
          ),
        )
        .limit(300);
      return rows.map((r) => ({
        user_id: r.user_id,
        event_id: r.event_id ?? null,
        email: r.email as string,
        first_name: firstNameOf({
          id: r.user_id,
          email: r.email,
          user_first_name: r.user_first_name,
          display_name: r.display_name,
        } as ProfileLite),
      }));
    }

    case "published_success":
      // Déclenché directement par le webhook de paiement.
      return [];

    case "urgency_30d":
    case "urgency_7d": {
      const jours = automation.trigger_key === "urgency_30d" ? 30 : 7;
      return weddingCandidates(
        and(
          eq(tWeddings.isPublished, false),
          sql`${tWeddings.eventDate} is not null`,
          lte(tWeddings.eventDate, addDaysISO(jours)),
          gte(tWeddings.eventDate, new Date().toISOString().slice(0, 10)),
        ),
      );
    }

    case "low_rsvp_j5":
      // Le seuil est posé en base : l'ancienne version comptait les réponses
      // par un appel réseau pour chaque candidat.
      return weddingCandidates(
        and(
          eq(tWeddings.isPublished, true),
          sql`${tWeddings.publishedAt} is not null`,
          lt(tWeddings.publishedAt, cutoff),
          sql`(select count(*) from ${tRsvps} where ${tRsvps.eventId} = ${qualified(tWeddings.id)}) < 5`,
        ),
      );

    case "upsell_guestbook_j2":
      return weddingCandidates(
        and(
          eq(tWeddings.isPublished, true),
          eq(tWeddings.hasGuestbook, false),
          sql`${tWeddings.publishedAt} is not null`,
          lt(tWeddings.publishedAt, cutoff),
        ),
      );

    default:
      return [];
  }
}

/* --------------------------------------------------------------- moteur --- */

export interface RunSummary {
  processed: number;
  sent: number;
  skipped: number;
  failed: number;
  details: Array<{ trigger_key: string; sent: number; skipped: number; failed: number }>;
}

async function alreadySent(triggerKey: string, userId: string | null, eventId: string | null) {
  const [row] = await db
    .select({ id: tLog.id })
    .from(tLog)
    .where(
      and(
        eq(tLog.triggerKey, triggerKey),
        userId ? eq(tLog.userId, userId) : isNull(tLog.userId),
        eventId ? eq(tLog.eventId, eventId) : isNull(tLog.eventId),
      ),
    )
    .limit(1);
  return !!row;
}

export async function runEmailAutomations(_serviceKey?: string): Promise<RunSummary> {
  // `_serviceKey` n'a plus d'usage : la connexion Drizzle est déjà privilégiée.
  // Le paramètre reste pour ne pas changer la signature des appelants.
  const automations = (await db
    .select()
    .from(tAutomations)
    .where(eq(tAutomations.isActive, true))
    .orderBy(asc(tAutomations.sortOrder))) as unknown as Automation[];

  const summary: RunSummary = { processed: 0, sent: 0, skipped: 0, failed: 0, details: [] };
  // Un seul email automatique par utilisateur et par passage.
  const emailedThisRun = new Set<string>();

  for (const automation of automations) {
    const detail = { trigger_key: automation.trigger_key, sent: 0, skipped: 0, failed: 0 };
    let candidates: Candidate[] = [];
    try {
      candidates = await getCandidates(automation);
    } catch (error) {
      console.error("[automations] candidates failed", automation.trigger_key, error);
      summary.details.push(detail);
      continue;
    }

    for (const candidate of candidates) {
      summary.processed++;
      const runKey = candidate.user_id ?? candidate.email;
      if (
        emailedThisRun.has(runKey) ||
        (await alreadySent(automation.trigger_key, candidate.user_id, candidate.event_id))
      ) {
        detail.skipped++;
        summary.skipped++;
        continue;
      }

      try {
        const result = await sendAutomationEmail(automation, candidate);
        await db.insert(tLog).values({
          userId: candidate.user_id,
          eventId: candidate.event_id,
          triggerKey: automation.trigger_key,
          recipientEmail: candidate.email,
          status: result.status,
        } as never);
        if (automation.trigger_key === "welcome" && candidate.user_id) {
          await db
            .update(tProfiles)
            .set({ welcomeEmailSentAt: sql`now()` })
            .where(eq(tProfiles.id, candidate.user_id));
        }
        emailedThisRun.add(runKey);
        detail.sent++;
        summary.sent++;
      } catch (error) {
        console.error("[automations] send failed", automation.trigger_key, error);
        detail.failed++;
        summary.failed++;
      }
    }
    summary.details.push(detail);
  }

  return summary;
}

/** Déclenchement immédiat d'une automatisation pour une page donnée. */
export async function triggerAutomationForWedding(
  triggerKey: string,
  eventId: string,
): Promise<"sent" | "skipped" | "inactive" | "not_found"> {
  const [automation] = (await db
    .select()
    .from(tAutomations)
    .where(eq(tAutomations.triggerKey, triggerKey))
    .limit(1)) as unknown as Automation[];
  if (!automation) return "not_found";
  if (!automation.is_active) return "inactive";

  const [wedding] = await db
    .select({
      id: tWeddings.id,
      owner_id: tWeddings.ownerId,
      partner1_name: tWeddings.partner1Name,
      partner2_name: tWeddings.partner2Name,
      slug: tWeddings.slug,
      email: tProfiles.email,
      user_first_name: tProfiles.userFirstName,
      display_name: tProfiles.displayName,
    })
    .from(tWeddings)
    .innerJoin(tProfiles, eq(tProfiles.id, tWeddings.ownerId))
    .where(eq(tWeddings.id, eventId))
    .limit(1);
  if (!wedding?.email) return "not_found";

  if (await alreadySent(triggerKey, wedding.owner_id, wedding.id)) return "skipped";

  const candidate: Candidate = {
    user_id: wedding.owner_id,
    event_id: wedding.id,
    email: wedding.email,
    first_name: firstNameOf({
      id: wedding.owner_id,
      email: wedding.email,
      user_first_name: wedding.user_first_name,
      display_name: wedding.display_name,
    } as ProfileLite),
    partner1_name: wedding.partner1_name ?? "",
    partner2_name: wedding.partner2_name ?? "",
    slug: wedding.slug ?? "",
  };

  const result = await sendAutomationEmail(automation, candidate);
  await db.insert(tLog).values({
    userId: candidate.user_id,
    eventId: candidate.event_id,
    triggerKey,
    recipientEmail: candidate.email,
    status: result.status,
  } as never);
  return "sent";
}
