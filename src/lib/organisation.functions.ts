import { tallyReplies } from "@/lib/replies";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuth } from "@/lib/auth-middleware";
import type { BudgetData, PlanningData } from "@/lib/organisation";

/**
 * Organisation, budget et planning (V3-24, V3-15, V3-16).
 *
 * Chaque requête est bornée par `context.userId` : on ne lit ni n'écrit un
 * événement dont on n'est pas propriétaire, quel que soit l'identifiant reçu.
 * Budget et planning sont rangés dans `events.settings` (clés `budget` et
 * `planning`), fusionnés côté base pour ne pas écraser les autres réglages.
 */

const money = z.number().int().min(0).max(10_000_000_000);
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .nullable();

const budgetSchema = z.object({
  categories: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        label: z.string().trim().min(1).max(60),
        planned: money,
        color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      }),
    )
    .max(30),
  expenses: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        categoryId: z.string().min(1).max(40),
        label: z.string().trim().min(1).max(80),
        amount: money,
        paid: z.boolean(),
        dueDate: isoDate,
      }),
    )
    .max(500),
});

const planningSchema = z.object({
  tasks: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        title: z.string().trim().min(1).max(120),
        dueDate: isoDate,
        category: z.string().max(40),
        assignee: z.enum(["moi", "partenaire"]).nullable(),
        done: z.boolean(),
      }),
    )
    .max(300),
});

const eventIdSchema = z.object({ eventId: z.string().uuid() });

export interface OrganisationData {
  /** L'offre de l'événement. Budget et planning ne sont rendus qu'en Premium. */
  tier: "standard" | "premium" | null;
  budget: BudgetData | null;
  planning: PlanningData | null;
  stats: {
    guestCount: number;
    confirmedCount: number;
    pendingCount: number;
    tableCount: number;
    placedCount: number;
    /** Invités qui ont confirmé et n'ont pas encore de table. */
    confirmedUnplaced: number;
    guestbookCount: number;
    latestGuestbook: string | null;
  };
}

export const getOrganisationData = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((input) => eventIdSchema.parse(input))
  .handler(async ({ data, context }): Promise<OrganisationData> => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq, desc } = await import("drizzle-orm");

    const [event] = await db
      .select({ id: schema.events.id, settings: schema.events.settings, tier: schema.events.tier })
      .from(schema.events)
      .where(and(eq(schema.events.id, data.eventId), eq(schema.events.ownerId, context.userId)))
      .limit(1);
    if (!event) throw new Error("Événement introuvable.");

    const [guests, rsvps, tables, messages] = await Promise.all([
      db
        .select({
          id: schema.guests.id,
          name: schema.guests.name,
          rsvps: schema.guests.rsvps,
          tableId: schema.guests.tableId,
        })
        .from(schema.guests)
        .where(eq(schema.guests.eventId, event.id)),
      db
        .select({
          guestId: schema.rsvps.guestId,
          guestName: schema.rsvps.guestName,
          guestPhone: schema.rsvps.guestPhone,
          attending: schema.rsvps.attending,
          companions: schema.rsvps.companions,
        })
        .from(schema.rsvps)
        .where(eq(schema.rsvps.eventId, event.id)),
      db
        .select({ id: schema.seatingTables.id })
        .from(schema.seatingTables)
        .where(eq(schema.seatingTables.eventId, event.id)),
      db
        .select({ message: schema.guestbookMessages.message })
        .from(schema.guestbookMessages)
        .where(
          and(
            eq(schema.guestbookMessages.eventId, event.id),
            eq(schema.guestbookMessages.isApproved, true),
          ),
        )
        .orderBy(desc(schema.guestbookMessages.createdAt)),
    ]);

    // Même calcul que le tableau de bord. Ici, seuls les invités de la liste
    // comptent : ce sont eux qu'on relance et qu'on place à table.
    const { byGuest, pending: pendingCount } = tallyReplies(guests, rsvps);
    const confirmed = guests.filter((g) => byGuest.get(g.id)?.status === "confirmed");
    const confirmedCount = confirmed.length;
    const confirmedUnplaced = confirmed.filter((g) => !g.tableId).length;

    const settings = (event.settings ?? {}) as Record<string, unknown>;
    // Budget, planning et livre d'or font partie de Premium : sans lui, leur
    // contenu ne quitte pas le serveur.
    const premium = event.tier === "premium";
    const budget = budgetSchema.safeParse(settings.budget);
    const planning = planningSchema.safeParse(settings.planning);

    return {
      tier: (event.tier ?? null) as OrganisationData["tier"],
      budget: premium && budget.success ? budget.data : null,
      planning: premium && planning.success ? (planning.data as PlanningData) : null,
      stats: {
        guestCount: guests.length,
        confirmedCount,
        pendingCount,
        tableCount: tables.length,
        placedCount: guests.filter((g) => g.tableId).length,
        confirmedUnplaced,
        guestbookCount: messages.length,
        latestGuestbook: premium ? (messages[0]?.message ?? null) : null,
      },
    };
  });

/** Écrit budget ou planning ; réservé aux événements Premium. */
async function mergeSettings(userId: string, eventId: string, patch: Record<string, unknown>) {
  const { db, schema } = await import("@/db/index.server");
  const { and, eq, sql } = await import("drizzle-orm");
  const updated = await db
    .update(schema.events)
    .set({
      settings: sql`coalesce(${schema.events.settings}, '{}'::jsonb) || ${JSON.stringify(patch)}::jsonb`,
      updatedAt: new Date().toISOString(),
    })
    .where(
      and(
        eq(schema.events.id, eventId),
        eq(schema.events.ownerId, userId),
        eq(schema.events.tier, "premium"),
      ),
    )
    .returning({ id: schema.events.id });
  if (updated.length === 0) {
    const { assertPremium } = await import("@/lib/offers.server");
    await assertPremium(userId, eventId); // dit pourquoi : introuvable, ou pas Premium
    throw new Error("Événement introuvable.");
  }
}

export const saveBudget = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input) => eventIdSchema.extend({ budget: budgetSchema }).parse(input))
  .handler(async ({ data, context }) => {
    await mergeSettings(context.userId, data.eventId, { budget: data.budget });
    return { ok: true };
  });

export const savePlanning = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input) => eventIdSchema.extend({ planning: planningSchema }).parse(input))
  .handler(async ({ data, context }) => {
    await mergeSettings(context.userId, data.eventId, { planning: data.planning });
    return { ok: true };
  });
