import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Lectures publiques des contenus de la plateforme : articles du blog et
 * bandeau d'information.
 *
 * Pas de middleware d'authentification, à dessein : ces contenus s'affichent
 * pour des visiteurs anonymes. La borne n'est pas l'identité mais la
 * publication — seuls les articles publiés et les bandeaux dans leur fenêtre
 * de diffusion sortent, et les requêtes du module serveur le posent.
 *
 * Migrées en même temps que les écritures du back-office : un article publié
 * depuis l'administration, qui écrit sur Neon, ne serait jamais apparu sur un
 * blog qui lit encore Supabase.
 */

export const getPublishedPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { readPublishedPosts } = await import("@/lib/admin-content.server");
  return { posts: await readPublishedPosts() };
});

export const getPublishedPost = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ slug: z.string().trim().min(1).max(200) }).parse(input))
  .handler(async ({ data }) => {
    const { readPublishedPost } = await import("@/lib/admin-content.server");
    return { post: await readPublishedPost(data.slug) };
  });

/**
 * Enregistre une vue de page.
 *
 * Publique, et volontairement tolérante : la policy d'origine acceptait
 * n'importe quelle insertion (`WITH CHECK (true)`). On vérifie tout de même que
 * l'événement existe et qu'il est publié — compter des vues sur une page qui
 * n'est pas en ligne n'a pas de sens, et c'était possible avant.
 */
export const recordPageView = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        eventId: z.string().uuid(),
        referrer: z.string().max(300).nullable().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.pageView);
    const { addPageView } = await import("@/lib/admin-content.server");
    return { ok: await addPageView(data.eventId, data.referrer ?? null) };
  });

export const getActiveBanner = createServerFn({ method: "GET" }).handler(async () => {
  const { readActiveBanner } = await import("@/lib/admin-content.server");
  return { banner: await readActiveBanner() };
});
