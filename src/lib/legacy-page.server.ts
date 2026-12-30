// Invitations gardées avec leur design de la V1. Server-only.
import { and, eq, isNull, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";

const { events, legacyPages } = schema;

type Row = Record<string, unknown>;
export type LegacyDesign = "v1" | "v2";

/**
 * L'apparence, reprise de la copie : elle ne bouge plus, quoi qu'on change
 * ensuite dans l'éditeur. Tout le reste (noms, date, textes, photos, étapes)
 * vient de l'événement, pour que l'organisateur puisse encore le corriger.
 */
const DESIGN_COLUMNS = [
  "theme",
  "template_id",
  "palette",
  "accent",
  "accent_color",
  "background_base",
  "secondary_color",
  "ornament_color",
  "text_color",
  "custom_font_title",
  "custom_font_body",
  "event_type",
  "story_style",
  "story_layout",
  "story_photo_shape",
  "theme_block_style",
  "gallery_display",
  "countdown_units",
  "countdown_style",
  "particle_effect_slug",
  "particle_intensity",
  "particle_speed",
  "particle_size",
  "particle_color_mode",
  "particle_trigger_open",
  "particle_trigger_loop",
  "particle_trigger_rsvp",
  "splash_enabled",
  "splash_bg_mode",
  "splash_bg_color",
  "splash_bg_image_url",
  "splash_kicker",
  "splash_tap_label",
  "splash_show_date",
  "opening_page_model",
  "opening_page_effect",
  "opening_page_config",
] as const;

/** La copie de cet événement, si ses invités doivent voir l'ancien design. */
export async function readLegacySnapshot(slug: string, view?: LegacyDesign): Promise<Row | null> {
  if (view === "v2") return null;
  const [row] = await db
    .select({ snapshot: legacyPages.snapshot, design: legacyPages.design })
    .from(legacyPages)
    .innerJoin(events, eq(events.id, legacyPages.eventId))
    .where(and(eq(events.slug, slug), eq(events.isPublished, true)))
    .limit(1);
  if (!row || (row.design !== "v1" && view !== "v1")) return null;
  return ((row.snapshot as { wedding?: Row } | null)?.wedding ?? null) as Row | null;
}

/** L'événement au format de la V1, avec l'apparence de la copie. */
export function toLegacyWedding<T extends Row>(live: T, snapshot: Row) {
  const { partner1_name, partner2_name, event_date, ...rest } = live;
  const row: Row = {
    ...rest,
    bride_name: partner1_name,
    groom_name: partner2_name,
    wedding_date: event_date,
  };
  for (const c of DESIGN_COLUMNS) row[c] = snapshot[c] ?? null;
  return row as Row & { id: string };
}

export interface LegacyChoice {
  eventId: string;
  slug: string;
  name: string;
  design: LegacyDesign;
  decided: boolean;
  seen: boolean;
}

const choiceColumns = {
  eventId: events.id,
  slug: events.slug,
  partner1: events.partner1Name,
  partner2: events.partner2Name,
  design: legacyPages.design,
  decidedAt: legacyPages.decidedAt,
  seenAt: legacyPages.seenAt,
} as const;

const toChoice = (r: {
  eventId: string;
  slug: string | null;
  partner1: string | null;
  partner2: string | null;
  design: string;
  decidedAt: string | null;
  seenAt: string | null;
}): LegacyChoice => ({
  eventId: r.eventId,
  slug: r.slug ?? "",
  name: [r.partner1, r.partner2].filter((n) => n?.trim()).join(" & "),
  design: r.design === "v2" ? "v2" : "v1",
  decided: !!r.decidedAt,
  seen: !!r.seenAt,
});

/** Un seul événement de cette personne ; rien s'il n'a pas de page conservée. */
export async function readLegacyChoice(
  eventId: string,
  userId: string,
): Promise<LegacyChoice | null> {
  const [row] = await db
    .select(choiceColumns)
    .from(legacyPages)
    .innerJoin(events, eq(events.id, legacyPages.eventId))
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId), eq(events.isPublished, true)))
    .limit(1);
  return row ? toChoice(row) : null;
}

/**
 * Ce qu'il reste à régler à quelqu'un qui arrive de la V1 : son mot de passe
 * (les comptes ont été repris sans) et le design de ses pages en ligne.
 */
export async function readReturningStatus(userId: string) {
  const [[account], pending] = await Promise.all([
    db.execute(sql`
      select coalesce(u.encrypted_password, '') = ''
             and not exists (
               select 1 from auth.identities i
                where i.user_id = u.id and i.provider = 'google'
             ) as needs_password
        from auth.users u where u.id = ${userId}`) as unknown as Promise<
      { needs_password: boolean }[]
    >,
    db
      .select(choiceColumns)
      .from(legacyPages)
      .innerJoin(events, eq(events.id, legacyPages.eventId))
      .where(
        and(
          eq(events.ownerId, userId),
          eq(events.isPublished, true),
          isNull(legacyPages.decidedAt),
        ),
      )
      .orderBy(events.eventDate),
  ]);
  return { needsPassword: !!account?.needs_password, pending: pending.map(toChoice) };
}

const ofOwner = (eventId: string, userId: string) =>
  and(
    eq(legacyPages.eventId, eventId),
    sql`exists (select 1 from events e where e.id = ${eventId} and e.owner_id = ${userId})`,
  );

export async function markLegacySeen(eventId: string, userId: string) {
  await db
    .update(legacyPages)
    .set({ seenAt: new Date().toISOString() })
    .where(and(ofOwner(eventId, userId), isNull(legacyPages.seenAt)));
}

/** Le choix de l'organisateur. La copie reste : il peut revenir en arrière. */
export async function saveLegacyChoice(eventId: string, userId: string, design: LegacyDesign) {
  const now = new Date().toISOString();
  const rows = await db
    .update(legacyPages)
    .set({ design, decidedAt: now, seenAt: sql`coalesce(${legacyPages.seenAt}, ${now})` })
    .where(ofOwner(eventId, userId))
    .returning({ id: legacyPages.eventId });
  if (!rows.length) throw new Error("Cette page n'a pas d'ancien design à choisir.");
}

/* ------------------------------- admin ------------------------------- */

export interface LegacyPageRow {
  eventId: string;
  slug: string;
  name: string;
  eventDate: string | null;
  email: string | null;
  design: LegacyDesign;
  decidedAt: string | null;
  emailedAt: string | null;
}

export async function listLegacyPages(): Promise<LegacyPageRow[]> {
  const rows = (await db.execute(sql`
    select e.id, e.slug, e.partner1_name, e.partner2_name, e.event_date::text as event_date,
           u.email, l.design, l.decided_at, l.emailed_at
      from legacy_pages l
      join events e on e.id = l.event_id
      left join auth.users u on u.id = e.owner_id
     where e.is_published
     order by e.event_date desc nulls last`)) as unknown as Record<string, string | null>[];
  return rows.map((r) => ({
    eventId: String(r.id),
    slug: r.slug ?? "",
    name: [r.partner1_name, r.partner2_name].filter((n) => n?.trim()).join(" & "),
    eventDate: r.event_date,
    email: r.email,
    design: r.design === "v2" ? "v2" : "v1",
    decidedAt: r.decided_at ? new Date(r.decided_at).toISOString() : null,
    emailedAt: r.emailed_at ? new Date(r.emailed_at).toISOString() : null,
  }));
}

/** L'e-mail qui propose le choix. Un seul par page, sauf renvoi demandé. */
export async function sendLegacyChoiceEmail(eventId: string, again: boolean) {
  const page = (await listLegacyPages()).find((p) => p.eventId === eventId);
  if (!page?.email) throw new Error("Aucune adresse e-mail pour cet événement.");
  if (page.decidedAt) throw new Error("Cette personne a déjà fait son choix.");
  // Réservé avant l'envoi : deux clics rapprochés n'envoient qu'un e-mail.
  const [claimed] = await db
    .update(legacyPages)
    .set({ emailedAt: new Date().toISOString() })
    .where(
      and(
        eq(legacyPages.eventId, eventId),
        again
          ? sql`(${legacyPages.emailedAt} is null or ${legacyPages.emailedAt} < now() - interval '1 minute')`
          : isNull(legacyPages.emailedAt),
      ),
    )
    .returning({ id: legacyPages.eventId });
  if (!claimed) throw new Error("L'e-mail vient déjà de partir.");
  try {
    const [owner] = (await db.execute(sql`
      select e.owner_id from events e where e.id = ${eventId}`)) as unknown as {
      owner_id: string;
    }[];
    const { needsPassword } = await readReturningStatus(owner.owner_id);
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    await sendTemplateEmail("legacy-choice", page.email, {
      templateData: { eventId, slug: page.slug, names: page.name, needsPassword },
    });
  } catch (error) {
    await db
      .update(legacyPages)
      .set({ emailedAt: page.emailedAt })
      .where(eq(legacyPages.eventId, eventId));
    throw error;
  }
}
