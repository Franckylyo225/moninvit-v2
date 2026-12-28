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
  .validator((input) => z.object({ slug: z.string().trim().min(1).max(200) }).parse(input))
  .handler(async ({ data }) => {
    const { readPublishedPost } = await import("@/lib/admin-content.server");
    const post = await readPublishedPost(data.slug);
    if (!post?.content) return { post };
    // Nettoyé ici, et seulement ici : la page affiche ce contenu tel quel.
    const { sanitizeBlogHtml } = await import("@/lib/sanitize-blog-html");
    return {
      post: /^\s*</.test(post.content)
        ? { ...post, content: sanitizeBlogHtml(post.content) }
        : post,
    };
  });

export const getGuidePosts = createServerFn({ method: "GET" }).handler(async () => {
  const { readGuidePosts } = await import("@/lib/admin-content.server");
  return { posts: await readGuidePosts() };
});

/**
 * Compte une lecture d'article, pour classer « Les plus lus » du Guide.
 *
 * Une lecture par adresse IP et par article toutes les six heures : relire ou
 * rafraîchir la page ne fait pas monter le compteur. Au-delà, on ne compte pas,
 * sans erreur pour le lecteur.
 */
export const recordArticleView = createServerFn({ method: "POST" })
  .validator((input) => z.object({ slug: z.string().trim().min(1).max(200) }).parse(input))
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    try {
      await rateLimit(RULES.articleView, data.slug);
    } catch {
      return { ok: false };
    }
    const { addArticleView } = await import("@/lib/admin-content.server");
    return { ok: await addArticleView(data.slug) };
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
  .validator((input) =>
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
