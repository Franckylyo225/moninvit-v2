import { timingSafeEqual } from "crypto";
import { createFileRoute } from "@tanstack/react-router";
import { sendTemplateEmail } from "@/lib/email-templates/send-email";

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// Internal webhook called by the on_profile_created Postgres trigger via pg_net.
// Authenticated with the service-role key.
// Notifies platform admins that a new user signed up.
export const Route = createFileRoute("/api/public/hooks/new-user")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // La clé de service ne sert plus qu'à authentifier l'appelant : ce
        // crochet n'ouvre plus de connexion Supabase, les administrateurs sont
        // lus sur Neon. L'URL du projet n'est donc plus nécessaire.
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!serviceKey) {
          return Response.json({ error: "server_misconfigured" }, { status: 500 });
        }

        const auth = request.headers.get("Authorization") || "";
        if (!auth.startsWith("Bearer ") || !safeEqual(auth.slice(7), serviceKey)) {
          return Response.json({ error: "unauthorized" }, { status: 401 });
        }

        let payload: any;
        try {
          payload = await request.json();
        } catch {
          return Response.json({ error: "invalid_json" }, { status: 400 });
        }

        const userEmail: string | undefined = payload?.user_email;
        const userId: string | undefined = payload?.user_id;
        if (!userEmail || !userId) {
          return Response.json({ error: "missing_fields" }, { status: 400 });
        }

        // Les administrateurs sont lus sur Neon, en une requête jointe.
        const { readAdminEmails } = await import("@/lib/admin-content.server");
        let recipients: string[] = [];
        try {
          recipients = await readAdminEmails();
        } catch (error) {
          console.error("new-user: admin lookup failed", error);
        }
        if (!recipients.length) recipients = ["franck@nwc-agency.com"];

        const userName =
          [payload?.first_name, payload?.last_name].filter(Boolean).join(" ") ||
          payload?.display_name ||
          "";
        const templateData = {
          userEmail,
          userName,
          signedUpAt: new Date().toLocaleString("fr-FR", { timeZone: "UTC" }) + " UTC",
        };

        let notified = 0;
        for (const recipient of recipients) {
          try {
            const result = await sendTemplateEmail("admin-new-user", recipient, {
              templateData,
              idempotencyKey: `new-user-${userId}-${recipient}`,
            });
            if (result.sent) {
              notified++;
            }
          } catch (error) {
            console.error("[new-user] Resend notification failed", error);
          }
        }

        return Response.json({ success: true, notified });
      },
    },
  },
});
