import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuth as requireSupabaseAuth } from "@/lib/auth-middleware";

/**
 * Lectures de l'espace connecté, servies par Neon.
 *
 * L'identité reste celle en place : `requireAuth` valide le jeton Supabase du
 * navigateur et rend `context.userId`. C'est ce `userId`, et jamais un
 * paramètre reçu du client, qui borne chaque requête — le filtrage explicite
 * remplace la RLS, qui n'existe pas sur Neon.
 *
 * Sans jeton valide, le middleware refuse avant d'atteindre la base : un
 * visiteur déconnecté ne lit rien.
 *
 * Les modules de lecture sont importés dynamiquement : ils tirent le pilote
 * `postgres` et la chaîne de connexion, qui n'ont rien à faire dans le bundle
 * client.
 */

const weddingIdSchema = z.object({ eventId: z.string().uuid() });

export const getOwnWeddings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { readOwnWeddings } = await import("@/lib/dashboard.server");
    return readOwnWeddings(context.userId);
  });

/**
 * Crée le premier mariage d'un compte neuf s'il n'en a aucun, puis rend la
 * liste. Voir `ensureOwnWedding` pour la raison de cette exception aux
 * écritures.
 */
export const ensureFirstWedding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ defaults: z.record(z.string(), z.any()) }).parse(input))
  .handler(async ({ data, context }) => {
    const { ensureOwnWedding } = await import("@/lib/dashboard.server");
    return ensureOwnWedding(context.userId, data.defaults);
  });

export const getOwnWedding = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((input) => weddingIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { readOwnWedding } = await import("@/lib/dashboard.server");
    return { detail: await readOwnWedding(context.userId, data.eventId) };
  });

export const getOwnRsvps = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((input) => weddingIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { readOwnRsvps } = await import("@/lib/dashboard.server");
    return { rsvps: await readOwnRsvps(context.userId, data.eventId) };
  });

export const getOwnWeddingCounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((input) => weddingIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { readOwnWeddingCounts } = await import("@/lib/dashboard.server");
    return readOwnWeddingCounts(context.userId, data.eventId);
  });

const notificationsSchema = z.object({ limit: z.number().int().min(1).max(100).default(30) });

export const getOwnNotifications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((input) => notificationsSchema.parse(input ?? {}))
  .handler(async ({ data, context }) => {
    const { readOwnNotifications } = await import("@/lib/dashboard.server");
    return { items: await readOwnNotifications(context.userId, data.limit) };
  });

export const getOwnBilling = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { readOwnBilling } = await import("@/lib/dashboard.server");
    return readOwnBilling(context.userId);
  });

export const getOwnProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { readOwnProfile } = await import("@/lib/dashboard.server");
    return { profile: await readOwnProfile(context.userId) };
  });

/* ======================================================================
   ÉCRITURES
   ======================================================================

   Même discipline que les lectures : `requireAuth` donne `context.userId`, et
   c'est lui — jamais un paramètre du navigateur — qui borne l'écriture. Les
   identifiants de mariage, cérémonie, invité, étape ou message viennent bien
   du client, et chaque écriture vérifie l'appartenance dans sa propre clause.

   Les patchs sont acceptés comme objets libres, puis filtrés côté serveur
   contre les colonnes réelles de la table. C'est volontaire : l'éditeur
   enregistre un sous-ensemble variable de champs, et énumérer ici les cent
   colonnes d'un mariage les ferait diverger du schéma à la première migration.
*/

const patchSchema = z.record(z.string(), z.any());

export const saveOwnWedding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ eventId: z.string().uuid(), patch: patchSchema }).parse(input))
  .handler(async ({ data, context }) => {
    const { updateOwnWedding } = await import("@/lib/dashboard-write.server");
    return updateOwnWedding(context.userId, data.eventId, data.patch);
  });

/** La date, le lieu et l'avancement du wizard, en une seule écriture. */
export const saveOwnDateStepFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) =>
    z
      .object({
        eventId: z.string().uuid(),
        patch: patchSchema,
        step: z.object({ id: z.string().uuid(), alone: z.boolean(), row: patchSchema }).nullable(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { saveOwnDateStep } = await import("@/lib/dashboard-write.server");
    return saveOwnDateStep(context.userId, data.eventId, data.patch, data.step);
  });

export const createOwnWeddingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ defaults: patchSchema }).parse(input))
  .handler(async ({ data, context }) => {
    const { createOwnWedding } = await import("@/lib/dashboard-write.server");
    return createOwnWedding(context.userId, data.defaults);
  });

export const deleteOwnWeddingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ eventId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { deleteOwnWedding } = await import("@/lib/dashboard-write.server");
    return deleteOwnWedding(context.userId, data.eventId);
  });

export const duplicateOwnWeddingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ eventId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { duplicateOwnWedding } = await import("@/lib/dashboard-write.server");
    return duplicateOwnWedding(context.userId, data.eventId);
  });

export const setActiveWeddingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ eventId: z.string().uuid().nullable() }).parse(input))
  .handler(async ({ data, context }) => {
    const { setActiveWedding } = await import("@/lib/dashboard-write.server");
    return setActiveWedding(context.userId, data.eventId);
  });

export const createOwnCeremonyFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ eventId: z.string().uuid(), row: patchSchema }).parse(input))
  .handler(async ({ data, context }) => {
    const { createOwnCeremony } = await import("@/lib/dashboard-write.server");
    return createOwnCeremony(context.userId, data.eventId, data.row);
  });

export const saveOwnCeremony = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) =>
    z.object({ ceremonyId: z.string().uuid(), patch: patchSchema }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { updateOwnCeremony } = await import("@/lib/dashboard-write.server");
    return updateOwnCeremony(context.userId, data.ceremonyId, data.patch);
  });

export const deleteOwnCeremonyFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ ceremonyId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { deleteOwnCeremony } = await import("@/lib/dashboard-write.server");
    return deleteOwnCeremony(context.userId, data.ceremonyId);
  });

export const createOwnGuestsFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) =>
    z.object({ eventId: z.string().uuid(), rows: z.array(patchSchema).max(500) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { createOwnGuests } = await import("@/lib/dashboard-write.server");
    return createOwnGuests(context.userId, data.eventId, data.rows);
  });

export const saveOwnGuest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ guestId: z.string().uuid(), patch: patchSchema }).parse(input))
  .handler(async ({ data, context }) => {
    const { updateOwnGuest } = await import("@/lib/dashboard-write.server");
    return updateOwnGuest(context.userId, data.guestId, data.patch);
  });

export const deleteOwnGuestFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ guestId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { deleteOwnGuest } = await import("@/lib/dashboard-write.server");
    return deleteOwnGuest(context.userId, data.guestId);
  });

export const createOwnStoryStepFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) =>
    z.object({ eventId: z.string().uuid(), sortOrder: z.number().int().min(0) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { createOwnStoryStep } = await import("@/lib/dashboard-write.server");
    return createOwnStoryStep(context.userId, data.eventId, data.sortOrder);
  });

export const saveOwnStoryStep = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ stepId: z.string().uuid(), patch: patchSchema }).parse(input))
  .handler(async ({ data, context }) => {
    const { updateOwnStoryStep } = await import("@/lib/dashboard-write.server");
    return updateOwnStoryStep(context.userId, data.stepId, data.patch);
  });

export const deleteOwnStoryStepFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ stepId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { deleteOwnStoryStep } = await import("@/lib/dashboard-write.server");
    return deleteOwnStoryStep(context.userId, data.stepId);
  });

export const reorderOwnStoryStepsFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ stepIds: z.array(z.string().uuid()).max(100) }).parse(input))
  .handler(async ({ data, context }) => {
    const { reorderOwnStorySteps } = await import("@/lib/dashboard-write.server");
    return reorderOwnStorySteps(context.userId, data.stepIds);
  });

export const deleteOwnRsvpsFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) =>
    z
      .object({
        eventId: z.string().uuid(),
        rsvpIds: z.array(z.string().uuid()).max(2000).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { deleteOwnRsvps } = await import("@/lib/dashboard-write.server");
    return deleteOwnRsvps(context.userId, data.eventId, data.rsvpIds);
  });

export const markOwnNotificationsReadFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) =>
    z
      .object({
        ids: z.array(z.string().uuid()).max(500).optional(),
        type: z.string().max(60).optional(),
      })
      .parse(input ?? {}),
  )
  .handler(async ({ data, context }) => {
    const { markOwnNotificationsRead } = await import("@/lib/dashboard-write.server");
    return markOwnNotificationsRead(context.userId, data);
  });

export const saveOwnProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ patch: patchSchema }).parse(input))
  .handler(async ({ data, context }) => {
    const { updateOwnProfile } = await import("@/lib/dashboard-write.server");
    return updateOwnProfile(context.userId, data.patch);
  });
