import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * M1 · Bienvenue. Envoyé à la personne connectée, une seule fois : après la
 * confirmation de son adresse, ou à sa première connexion Google.
 * Au mieux : ne lève jamais d'erreur vers le navigateur.
 */
export const sendWelcomeEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    try {
      const claims = context.claims as { email?: string; user_metadata?: Record<string, unknown> };
      const email = claims.email;
      if (!email) return { sent: false };

      const { db } = await import("@/db/index.server");
      const { sql } = await import("drizzle-orm");
      const already = await db.execute(sql`
        select 1 from email_send_log
         where template_name = 'welcome' and lower(recipient_email) = lower(${email})
           and status in ('sent', 'pending')
         limit 1`);
      if ((already as unknown[]).length) return { sent: false };

      const [profile] = (await db.execute(sql`
        select user_first_name from profiles where id = ${context.userId} limit 1`)) as unknown as {
        user_first_name: string | null;
      }[];
      const meta = claims.user_metadata ?? {};
      const fromMeta = String(meta.first_name ?? meta.given_name ?? meta.full_name ?? meta.name ?? "").split(" ")[0];
      const firstName = (profile?.user_first_name || fromMeta || "").trim();

      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      await sendTemplateEmail("welcome", email, {
        templateData: { firstName, email },
        idempotencyKey: `welcome-${context.userId}`,
      });
      // Sans ce marqueur, l'automatisation « welcome » enverrait un second
      // e-mail de bienvenue au même compte.
      await db.execute(sql`
        update profiles set welcome_email_sent_at = now()
         where id = ${context.userId} and welcome_email_sent_at is null`);
      return { sent: true };
    } catch (error) {
      console.error("sendWelcomeEmail failed", error);
      return { sent: false };
    }
  });
