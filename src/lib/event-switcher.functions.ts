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
  heroImageUrl: string | null;
  responseCount: number;
}

export const listMyEvents = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .handler(async ({ context }): Promise<SwitcherEvent[]> => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, desc, inArray, sql } = await import("drizzle-orm");

    const rows = await db
      .select({
        id: schema.events.id,
        family: schema.events.family,
        theme: schema.events.theme,
        partner1Name: schema.events.partner1Name,
        partner2Name: schema.events.partner2Name,
        eventDate: schema.events.eventDate,
        isPublished: schema.events.isPublished,
        heroImageUrl: schema.events.heroImageUrl,
      })
      .from(schema.events)
      .where(eq(schema.events.ownerId, context.userId))
      .orderBy(desc(schema.events.createdAt));

    if (rows.length === 0) return [];

    const counts = await db
      .select({ eventId: schema.rsvps.eventId, n: sql<number>`count(*)` })
      .from(schema.rsvps)
      .where(
        inArray(
          schema.rsvps.eventId,
          rows.map((r) => r.id),
        ),
      )
      .groupBy(schema.rsvps.eventId);
    const byEvent = new Map(counts.map((c) => [c.eventId, Number(c.n)]));

    return rows.map(({ theme, ...r }) => ({
      ...r,
      family: pageFamily({ ...r, theme }),
      responseCount: byEvent.get(r.id) ?? 0,
    }));
  });
