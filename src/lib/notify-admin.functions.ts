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
      userEmail: data.userEmail,
      userName: data.userName,
      signedUpAt: new Date().toLocaleString("fr-FR", { timeZone: "UTC" }) + " UTC",
    };

    let notified = 0;
    for (const recipient of recipients) {
      try {
        const result = await sendTemplateEmail("admin-new-user", recipient, {
          templateData,
          idempotencyKey: `new-user-${data.userEmail}-${recipient}`,
        });
        if (result.sent) notified++;
      } catch (error) {
        console.error("notifyAdminNewUser: send failed", error);
      }
    }
    return { notified };
  });
