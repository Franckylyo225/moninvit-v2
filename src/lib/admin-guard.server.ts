// La garde d'administration en middleware, posée sur chaque route du
// back-office.
//
// Server-only — mais ce fichier a une contrainte que les autres n'ont pas : un
// middleware fait partie de la définition d'une fonction serveur, donc le
// module qui le déclare est importé **en statique** par le fichier de
// fonctions, lequel est chargé par le navigateur.
//
// La règle de rôle est donc tirée par `await import()` à l'intérieur du
// handler, comme partout ailleurs. Un import statique de `admin-role.server`
// ferait entrer toute la chaîne `drizzle` → `postgres` dans le graphe client :
// la compilation de production l'élague, mais en développement le navigateur
// charge le pilote et échoue sur `Buffer is not defined`. Et faire reposer une
// frontière de sécurité sur l'élagage n'est pas une frontière.

import { createMiddleware } from "@tanstack/react-start";
import { requireAuth as requireSupabaseAuth } from "@/lib/auth-middleware";

/**
 * Exige un rôle d'administration avant que le handler ne tourne.
 *
 * La forme à utiliser partout. Un middleware se déclare à côté de
 * `requireAuth` : impossible de l'oublier au milieu d'une fonction, et la route
 * dit d'elle-même qu'elle est réservée — là où un contrôle recopié dans chaque
 * handler finit toujours par manquer dans celui qu'on vient d'ajouter.
 *
 * Il porte aussi `isAdmin` dans le contexte, pour les rares handlers qui
 * veulent le savoir sans redemander.
 */
export const requireAdminMiddleware = createMiddleware({ type: "function" })
  .middleware([requireSupabaseAuth])
  .server(async ({ next, context }) => {
    const { requireAdmin } = await import("@/lib/admin-role.server");
    await requireAdmin(context.userId);
    return next({ context: { isAdmin: true as const } });
  });
