import { createServerFn } from "@tanstack/react-start";
import { requireAuth as requireSupabaseAuth } from "@/lib/auth-middleware";

/**
 * Crée ou complète le profil de l'utilisateur connecté avec ce que Google
 * a fourni (prénom, nom, nom complet), lu dans `auth.users` côté serveur :
 * rien ne vient du navigateur. Les valeurs déjà saisies ne sont jamais
 * écrasées. Appelé au retour de Google, à chaque connexion (sans effet si le
 * profil est déjà complet).
 */
export const syncOwnProfileFromAuth = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { syncProfileFromAuth } = await import("@/lib/auth-profile.server");
    return syncProfileFromAuth(context.userId);
  });
