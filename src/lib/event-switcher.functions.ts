import { pageFamily } from "@/lib/event-family";
import { createServerFn } from "@tanstack/react-start";
import { requireAuth } from "@/lib/auth-middleware";

/**
 * Liste des événements de l'utilisateur pour le sélecteur (V3-14).
 *
 * Bornée par `context.userId` : on ne voit que ses propres événements.
 */
export interface SwitcherEvent {
  id: string;
  family: string;
  partner1Name: string;
  partner2Name: string;
  eventDate: string | null;
  isPublished: boolean;
  /** Étapes du wizard franchies ; 4 : terminé. */
  onboardingStep: number | null;
  heroImageUrl: string | null;
  responseCount: number;
}

export const listMyEvents = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .handler(async ({ context }): Promise<SwitcherEvent[]> => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq, desc, inArray, sql } = await import("drizzle-orm");

    const rows = await db
      .select({
        id: schema.events.id,
        family: schema.events.family,
        theme: schema.events.theme,
        partner1Name: schema.events.partner1Name,
        partner2Name: schema.events.partner2Name,
        eventDate: schema.events.eventDate,
        isPublished: schema.events.isPublished,
        onboardingStep: schema.events.onboardingStep,
        heroImageUrl: schema.events.heroImageUrl,
      })
      .from(schema.events)
      .where(eq(schema.events.ownerId, context.userId))
      .orderBy(desc(schema.events.createdAt));

    if (rows.length === 0) return [];

    // En personnes, comme le tableau de bord : une ligne par cérémonie ne fait
    // pas plusieurs réponses, et un refus peut n'exister que dans la fiche.
    const ids = rows.map((r) => r.id);
    const [lines, cards] = await Promise.all([
      db
        .select({
          eventId: schema.rsvps.eventId,
          n: sql<number>`count(distinct coalesce(${schema.rsvps.guestId}::text, lower(trim(${schema.rsvps.guestName})) || '|' || replace(coalesce(${schema.rsvps.guestPhone}, ''), ' ', '')))`,
        })
        .from(schema.rsvps)
        .where(inArray(schema.rsvps.eventId, ids))
        .groupBy(schema.rsvps.eventId),
      db
        .select({ eventId: schema.guests.eventId, n: sql<number>`count(*)` })
        .from(schema.guests)
        .where(
          and(
            inArray(schema.guests.eventId, ids),
            sql`(${schema.guests.rsvps} @> '[{"status":"confirmé"}]'::jsonb or ${schema.guests.rsvps} @> '[{"status":"décliné"}]'::jsonb)`,
            sql`not exists (select 1 from ${schema.rsvps} r where r.event_id = ${schema.guests.eventId} and (r.guest_id = ${schema.guests.id} or (r.guest_id is null and lower(trim(r.guest_name)) = lower(trim(${schema.guests.name})))))`,
          ),
        )
        .groupBy(schema.guests.eventId),
    ]);
    const byEvent = new Map<string, number>();
    for (const c of [...lines, ...cards])
      byEvent.set(c.eventId, (byEvent.get(c.eventId) ?? 0) + Number(c.n));

    return rows.map(({ theme, ...r }) => ({
      ...r,
      family: pageFamily({ ...r, theme }),
      responseCount: byEvent.get(r.id) ?? 0,
    }));
  });
