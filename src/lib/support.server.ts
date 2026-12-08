// Support (tickets et messages), sur Neon via Drizzle.
//
// Server-only : lit DATABASE_URL par le client partagé.
//
// ------------------------------------------------------------------
// POURQUOI TOUT LE SUPPORT, ET PAS SEULEMENT LE CÔTÉ ADMIN
//
// Un ticket est une conversation entre un utilisateur et l'administration, sur
// les deux mêmes tables. Migrer la moitié administration en laissant la moitié
// utilisateur sur Supabase couperait la conversation en deux : un ticket ouvert
// par un client n'apparaîtrait jamais côté support, et une réponse du support
// ne lui parviendrait pas. Les deux côtés passent donc ensemble.
//
// AUTORISATION
//
// Deux failles de l'ancien code sont refermées ici. `getTicket` lisait
// n'importe quel ticket à partir de son identifiant, et `replyToTicket`
// écrivait dans n'importe quel ticket : les deux s'en remettaient aux policies
// RLS « Users view own tickets » et « Insert messages on accessible tickets ».
// Sans RLS, l'appartenance est vérifiée ici — un ticket est accessible à son
// auteur, ou à un administrateur.
//
// LES DÉCLENCHEURS N'EXISTENT PAS SUR NEON
//
// Trois effets étaient portés par la base et sont reproduits explicitement :
//
//   tg_support_message_touch   à chaque message : `last_message_at` avance, et
//                              le statut bascule — une réponse de
//                              l'administration met le ticket « en attente »,
//                              une réponse du client rouvre un ticket résolu
//                              ou en attente
//   on_support_admin_reply     une réponse de l'administration crée une
//                              notification « support_reply » pour le client
//   trg_support_tickets_updated_at  `updated_at`
//
// Sans eux, les tickets ne se reclassent plus, les statuts ne bougent plus, et
// le client n'est jamais prévenu qu'on lui a répondu.
// ------------------------------------------------------------------

import { and, asc, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { db, qualified, schema } from "@/db/index.server";
import { isAdminUser } from "@/lib/admin-role.server";

const { supportTickets, supportMessages, profiles, notifications } = schema;

export const TICKET_STATUSES = ["open", "pending", "resolved", "closed"] as const;
export const TICKET_PRIORITIES = ["low", "normal", "high", "urgent"] as const;

const TICKET = {
  id: supportTickets.id,
  user_id: supportTickets.userId,
  subject: supportTickets.subject,
  category: supportTickets.category,
  status: supportTickets.status,
  priority: supportTickets.priority,
  last_message_at: supportTickets.lastMessageAt,
  created_at: supportTickets.createdAt,
  updated_at: supportTickets.updatedAt,
  user_read_at: supportTickets.userReadAt,
  admin_read_at: supportTickets.adminReadAt,
} as const;

const MESSAGE = {
  id: supportMessages.id,
  ticket_id: supportMessages.ticketId,
  author_id: supportMessages.authorId,
  author_role: supportMessages.authorRole,
  body: supportMessages.body,
  created_at: supportMessages.createdAt,
} as const;

/* --------------------------------------------------------------- compteurs --- */

/**
 * Le nombre de tickets portant un message non lu du camp opposé.
 *
 * Fait en une requête, là où l'ancienne version rapatriait les tickets puis
 * tous leurs messages pour les comparer en JavaScript.
 */
async function unreadCount(side: "user" | "admin", userId?: string) {
  const lu = side === "user" ? supportTickets.userReadAt : supportTickets.adminReadAt;
  const auteur = side === "user" ? "admin" : "user";
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(supportTickets)
    .where(
      and(
        userId ? eq(supportTickets.userId, userId) : sql`true`,
        sql`exists (
          select 1 from ${supportMessages}
           where ${supportMessages.ticketId} = ${qualified(supportTickets.id)}
             and ${supportMessages.authorRole} = ${auteur}
             and (${qualified(lu)} is null or ${supportMessages.createdAt} > ${qualified(lu)})
        )`,
      ),
    );
  return row?.n ?? 0;
}

export const readUserUnreadCount = (userId: string) => unreadCount("user", userId);
export const readAdminUnreadCount = () => unreadCount("admin");

/* ------------------------------------------------------------- côté client --- */

export async function readMyTickets(userId: string) {
  return db
    .select(TICKET)
    .from(supportTickets)
    .where(eq(supportTickets.userId, userId))
    .orderBy(desc(supportTickets.lastMessageAt));
}

/**
 * Un ticket et sa conversation.
 *
 * Accessible à son auteur, ou à un administrateur. La lecture marque aussi le
 * ticket comme vu par le camp qui l'ouvre.
 */
export async function readTicket(userId: string, ticketId: string, asAdmin: boolean) {
  const [ticket] = await db
    .select(TICKET)
    .from(supportTickets)
    .where(
      asAdmin
        ? eq(supportTickets.id, ticketId)
        : and(eq(supportTickets.id, ticketId), eq(supportTickets.userId, userId)),
    )
    .limit(1);
  if (!ticket) return null;

  const messages = await db
    .select(MESSAGE)
    .from(supportMessages)
    .where(eq(supportMessages.ticketId, ticketId))
    .orderBy(asc(supportMessages.createdAt), asc(supportMessages.id));

  await markTicketRead(ticketId, asAdmin ? "admin" : "user");

  let profile = null;
  if (asAdmin) {
    const [p] = await db
      .select({
        email: profiles.email,
        display_name: profiles.displayName,
        user_first_name: profiles.userFirstName,
        user_last_name: profiles.userLastName,
      })
      .from(profiles)
      .where(eq(profiles.id, ticket.user_id))
      .limit(1);
    profile = p ?? null;
  }

  return { ticket, messages, profile };
}

export async function markTicketRead(ticketId: string, side: "user" | "admin") {
  await db
    .update(supportTickets)
    .set(side === "admin" ? { adminReadAt: sql`now()` } : { userReadAt: sql`now()` })
    .where(eq(supportTickets.id, ticketId));
}

export interface NewTicket {
  subject: string;
  category: string;
  priority: string;
  message: string;
}

/**
 * Ouvre un ticket et y dépose le premier message.
 *
 * Transaction : un ticket sans son message d'ouverture serait une conversation
 * vide, affichée mais inexploitable.
 */
export async function createTicketFor(userId: string, data: NewTicket) {
  return db.transaction(async (tx) => {
    const [ticket] = await tx
      .insert(supportTickets)
      .values({
        userId,
        subject: data.subject,
        category: data.category,
        priority: data.priority,
        status: "open",
      } as never)
      .returning();
    const [message] = await tx
      .insert(supportMessages)
      .values({
        ticketId: ticket.id,
        authorId: userId,
        authorRole: "user",
        body: data.message,
      } as never)
      .returning({ id: supportMessages.id });
    // Le premier message touche le ticket comme n'importe quel autre.
    await touchTicket(tx, ticket.id, "user");
    return { ticket: snakeTicket(ticket), messageId: message.id };
  });
}

/**
 * Ajoute une réponse à un ticket.
 *
 * Rend `null` si le ticket n'est pas accessible — à son auteur, ou à un
 * administrateur. L'ancien code insérait sans vérifier.
 */
export async function replyTo(userId: string, ticketId: string, body: string, asAdmin: boolean) {
  return db.transaction(async (tx) => {
    const [ticket] = await tx
      .select({
        id: supportTickets.id,
        userId: supportTickets.userId,
        subject: supportTickets.subject,
      })
      .from(supportTickets)
      .where(
        asAdmin
          ? eq(supportTickets.id, ticketId)
          : and(eq(supportTickets.id, ticketId), eq(supportTickets.userId, userId)),
      )
      .limit(1);
    if (!ticket) return null;

    const role = asAdmin ? "admin" : "user";
    const [message] = await tx
      .insert(supportMessages)
      .values({ ticketId, authorId: userId, authorRole: role, body } as never)
      .returning({ id: supportMessages.id });

    await touchTicket(tx, ticketId, role);
    await tx
      .update(supportTickets)
      .set(asAdmin ? { adminReadAt: sql`now()` } : { userReadAt: sql`now()` })
      .where(eq(supportTickets.id, ticketId));

    // Ce que faisait `on_support_admin_reply` : prévenir le client, sauf s'il
    // est lui-même l'auteur.
    if (asAdmin && ticket.userId && ticket.userId !== userId) {
      await tx.insert(notifications).values({
        userId: ticket.userId,
        type: "support_reply",
        title: "Nouvelle réponse du support",
        body: ticket.subject
          ? `Ticket : ${ticket.subject}`
          : "Le support a répondu à votre ticket.",
        data: { ticket_id: ticketId, message_id: message.id },
      } as never);
    }

    return { messageId: message.id, ticketSubject: ticket.subject, ticketUserId: ticket.userId };
  });
}

/* ------------------------------------------------------------- côté admin --- */

export async function readAllTickets(status?: string) {
  const rows = await db
    .select({
      ...TICKET,
      user_email: profiles.email,
      user_name: profiles.displayName,
    })
    .from(supportTickets)
    .leftJoin(profiles, eq(profiles.id, supportTickets.userId))
    .where(status && status !== "all" ? eq(supportTickets.status, status) : sql`true`)
    .orderBy(desc(supportTickets.lastMessageAt))
    .limit(200);
  return rows;
}

export async function updateTicketStatus(ticketId: string, status: string) {
  if (!(TICKET_STATUSES as readonly string[]).includes(status)) {
    throw new Error("Statut invalide.");
  }
  const rows = await db
    .update(supportTickets)
    .set({ status, updatedAt: sql`now()` })
    .where(eq(supportTickets.id, ticketId))
    .returning({ id: supportTickets.id });
  return { ok: rows.length > 0 };
}

/** La fiche d'un utilisateur, pour composer les emails du support. */
export async function readProfileFor(userId: string) {
  const [row] = await db
    .select({
      email: profiles.email,
      display_name: profiles.displayName,
      user_first_name: profiles.userFirstName,
    })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  return row ?? null;
}

/* ------------------------------------------------------------- utilitaires --- */

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Ce que faisait `tg_support_message_touch` : avancer `last_message_at` et
 * faire basculer le statut selon qui vient d'écrire.
 */
async function touchTicket(tx: Tx, ticketId: string, role: "user" | "admin") {
  await tx
    .update(supportTickets)
    .set({
      lastMessageAt: sql`now()`,
      updatedAt: sql`now()`,
      status:
        role === "admin"
          ? sql`'pending'`
          : sql`case when ${supportTickets.status} in ('resolved', 'pending') then 'open' else ${supportTickets.status} end`,
    })
    .where(eq(supportTickets.id, ticketId));
}

function snakeTicket(row: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    out[k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase())] = v;
  }
  return out;
}

export { isAdminUser };
