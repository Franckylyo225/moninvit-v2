// Paiements, sur Neon via Drizzle.
//
// Server-only.
//
// ------------------------------------------------------------------
// DEUX FONCTIONS SQL RÉIMPLÉMENTÉES
//
// `activate_payment_secure` et `mark_payment_failed_secure` étaient des
// fonctions plpgsql en SECURITY DEFINER, appelées en RPC avec la clé anonyme.
// Elles n'existent pas sur Neon ; leur logique est reprise ici, à l'identique.
//
// Le jeton partagé est conservé. Il avait un rôle précis : permettre à
// l'application, qui ne disposait que de la clé anonyme, d'autoriser une
// opération privilégiée sans embarquer de clé d'administration. Avec une
// connexion Drizzle, la connexion elle-même est privilégiée et ces fonctions ne
// sont joignables que depuis le serveur — le jeton est donc devenu redondant.
// Il est gardé parce que le retirer changerait le modèle de sécurité en
// silence, et parce qu'il ne coûte rien ; il pourra tomber plus tard, décidé
// pour lui-même.
//
// `PAYMENT_ACTIVATION_SECRET` n'est pas dans les `.env` locaux : il n'existe
// que sur l'hébergement. En développement, l'activation répond donc
// « unauthorized », comme avant.
// ------------------------------------------------------------------

import { and, desc, eq, isNull, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";
import type { Json } from "@/lib/dashboard.server";
import { verifySecret } from "@/lib/app-secrets.server";

const { payments, events, notifications } = schema;

export type ActivationResult = "activated" | "already" | "not_found" | "unauthorized";

/** La translittération de `unaccent_fallback`, à l'identique. */
const ACCENTS = "àáâãäåçèéêëìíîïñòóôõöùúûüýÿÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝ";
const SANS_ACCENT = "aaaaaaceeeeiiiinooooouuuuyyAAAAAACEEEEIIIINOOOOOUUUUY";

function sansAccent(t: string): string {
  let out = "";
  for (const c of t) {
    const i = ACCENTS.indexOf(c);
    out += i === -1 ? c : SANS_ACCENT[i];
  }
  return out;
}

function enSlug(valeur: string): string {
  return sansAccent(valeur)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface ChargeData {
  id?: string | number;
  channel?: string | null;
  metadata?: Record<string, unknown> | null;
}

/**
 * Marque le paiement comme réussi, puis publie l'événement ou active le livre
 * d'or selon le type.
 *
 * Idempotent : un paiement déjà « success » rend `already` sans rien réécrire.
 * Tout tient dans une transaction — un paiement marqué réussi sans la
 * publication qui va avec laisserait un couple qui a payé sans page en ligne.
 */
export async function activatePayment(
  reference: string,
  charge: ChargeData,
): Promise<ActivationResult> {
  const token = process.env["PAYMENT_ACTIVATION_SECRET"];
  if (!(await verifySecret(token, "payment_activation"))) {
    if (!token) console.error("[paystack] PAYMENT_ACTIVATION_SECRET manquant");
    return "unauthorized";
  }

  return db.transaction(async (tx) => {
    const [paiement] = await tx
      .select()
      .from(payments)
      .where(eq(payments.paystackReference, reference))
      .limit(1)
      .for("update");
    if (!paiement) return "not_found";
    if (paiement.status === "success") return "already";

    await tx
      .update(payments)
      .set({
        status: "success",
        paystackTransactionId:
          charge.id != null ? String(charge.id) : paiement.paystackTransactionId,
        paymentMethod: charge.channel ?? paiement.paymentMethod,
        updatedAt: sql`now()`,
      })
      .where(eq(payments.paystackReference, reference));

    const meta = (charge.metadata ?? paiement.metadata ?? {}) as Record<string, unknown>;
    const type = (meta["payment_type"] as string | undefined) ?? paiement.paymentType;
    const avecLivreOr = meta["include_guestbook"] === true || meta["include_guestbook"] === "true";

    if (type === "publication" && paiement.eventId) {
      const [maries] = await tx
        .select({
          partner1Name: events.partner1Name,
          partner2Name: events.partner2Name,
          slug: events.slug,
          hasGuestbook: events.hasGuestbook,
        })
        .from(events)
        .where(eq(events.id, paiement.eventId))
        .limit(1);

      // L'ordre des sources est celui de la fonction d'origine : le slug
      // demandé au paiement, sinon celui déjà posé, sinon les prénoms.
      let base = enSlug(
        (meta["slug"] as string | undefined)?.trim() ||
          maries?.slug?.trim() ||
          `${maries?.partner1Name ?? ""}-et-${maries?.partner2Name ?? ""}`,
      );
      if (!base) base = `invitation-${Math.floor(Date.now() / 1000)}`;

      // Un slug déjà pris par un autre événement est suffixé, jusqu'à 49.
      let candidat = base;
      for (let i = 2; i < 50; i++) {
        const [pris] = await tx
          .select({ id: events.id })
          .from(events)
          .where(and(eq(events.slug, candidat), ne(events.id, paiement.eventId)))
          .limit(1);
        if (!pris) break;
        candidat = `${base}-${i}`;
      }

      await tx
        .update(events)
        .set({
          isPublished: true,
          isLocked: true,
          publishedAt: sql`now()`,
          hasEnvelopeAnimation: false,
          slug: candidat,
          ...(avecLivreOr ? { hasGuestbook: true } : {}),
          updatedAt: sql`now()`,
        })
        .where(eq(events.id, paiement.eventId));

      if (paiement.userId) {
        await tx.insert(notifications).values({
          userId: paiement.userId,
          eventId: paiement.eventId,
          type: "publication_activated",
          title: "Votre invitation est publiée",
          body: avecLivreOr
            ? "Le paiement est confirmé : votre page est en ligne et le livre d'or est activé."
            : "Le paiement est confirmé : votre page est désormais en ligne.",
          data: {
            slug: candidat,
            reference,
            include_guestbook: avecLivreOr,
          } as Json,
        } as never);
      }
    } else if (type === "addon_guestbook" && paiement.eventId) {
      await tx
        .update(events)
        .set({ hasGuestbook: true, updatedAt: sql`now()` })
        .where(eq(events.id, paiement.eventId));
      if (paiement.userId) {
        await tx.insert(notifications).values({
          userId: paiement.userId,
          eventId: paiement.eventId,
          type: "guestbook_activated",
          title: "Livre d'or activé",
          body: "Le paiement est confirmé : vos invités peuvent maintenant vous laisser un message.",
          data: { reference } as Json,
        } as never);
      }
    }

    return "activated";
  });
}

/** Marque un paiement en échec ou abandon. N'agit que sur un paiement en attente. */
export async function markPaymentFailed(
  reference: string,
  status: "failed" | "abandoned",
): Promise<void> {
  const token = process.env["PAYMENT_ACTIVATION_SECRET"];
  if (!(await verifySecret(token, "payment_activation"))) {
    if (!token) console.error("[paystack] PAYMENT_ACTIVATION_SECRET manquant");
    return;
  }
  if (status !== "failed" && status !== "abandoned") return;
  await db
    .update(payments)
    .set({ status, updatedAt: sql`now()` })
    .where(and(eq(payments.paystackReference, reference), eq(payments.status, "pending")));
}

/* ------------------------------------------------------- côté utilisateur --- */

/** Crée le paiement en attente qui précède la redirection vers Paystack. */
export async function createPendingPayment(input: {
  userId: string;
  eventId: string;
  amountFcfa: number;
  paymentType: string;
  reference: string;
  metadata: Json;
}) {
  await db.insert(payments).values({
    userId: input.userId,
    eventId: input.eventId,
    amountFcfa: input.amountFcfa,
    currency: "XOF",
    paymentType: input.paymentType,
    status: "pending",
    paystackReference: input.reference,
    metadata: input.metadata,
  } as never);
}

/** L'événement d'un utilisateur, pour composer le paiement. */
export async function readOwnWeddingForPayment(userId: string, eventId: string) {
  const [row] = await db
    .select({
      id: events.id,
      partner1_name: events.partner1Name,
      partner2_name: events.partner2Name,
    })
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
    .limit(1);
  return row ?? null;
}

/**
 * L'état d'un paiement, et l'événement auquel il se rattache.
 *
 * Borné au porteur du paiement : un numéro de référence deviné ne doit pas
 * renseigner sur le paiement d'un autre. L'ancienne version lisait par
 * référence seule, en s'en remettant à la RLS.
 */
export async function readOwnPaymentStatus(userId: string, reference: string) {
  const [row] = await db
    .select({
      status: payments.status,
      payment_type: payments.paymentType,
      event_id: payments.eventId,
      amount_fcfa: payments.amountFcfa,
      partner1_name: events.partner1Name,
      partner2_name: events.partner2Name,
      slug: events.slug,
      has_guestbook: events.hasGuestbook,
      event_date: events.eventDate,
      theme: events.theme,
    })
    .from(payments)
    .leftJoin(events, eq(events.id, payments.eventId))
    .where(and(eq(payments.paystackReference, reference), eq(payments.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** Note le moment où le couple a atteint le paywall, une seule fois. */
export async function markPaywallReachedFor(userId: string, eventId: string) {
  const rows = await db
    .update(events)
    .set({ paywallReachedAt: sql`now()` })
    .where(
      and(
        eq(events.id, eventId),
        eq(events.ownerId, userId),
        eq(events.isPublished, false),
        isNull(events.paywallReachedAt),
      ),
    )
    .returning({ id: events.id });
  return { updated: rows.length > 0 };
}

/** Le dernier paiement abouti d'un événement, pour les relances. */
export async function readLastSuccessfulPayment(eventId: string) {
  const [row] = await db
    .select({ id: payments.id, createdAt: payments.createdAt })
    .from(payments)
    .where(and(eq(payments.eventId, eventId), eq(payments.status, "success")))
    .orderBy(desc(payments.createdAt))
    .limit(1);
  return row ?? null;
}
