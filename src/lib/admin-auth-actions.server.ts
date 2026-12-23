/**
 * Actions d'administration des comptes (blocage, suppression, e-mail de
 * réinitialisation). Elles exigent la clé de service Supabase, lue côté
 * serveur uniquement. Un administrateur ne peut jamais choisir le mot de
 * passe d'un autre compte : il envoie un lien de réinitialisation.
 */

export type AdminAuthAction =
  | { action: "set_disabled"; userId: string; disabled: boolean }
  | { action: "delete_user"; userId: string }
  | { action: "reset_email"; email: string }
  | { action: "reset_mfa"; userId: string };

export async function executeAdminAuthAction(input: AdminAuthAction): Promise<void> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  let error: { message: string } | null = null;
  switch (input.action) {
    case "set_disabled":
      ({ error } = await supabaseAdmin.auth.admin.updateUserById(input.userId, {
        ban_duration: input.disabled ? "876000h" : "none",
      }));
      break;
    case "delete_user":
      ({ error } = await supabaseAdmin.auth.admin.deleteUser(input.userId));
      break;
    case "reset_mfa": {
      const { data, error: listError } = await supabaseAdmin.auth.admin.mfa.listFactors({
        userId: input.userId,
      });
      error = listError;
      for (const factor of data?.factors ?? []) {
        if (error) break;
        ({ error } = await supabaseAdmin.auth.admin.mfa.deleteFactor({
          userId: input.userId,
          id: factor.id,
        }));
      }
      break;
    }
    case "reset_email":
      ({ error } = await supabaseAdmin.auth.resetPasswordForEmail(input.email, {
        redirectTo: `${await appOrigin()}/reset-password`,
      }));
      break;
  }
  if (error) throw new Error(error.message);
}

export async function runAdminAuthAction(input: AdminAuthAction): Promise<void> {
  // Les actions sur les comptes passent uniquement par la clé de service,
  // côté serveur. Plus aucun relais vers un autre site : le jeton de
  // l'administrateur ne quitte jamais MonInvit.
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.SUPABASE_URL) {
    throw new Error("Action indisponible : configuration serveur incomplète.");
  }
  return executeAdminAuthAction(input);
}

const ALLOWED_ORIGINS =
  /^https:\/\/(www\.)?moninvit\.com$|^https:\/\/v2moninvit\.vercel\.app$|^http:\/\/localhost:\d+$/;

/** L'adresse du site qui a fait la demande (domaine principal à défaut). */
async function appOrigin(): Promise<string> {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    const origin = getRequest()?.headers.get("origin");
    // Seules nos propres adresses peuvent servir de retour au lien envoyé.
    if (origin && ALLOWED_ORIGINS.test(origin)) return origin;
  } catch {
    /* hors requête */
  }
  return "https://moninvit.com";
}
