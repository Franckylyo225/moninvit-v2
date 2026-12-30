import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdminMiddleware } from "@/lib/admin-guard.server";
import { requireAuth } from "@/lib/auth-middleware";

/** Pages venues de la V1 : choix du design, et première connexion sur la V2. */

const eventSchema = z.object({ eventId: z.string().uuid() });

/** Mot de passe à choisir et pages en attente d'un choix. */
export const getReturningStatus = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .handler(async ({ context }) => {
    const { readReturningStatus } = await import("@/lib/legacy-page.server");
    return readReturningStatus(context.userId);
  });

export const getLegacyChoice = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((input) => eventSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { readLegacyChoice } = await import("@/lib/legacy-page.server");
    return readLegacyChoice(data.eventId, context.userId);
  });

export const markLegacyChoiceSeen = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input) => eventSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { markLegacySeen } = await import("@/lib/legacy-page.server");
    await markLegacySeen(data.eventId, context.userId);
    return { ok: true };
  });

export const chooseLegacyDesign = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input) => eventSchema.extend({ design: z.enum(["v1", "v2"]) }).parse(input))
  .handler(async ({ data, context }) => {
    const { saveLegacyChoice } = await import("@/lib/legacy-page.server");
    await saveLegacyChoice(data.eventId, context.userId, data.design);
    return { ok: true };
  });

export const getLegacyPages = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { listLegacyPages } = await import("@/lib/legacy-page.server");
    return listLegacyPages();
  });

export const sendLegacyEmail = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((input) => eventSchema.extend({ again: z.boolean().default(false) }).parse(input))
  .handler(async ({ data }) => {
    const { sendLegacyChoiceEmail } = await import("@/lib/legacy-page.server");
    await sendLegacyChoiceEmail(data.eventId, data.again);
    return { ok: true };
  });
