import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sendTemplateEmail } from "@/lib/email-templates/send-email";

const schema = z.object({
  userEmail: z.string().email(),
  userName: z.string().max(160).optional().default(""),
});

/**
 * Notifies platform admins that a new account was created.
 * Called right after a successful sign-up. Best-effort: never throws to the client.
 */
export const notifyAdminNewUser = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data }) => {
    // Appelable sans session (l'inscription par e-mail n'en ouvre pas avant la
    // confirmation) : on n'envoie donc que pour un compte réellement créé il y
    // a moins de 15 minutes, avec un nombre d'appels limité par adresse IP.
    // Impossible ainsi d'inonder la boîte des admins avec du texte inventé.
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.adminNotify);
    // Réponse identique dans tous les cas : l'appelant n'apprend pas si une
    // adresse vient de s'inscrire. Le nom et l'adresse affichés viennent de la
    // base, jamais de la requête.
    const { recentSignup } = await import("@/lib/admin-stats.server");
    const account = await recentSignup(data.userEmail);
    if (!account) return { ok: true };

    let recipients: string[] = [];
    try {
      // Les administrateurs sont lus sur Neon, où vivent `user_roles` et
      // `profiles`. Plus besoin de la clé de service : la connexion serveur
      // n'est pas soumise à la RLS.
      const { readAdminEmails } = await import("@/lib/admin-content.server");
      recipients = await readAdminEmails();
    } catch (error) {
      console.error("notifyAdminNewUser: admin lookup failed", error);
    }
    if (!recipients.length) recipients = ["franck@nwc-agency.com"];

    const templateData = {
      userEmail: account.email,
      userName: account.name,
      signedUpAt: new Date().toLocaleString("fr-FR", { timeZone: "UTC" }) + " UTC",
    };

    let notified = 0;
    for (const recipient of recipients) {
      try {
        const result = await sendTemplateEmail("admin-new-user", recipient, {
          templateData,
          idempotencyKey: `new-user-${account.id}-${recipient}`,
        });
        if (result.sent) notified++;
      } catch (error) {
        console.error("notifyAdminNewUser: send failed", error);
      }
    }
    if (!notified) console.warn("notifyAdminNewUser: aucune alerte envoyée");
    return { ok: true };
  });
