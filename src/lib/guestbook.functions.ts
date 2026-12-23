import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuth as requireSupabaseAuth } from "@/lib/auth-middleware";

const submitSchema = z.object({
  eventId: z.string().uuid(),
  authorName: z.string().trim().min(1).max(80),
  message: z.string().trim().min(1).max(600),
  authorRelation: z.string().trim().max(40).optional().nullable(),
  /** Vrai : « Seulement pour les hôtes ». */
  isPrivate: z.boolean().optional(),
});

export const submitGuestbookMessage = createServerFn({ method: "POST" })
  .inputValidator((input) => submitSchema.parse(input))
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.guestbook, data.eventId);
    const { addGuestbookMessage } = await import("@/lib/public-wedding.server");
    const status = await addGuestbookMessage(data);
    if (status !== "ok") {
      // Le livre d'or fermé ou l'événement dépublié ne sont pas des pannes :
      // ce sont des refus, et l'interface doit pouvoir les dire.
      throw new Error(
        status === "closed"
          ? "Le livre d'or n'est pas ouvert pour cet événement."
          : status === "not_found"
            ? "Cette page d'invitation n'est plus disponible."
            : "Merci d'indiquer votre nom et votre message.",
      );
    }
    return { ok: true };
  });

const listPublicSchema = z.object({ eventId: z.string().uuid() });

export const listPublicGuestbook = createServerFn({ method: "GET" })
  .inputValidator((input) => listPublicSchema.parse(input))
  .handler(async ({ data }) => {
    // Lecture publique, sur Neon : messages approuvés d'un mariage publié dont
    // le livre d'or est activé.
    const { readPublicGuestbook } = await import("@/lib/public-wedding.server");
    const messages = await readPublicGuestbook(data.eventId);
    return { messages };
  });

export const likeGuestbookEntry = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.like);
    const { likeGuestbookMessage } = await import("@/lib/public-wedding.server");
    return { likes: await likeGuestbookMessage(data.id) };
  });

const ownerListSchema = z.object({ eventId: z.string().uuid() });

export interface OwnerGuestbookMessage {
  id: string;
  author_name: string;
  author_relation: string | null;
  is_favorite?: boolean;
  is_approved?: boolean;
  is_private?: boolean;
  likes?: number;
  message: string;
  created_at: string;
}

export const listOwnGuestbook = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => ownerListSchema.parse(input))
  .handler(async ({ data, context }) => {
    // Le livre d'or fait partie de Premium : le droit est vérifié ici, pas
    // seulement dans l'interface.
    const { assertPremium } = await import("@/lib/offers.server");
    await assertPremium(context.userId, data.eventId);
    const { readOwnGuestbook } = await import("@/lib/dashboard.server");
    const messages = await readOwnGuestbook(context.userId, data.eventId);
    // `favoritesEnabled` disait si la colonne `is_favorite` existait déjà. Sur
    // Neon elle existe, et le repli qui gardait la page vivante pendant la
    // migration Supabase n'a plus d'objet — la réponse reste de même forme pour
    // ne rien casser côté page.
    return { messages: messages as unknown as OwnerGuestbookMessage[], favoritesEnabled: true };
  });

const favoriteSchema = z.object({ id: z.string().uuid(), isFavorite: z.boolean() });

export const setGuestbookFavorite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => favoriteSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { setOwnGuestbookFavorite } = await import("@/lib/dashboard-write.server");
    // L'appartenance est vérifiée dans la requête : un identifiant de message
    // ne suffit pas, il doit relever d'un mariage de cet utilisateur. La RLS
    // s'en chargeait, il n'y en a plus.
    return setOwnGuestbookFavorite(context.userId, data.id, data.isFavorite);
  });

const approvedSchema = z.object({ id: z.string().uuid(), isApproved: z.boolean() });

/**
 * Approuve ou désapprouve un message du livre d'or.
 *
 * Nouveau : la colonne `is_approved` existait et la lecture publique la
 * respectait déjà, mais rien dans l'application ne permettait d'y toucher.
 * Reste à l'exposer dans l'interface de modération.
 */
export const setGuestbookApproved = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => approvedSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { setOwnGuestbookApproved } = await import("@/lib/dashboard-write.server");
    return setOwnGuestbookApproved(context.userId, data.id, data.isApproved);
  });

const deleteSchema = z.object({ id: z.string().uuid() });

export const deleteGuestbookMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => deleteSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { deleteOwnGuestbookMessage } = await import("@/lib/dashboard-write.server");
    return deleteOwnGuestbookMessage(context.userId, data.id);
  });
