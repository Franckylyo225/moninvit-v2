import { createServerFn } from "@tanstack/react-start";
import { requireAuth as requireSupabaseAuth } from "@/lib/auth-middleware";
import { requireAdminMiddleware } from "@/lib/admin-guard.server";

export interface SupportTicket {
  id: string;
  user_id: string;
  subject: string;
  category: string;
  status: "open" | "pending" | "resolved" | "closed";
  priority: "low" | "normal" | "high" | "urgent";
  last_message_at: string;
  created_at: string;
  updated_at: string;
}

export interface SupportMessage {
  id: string;
  ticket_id: string;
  author_id: string;
  author_role: "user" | "admin";
  body: string;
  created_at: string;
}

/** Envoi best-effort : ne jamais casser la conversation à cause d'un email. */
async function safeSend(
  templateName: string,
  to: string,
  templateData: Record<string, unknown>,
  idempotencyKey: string,
) {
  try {
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    await sendTemplateEmail(templateName, to, { templateData, idempotencyKey });
  } catch (error) {
    console.error("support: email send failed", error);
  }
}

/** Les adresses des administrateurs, avec repli sur celle de l'équipe. */
async function adminEmails(): Promise<string[]> {
  try {
    const { readAdminEmails } = await import("@/lib/admin-content.server");
    const emails = await readAdminEmails();
    if (emails.length) return emails;
  } catch (error) {
    console.error("support: admin lookup failed", error);
  }
  return ["franck@nwc-agency.com"];
}

/** La fiche d'un utilisateur, pour composer un email. */
async function profileOf(userId: string | null | undefined) {
  if (!userId) return null;
  const { readProfileFor } = await import("@/lib/support.server");
  return readProfileFor(userId);
}

/**
 * Droits d'administration pour le support : rôle admin ET double
 * authentification validée (aal2). Sans le code, un admin est traité comme
 * un utilisateur ordinaire : il ne voit que ses propres tickets.
 */
async function actsAsAdmin(userId: string, claims: unknown): Promise<boolean> {
  if ((claims as { aal?: string } | null)?.aal !== "aal2") return false;
  const { isAdminUser } = await import("@/lib/support.server");
  return isAdminUser(userId);
}

export const supportUnreadCount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { readUserUnreadCount } = await import("@/lib/support.server");
    return { count: await readUserUnreadCount(context.userId) };
  });

export const adminSupportUnreadCount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // Pas de `requireAdminMiddleware` ici : la pastille est demandée par
    // l'interface pour tout le monde, et un non-administrateur doit obtenir
    // zéro plutôt qu'une erreur.
    const { readAdminUnreadCount } = await import("@/lib/support.server");
    if (!(await actsAsAdmin(context.userId, context.claims))) return { count: 0 };
    return { count: await readAdminUnreadCount() };
  });

export const listMyTickets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { readMyTickets } = await import("@/lib/support.server");
    return { tickets: (await readMyTickets(context.userId)) as unknown as SupportTicket[] };
  });

export const getTicket = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { ticketId: string }) => data)
  .handler(async ({ data, context }) => {
    const { readTicket } = await import("@/lib/support.server");
    // L'appartenance est vérifiée : l'ancienne version lisait n'importe quel
    // ticket à partir de son identifiant et comptait sur la RLS.
    const admin = await actsAsAdmin(context.userId, context.claims);
    const res = await readTicket(context.userId, data.ticketId, admin);
    if (!res) throw new Error("Ticket introuvable.");
    return {
      ticket: res.ticket as unknown as SupportTicket,
      messages: res.messages as unknown as SupportMessage[],
    };
  });

export const createTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (data: { subject: string; category?: string; message: string; priority?: string }) => {
      const subject = (data.subject || "").trim();
      const message = (data.message || "").trim();
      if (subject.length < 3 || subject.length > 140)
        throw new Error("Sujet invalide (3 à 140 caractères).");
      if (message.length < 5 || message.length > 5000)
        throw new Error("Message invalide (5 à 5000 caractères).");
      const category = (data.category || "general").trim().slice(0, 40);
      const priority = ["low", "normal", "high", "urgent"].includes(data.priority || "")
        ? (data.priority as string)
        : "normal";
      return { subject, message, category, priority };
    },
  )
  .handler(async ({ data, context }) => {
    const { createTicketFor } = await import("@/lib/support.server");
    const { ticket, messageId } = await createTicketFor(context.userId, data);

    const profile = await profileOf(context.userId);
    const recipients = await adminEmails();
    await Promise.all(
      recipients.map((to) =>
        safeSend(
          "support-admin-message",
          to,
          {
            subject: data.subject,
            message: data.message,
            userEmail: profile?.email ?? "",
            userName: profile?.display_name ?? "",
            isNewTicket: true,
          },
          `support-admin-${messageId}-${to}`,
        ),
      ),
    );
    return { ticket: ticket as unknown as SupportTicket };
  });

export const replyToTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { ticketId: string; body: string }) => {
    const body = (data.body || "").trim();
    if (body.length < 1 || body.length > 5000) throw new Error("Message invalide.");
    return { ticketId: data.ticketId, body };
  })
  .handler(async ({ data, context }) => {
    const { replyTo } = await import("@/lib/support.server");
    const admin = await actsAsAdmin(context.userId, context.claims);
    // Rend `null` si le ticket n'est pas le sien et qu'il n'est pas
    // administrateur : l'ancienne version insérait sans vérifier.
    const res = await replyTo(context.userId, data.ticketId, data.body, admin);
    if (!res) throw new Error("Ticket introuvable.");
    if (admin) {
      const { recordAdminAction } = await import("@/lib/admin-audit.server");
      await recordAdminAction({
        actorId: context.userId,
        actorEmail: (context.claims as { email?: string }).email ?? null,
        action: "replyToTicket",
        ok: true,
        data: { ticketId: data.ticketId },
      });
    }

    if (admin) {
      const profile = await profileOf(res.ticketUserId);
      if (profile?.email) {
        await safeSend(
          "support-user-reply",
          profile.email,
          {
            subject: res.ticketSubject ?? "",
            message: data.body,
            firstName: profile.user_first_name ?? profile.display_name ?? "",
          },
          `support-user-${res.messageId}`,
        );
      }
    } else {
      const profile = await profileOf(context.userId);
      const recipients = await adminEmails();
      await Promise.all(
        recipients.map((to) =>
          safeSend(
            "support-admin-message",
            to,
            {
              subject: res.ticketSubject ?? "",
              message: data.body,
              userEmail: profile?.email ?? "",
              userName: profile?.display_name ?? "",
              isNewTicket: false,
            },
            `support-admin-${res.messageId}-${to}`,
          ),
        ),
      );
    }
    return { ok: true };
  });

export const adminListTickets = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .inputValidator((data: { status?: string } | undefined) => data ?? {})
  .handler(async ({ data }) => {
    const { readAllTickets } = await import("@/lib/support.server");
    return { tickets: await readAllTickets(data.status) };
  });

export const adminGetTicket = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .inputValidator((data: { ticketId: string }) => data)
  .handler(async ({ data, context }) => {
    const { readTicket } = await import("@/lib/support.server");
    const res = await readTicket(context.userId, data.ticketId, true);
    if (!res) throw new Error("Ticket introuvable.");
    return {
      ticket: res.ticket as unknown as SupportTicket,
      messages: res.messages as unknown as SupportMessage[],
      profile: res.profile,
    };
  });

export const adminUpdateTicketStatus = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .inputValidator((data: { ticketId: string; status: string }) => {
    if (!["open", "pending", "resolved", "closed"].includes(data.status))
      throw new Error("Statut invalide.");
    return data;
  })
  .handler(async ({ data }) => {
    const { updateTicketStatus } = await import("@/lib/support.server");
    return updateTicketStatus(data.ticketId, data.status);
  });
