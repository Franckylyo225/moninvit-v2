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

import { eventName, pageFamily } from "@/lib/event-family";
import { and, desc, eq, isNull, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";
import type { Json } from "@/lib/dashboard.server";
import type { EventFamily } from "@/server/types";
import { verifySecret } from "@/lib/app-secrets.server";

const { payments, events, notifications } = schema;

export type ActivationResult =
  | "activated"
  | "already"
  | "not_found"
  | "unauthorized"
  /** Paiement reçu mais non conforme (montant, devise) : rien n'est accordé. */
  | "rejected";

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
  /** En plus petite unité, comme Paystack le rend (FCFA × 100). */
  amount?: number | null;
  currency?: string | null;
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

  const result = await db.transaction(async (tx) => {
    const [paiement] = await tx
      .select()
      .from(payments)
      .where(eq(payments.paystackReference, reference))
      .limit(1)
      .for("update");
    if (!paiement) return "not_found";
    if (paiement.status === "success") return "already";

    // Paiement d'une offre : les instructions sont lues en base, telles que
    // le serveur les a écrites au départ, jamais dans les métadonnées que
    // Paystack renvoie.
    const metaBase = (paiement.metadata ?? {}) as Record<string, unknown>;
    if (metaBase["target_tier"] === "standard" || metaBase["target_tier"] === "premium") {
      return activateOfferPayment(tx, paiement, metaBase, charge);
    }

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

  // Une seule confirmation par paiement : seul l'appel qui l'active
  // (webhook ou retour de paiement) l'envoie, hors transaction.
  // L'attente est plafonnée : un fournisseur d'e-mail lent ne doit pas
  // retarder la réponse au webhook Paystack ou au retour de paiement.
  if (result === "activated") {
    let timer: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([
      sendPurchaseConfirmation(reference),
      new Promise<void>((resolve) => {
        timer = setTimeout(() => {
          console.warn(`[payments] confirmation ${reference} : délai d'envoi dépassé`);
          resolve();
        }, CONFIRMATION_TIMEOUT_MS);
      }),
    ]);
    clearTimeout(timer);
  }
  return result;
}

const CONFIRMATION_TIMEOUT_MS = 5000;

const METHODS: Record<string, string> = {
  card: "Carte bancaire",
  mobile_money: "Mobile Money",
  ussd: "USSD",
  bank: "Virement",
  bank_transfer: "Virement",
  qr: "QR code",
};

/**
 * E-mail « Paiement confirmé » au propriétaire de l'événement. Ne lève
 * jamais : le paiement est déjà enregistré, un e-mail manqué ne doit pas le
 * faire échouer. Rien n'est envoyé pour un paiement noté à rembourser.
 */
async function sendPurchaseConfirmation(reference: string): Promise<void> {
  try {
    const [row] = (await db.execute(sql`
      select p.amount_fcfa, p.payment_method, p.payment_type, p.kind, p.tier,
             p.metadata, coalesce(p.confirmed_at, p.updated_at) as paid_at, p.event_id,
             coalesce(u.email, pr.email) as email,
             e.family, e.theme, e.partner1_name as p1, e.partner2_name as p2
        from payments p
        join auth.users u on u.id = p.user_id
        left join profiles pr on pr.id = p.user_id
        left join events e on e.id = p.event_id
       where p.paystack_reference = ${reference} and p.status = 'success'`)) as unknown as {
      amount_fcfa: number;
      payment_method: string | null;
      payment_type: string;
      kind: string;
      tier: string | null;
      metadata: Record<string, unknown> | null;
      paid_at: string;
      event_id: string | null;
      email: string | null;
      family: string | null;
      theme: string | null;
      p1: string | null;
      p2: string | null;
    }[];
    if (!row?.email || row.metadata?.["needs_refund"] === true) return;

    const target = (row.metadata?.["target_tier"] as string | undefined) ?? row.tier;
    const offerLabel =
      row.payment_type === "addon_guestbook"
        ? "Livre d'or"
        : row.kind === "upgrade"
          ? "Passage en Premium"
          : target === "premium"
            ? "Premium"
            : target === "standard"
              ? "Standard"
              : "Publication de l'invitation";

    const p1 = row.p1?.trim() ?? "";
    const p2 = row.p2?.trim() ?? "";
    const eventLabel = eventName(
      pageFamily({ family: row.family, theme: row.theme, partner1Name: p1, partner2Name: p2 }),
      p1,
      p2,
    );

    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    await sendTemplateEmail("purchase-confirmation", row.email, {
      templateData: {
        email: row.email,
        eventLabel,
        eventId: row.event_id ?? "",
        offerLabel,
        amountFcfa: row.amount_fcfa,
        method: row.payment_method ? (METHODS[row.payment_method] ?? row.payment_method) : "",
        paidAt: row.paid_at,
        reference,
      },
      idempotencyKey: `purchase-${reference}`,
    });
  } catch (e) {
    console.error("[paiement] e-mail de confirmation non envoyé", reference, e);
  }
}

/**
 * Active une offre payée.
 *
 * L'événement est verrouillé avant d'être lu : deux confirmations du même
 * paiement, ou de deux paiements du même événement, passent l'une après
 * l'autre. La seconde trouve l'offre déjà acquise et ne l'accorde pas deux
 * fois ; le paiement est noté à rembourser.
 */
async function activateOfferPayment(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  paiement: typeof payments.$inferSelect,
  meta: Record<string, unknown>,
  charge: ChargeData,
): Promise<ActivationResult> {
  const { grantTierLocked, publishLockedEvent, readFamilyTerms } =
    await import("@/lib/offers.server");
  const { readSnapshot, tierRank } = await import("@/lib/offers");
  const target = meta["target_tier"] as "standard" | "premium";
  const attendu = paiement.amountFcfa;

  const noter = (status: "success" | "failed", extra: Record<string, unknown>) =>
    tx
      .update(payments)
      .set({
        status,
        paystackTransactionId:
          charge.id != null ? String(charge.id) : paiement.paystackTransactionId,
        paymentMethod: charge.channel ?? paiement.paymentMethod,
        metadata: { ...meta, ...extra } as Json,
        confirmedAt: status === "success" ? sql`now()` : paiement.confirmedAt,
        updatedAt: sql`now()`,
      } as never)
      .where(eq(payments.id, paiement.id));

  // Le montant et la devise viennent de Paystack ; s'ils manquent ou ne
  // correspondent pas, rien n'est accordé.
  const recu = typeof charge.amount === "number" ? charge.amount : null;
  const devise = (charge.currency ?? "").toUpperCase();
  if (recu === null || recu !== attendu * 100 || devise !== "XOF") {
    console.error(
      "[paystack] montant ou devise non conformes",
      paiement.paystackReference,
      recu,
      devise,
    );
    await noter("failed", {
      amount_mismatch: true,
      received_amount: recu,
      received_currency: devise,
    });
    return "rejected";
  }

  if (!paiement.eventId) {
    await noter("success", { needs_refund: true, reason: "event_deleted" });
    return "activated";
  }
  const [ev] = await tx
    .select()
    .from(events)
    .where(eq(events.id, paiement.eventId))
    .limit(1)
    .for("update");
  if (!ev) {
    await noter("success", { needs_refund: true, reason: "event_deleted" });
    return "activated";
  }

  // Déjà acquis (double paiement, ou code appliqué entre-temps).
  if (tierRank(ev.tier as "standard" | "premium" | null) >= tierRank(target)) {
    console.error(
      "[paystack] offre déjà acquise, paiement à rembourser",
      paiement.paystackReference,
    );
    await noter("success", { needs_refund: true, reason: "already_owned" });
    return "already";
  }
  // Un passage en Premium suppose Standard ; un achat direct suppose rien.
  const attenduKind = ev.tier ? "upgrade" : "publication";
  if (paiement.kind !== attenduKind) {
    await noter("success", { needs_refund: true, reason: "offer_changed" });
    return "already";
  }

  // Le type a changé pendant le paiement : le prix payé est celui d'un autre
  // événement. L'offre n'est accordée que si le nouveau type ne coûte pas plus
  // cher ; l'instantané des prix est alors celui du nouveau type.
  let snapshot = readSnapshot(meta["snapshot"]);
  const typeChanged = typeof meta["family"] === "string" && meta["family"] !== ev.family;
  if (typeChanged) {
    const terms = await readFamilyTerms(ev.family as EventFamily, tx);
    if (!snapshot || terms.gridId !== snapshot.gridId) {
      if (!snapshot || terms[target] > snapshot[target]) {
        console.error(
          "[paystack] type changé pendant le paiement, à rembourser",
          paiement.paystackReference,
        );
        await noter("success", { needs_refund: true, reason: "family_changed" });
        if (paiement.userId) {
          await tx.insert(notifications).values({
            userId: paiement.userId,
            eventId: ev.id,
            type: "offer_refund",
            title: "Votre offre n'est pas activée",
            body: "Le type de votre événement a changé pendant le paiement, et le prix n'est plus le même. Votre paiement est à vous rembourser : écrivez-nous avec sa référence.",
            data: { reference: paiement.paystackReference, tier: target } as Json,
          } as never);
        }
        return "already";
      }
      snapshot = {
        gridId: terms.gridId,
        standard: terms.standard,
        premium: terms.premium,
        capturedAt: new Date().toISOString(),
      };
    }
  }

  await noter("success", typeChanged ? { family_changed: true } : {});
  const granted = await grantTierLocked(tx, ev, { target, amount: attendu, snapshot });

  // Un type changé a vidé les noms et le thème : l'offre est acquise, mais la
  // page n'est plus celle que l'organisateur voulait mettre en ligne.
  let slug = ev.slug;
  const publish = meta["publish_after"] === true && !typeChanged && !!ev.partner1Name?.trim();
  if (publish && !ev.isPublished) {
    slug = (
      await publishLockedEvent(tx, granted, { slug: (meta["slug"] as string | null) ?? null })
    ).slug;
  }

  if (paiement.userId) {
    await tx.insert(notifications).values({
      userId: paiement.userId,
      eventId: ev.id,
      type: "offer_activated",
      title: target === "premium" ? "Premium est actif" : "Standard est actif",
      body:
        publish || ev.isPublished
          ? "Le paiement est confirmé : votre invitation est en ligne."
          : "Le paiement est confirmé : votre offre est active sur cet événement.",
      data: { reference: paiement.paystackReference, tier: target, slug } as Json,
    } as never);
  }
  return "activated";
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
      metadata: payments.metadata,
      is_published: events.isPublished,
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
