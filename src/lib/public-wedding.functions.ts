import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const inputSchema = z.object({ slug: z.string().min(1).max(120) });

export const getPublicWedding = createServerFn({ method: "GET" })
  .validator((input) =>
    inputSchema
      // Comparer les deux designs d'une page venue de la V1 ; sans effet ailleurs.
      .extend({ design: z.enum(["v1", "v2"]).optional() })
      .parse(input),
  )
  .handler(async ({ data }) => {
    // Import dynamique : le module serveur tire le pilote `postgres` et la
    // chaîne de connexion, qui n'ont rien à faire dans le bundle client.
    const { readPublicWedding } = await import("@/lib/public-wedding.server");
    return readPublicWedding(data.slug, data.design);
  });

/** Vrai si une invitation en ligne porte ce nom. */
export const isPublicWedding = createServerFn({ method: "GET" })
  .validator((input) => inputSchema.parse(input))
  .handler(async ({ data }) => {
    const { publicWeddingExists } = await import("@/lib/public-wedding.server");
    return publicWeddingExists(data.slug);
  });

const inviteTokenSchema = z.object({
  slug: z.string().min(1).max(120),
  token: z.string().trim().min(8).max(128),
});

/**
 * L'invité derrière un lien personnel `?g=<token>`.
 *
 * Passée côté serveur en même temps que la migration : la page appelait
 * jusqu'ici la fonction `guest_by_invite_token` directement depuis le
 * navigateur, avec la clé anonyme. La table `guests` est privée, et c'est le
 * token qui ouvre cette seule ligne — raison de plus pour que la requête ne
 * soit pas formée dans le navigateur.
 */
export const getGuestByInviteToken = createServerFn({ method: "GET" })
  .validator((input) => inviteTokenSchema.parse(input))
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.inviteToken);
    const { readGuestByInviteToken } = await import("@/lib/public-wedding.server");
    const guest = await readGuestByInviteToken(data.slug, data.token);
    return { guest };
  });

const slugCheckSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9][a-z0-9-]*$/),
  excludeId: z.string().uuid().optional(),
});

export const checkSlugAvailability = createServerFn({ method: "GET" })
  .validator((input) => slugCheckSchema.parse(input))
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.slugCheck);
    const { slugTaken } = await import("@/lib/admin-stats.server");
    try {
      return { available: !(await slugTaken(data.slug, data.excludeId)) };
    } catch {
      // Tolérant à l'échec, comme avant : mieux vaut laisser essayer que
      // bloquer la publication sur une erreur de lecture. La contrainte
      // d'unicité de la base reste le garde-fou.
      return { available: true };
    }
  });

export const getPublishedCount = createServerFn({ method: "GET" }).handler(async () => {
  const { readPublishedCount } = await import("@/lib/admin-stats.server");
  try {
    return { count: await readPublishedCount() };
  } catch {
    return { count: 0 };
  }
});

const signupSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40).optional().nullable(),
  guestType: z.string().trim().max(40).optional().nullable(),
  companions: z.number().int().min(0).max(9).default(0),
  /** Faux quand l'invité répond « Je ne pourrai pas venir ». */
  attending: z.boolean().default(true),
  /** Cérémonies retenues (parmi les publiées). Absent : toutes. */
  ceremonyIds: z.array(z.string().uuid()).max(20).optional(),
  companionNames: z.string().trim().max(300).optional().nullable(),
  dietaryNotes: z.string().trim().max(500).optional().nullable(),
  message: z.string().trim().max(500).optional().nullable(),
});

/**
 * Inscription d'un invité depuis la page publique.
 *
 * Remplace l'appel direct à la fonction `rsvp_public_signup` que le formulaire
 * faisait depuis le navigateur. Rend le même vocabulaire de statuts, auquel
 * s'ajoute `full` quand le quota de l'événement est atteint.
 */
export const submitPublicRsvp = createServerFn({ method: "POST" })
  .validator((input) => signupSchema.parse(input))
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.rsvp, data.slug);
    const { signUpPublicRsvp } = await import("@/lib/public-wedding.server");
    return { status: await signUpPublicRsvp(data) };
  });

const tokenResponseSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  token: z.string().trim().min(8).max(128),
  attending: z.boolean(),
  companions: z.number().int().min(0).max(9).default(0),
});

/**
 * Réponse d'un invité identifié par son lien personnel.
 *
 * Remplace l'appel direct à `rsvp_respond_by_token`. Le token reste le seul
 * titre d'accès à la fiche de cet invité, mais il n'est plus présenté à la base
 * depuis le navigateur.
 */
export const respondToRsvpByToken = createServerFn({ method: "POST" })
  .validator((input) => tokenResponseSchema.parse(input))
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.rsvp, data.slug);
    const { respondRsvpByToken } = await import("@/lib/public-wedding.server");
    return { status: await respondRsvpByToken(data) };
  });
