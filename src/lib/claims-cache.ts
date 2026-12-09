import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Cache des jetons déjà vérifiés, côté serveur.
 *
 * Chaque fonction serveur protégée vérifiait le jeton de l'utilisateur avec
 * `getClaims`. Selon l'algorithme du jeton, c'est un appel réseau vers
 * Supabase à chaque requête, et un écran en déclenche plusieurs. Un jeton
 * déjà validé est gardé en mémoire de l'instance, au plus 5 minutes et jamais
 * au-delà de son expiration : la vérification reste faite, juste pas répétée.
 */
type Claims = { sub?: string; exp?: number; [key: string]: unknown };

const MAX_AGE_MS = 5 * 60_000;
const MAX_ENTRIES = 500;
const cache = new Map<string, { claims: Claims; until: number }>();

export async function verifyClaimsCached(
  supabase: SupabaseClient,
  token: string,
): Promise<Claims | null> {
  const now = Date.now();
  const hit = cache.get(token);
  if (hit && hit.until > now) return hit.claims;
  if (hit) cache.delete(token);

  const { data, error } = await supabase.auth.getClaims(token);
  if (error || !data?.claims?.sub) return null;

  const claims = data.claims as Claims;
  const expMs = typeof claims.exp === "number" ? claims.exp * 1000 : now + MAX_AGE_MS;
  const until = Math.min(expMs, now + MAX_AGE_MS);
  if (until > now) {
    if (cache.size >= MAX_ENTRIES) {
      // Le plus ancien d'abord : une Map garde l'ordre d'insertion.
      const oldest = cache.keys().next().value;
      if (oldest) cache.delete(oldest);
    }
    cache.set(token, { claims, until });
  }
  return claims;
}
