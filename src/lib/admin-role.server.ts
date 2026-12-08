// La règle de rôle d'administration, sur Neon.
//
// Server-only : lit DATABASE_URL par le client partagé.
//
// ------------------------------------------------------------------
// POURQUOI ELLE CHANGE DE NATURE
//
// Sur Supabase, le contrôle passait par `has_role(user_id, role)`, une fonction
// SQL en SECURITY DEFINER, appelée en RPC. Cette fonction n'existe pas sur Neon
// — l'export DDL n'a repris ni les fonctions ni les déclencheurs — mais la
// table `user_roles` y est bien. Le contrôle lit donc la table directement.
//
// Un rôle accordé après la photo du 16 novembre n'existe que dans Supabase :
// `user_roles` doit être resynchronisée avant la bascule, sinon un
// administrateur récent se retrouve dehors.
//
// Séparée de la garde HTTP (`admin-guard.server.ts`) à dessein : la règle de
// rôle ne dépend que de la base, et reste donc utilisable — et testable — sans
// monter le middleware d'authentification, qui lui dépend du contexte de
// requête.
// ------------------------------------------------------------------

import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db/index.server";

const { userRoles } = schema;

/** Les rôles qui ouvrent le back-office. `moderator` et `user` n'y donnent rien. */
export const ADMIN_ROLES = ["admin", "owner"] as const;

/** Message unique, pour que le refus se reconnaisse d'où qu'il vienne. */
export const ADMIN_DENIED = "Accès refusé : droits d'administration requis.";

/** Vrai si cet utilisateur a un rôle d'administration. */
export async function isAdminUser(userId: string): Promise<boolean> {
  const [row] = await db
    .select({ role: userRoles.role })
    .from(userRoles)
    .where(and(eq(userRoles.userId, userId), inArray(userRoles.role, [...ADMIN_ROLES])))
    .limit(1);
  return !!row;
}

/**
 * Exige un rôle d'administration, ou refuse.
 *
 * Le helper réutilisable : à préférer au contrôle recopié à la main, qu'on
 * finit toujours par oublier sur une route ajoutée plus tard.
 */
export async function requireAdmin(userId: string): Promise<void> {
  if (!(await isAdminUser(userId))) throw new Error(ADMIN_DENIED);
}
