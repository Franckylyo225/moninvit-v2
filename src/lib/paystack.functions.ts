import { createServerFn } from "@tanstack/react-start";
import { requireAuth as requireSupabaseAuth } from "@/lib/auth-middleware";

export type PaystackPaymentType = "publication" | "addon_guestbook";

import { BASE_PRICE_XOF, GUESTBOOK_ADDON_XOF } from "@/lib/pricing";

export { BASE_PRICE_XOF, GUESTBOOK_ADDON_XOF };

/** Ancien parcours de paiement V1, fermé depuis les offres Standard et Premium. */
const LEGACY_CHECKOUT_ENABLED = false;

interface InitInput {
  eventId: string;
  paymentType: PaystackPaymentType;
  amountFcfa?: number;
  slug?: string;
  includeGuestbook?: boolean;
  promoCode?: string;
  callbackUrl: string;
}

function generateReference(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${Date.now()}-${random}`;
}

export const initializePaystackPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: InitInput) => data)
  .handler(async ({ data, context }) => {
    // Ancien tarif unique (V1). Il encaissait sans poser d'offre sur
    // l'événement : les paiements passent désormais par `startOfferCheckout`.
    // Le code reste en place pour les paiements déjà commencés et leur suivi.
    if (!LEGACY_CHECKOUT_ENABLED) {
      throw new Error("Le paiement se fait désormais depuis la page Offre de votre événement.");
    }
    const secretKey = process.env["PAYSTACK_SECRET_KEY"];
    if (!secretKey) {
      throw new Error(
        "Paiement indisponible : la clé Paystack n'est pas configurée sur ce déploiement. Essayez depuis l'adresse officielle de l'application.",
      );
    }

    if (data.paymentType !== "publication" && data.paymentType !== "addon_guestbook") {
      throw new Error("Type de paiement invalide.");
    }

    // The return URL must be our own callback page on the origin that made the request.
    let callbackUrl: URL;
    try {
      callbackUrl = new URL(data.callbackUrl);
    } catch {
      throw new Error("URL de retour invalide.");
    }
    const { getRequest } = await import("@tanstack/react-start/server");
    const requestOrigin = getRequest()?.headers.get("origin");
    if (
      !/^https?:$/.test(callbackUrl.protocol) ||
      callbackUrl.pathname !== "/payment/callback" ||
      (requestOrigin && callbackUrl.origin !== requestOrigin)
    ) {
      throw new Error("URL de retour invalide.");
    }

    // Montant calculé côté serveur (le client ne peut pas l'imposer)
    const gross =
      data.paymentType === "addon_guestbook"
        ? GUESTBOOK_ADDON_XOF
        : BASE_PRICE_XOF + (data.includeGuestbook === true ? GUESTBOOK_ADDON_XOF : 0);

    let discount = 0;
    let promoCodeApplied: string | null = null;
    const { normalizePromoCode } = await import("./promo.server");
    const rawCode = normalizePromoCode(data.promoCode ?? "");
    if (rawCode) {
      // Le code est lu sur Neon, où `promo_codes` est désormais écrit : lire la
      // copie Supabase aurait appliqué une remise périmée, et le montant du
      // paiement en dépend.
      const { readUsablePromo } = await import("@/lib/admin-content.server");
      const promo = await readUsablePromo(rawCode);
      if (!promo) throw new Error("Code promo invalide, expiré ou épuisé.");
      discount = promo.discount_percent;
      promoCodeApplied = promo.code;
      if (discount >= 100) {
        throw new Error(
          "Ce code couvre la totalité : publiez directement, aucun paiement n'est nécessaire.",
        );
      }
    }

    const amount = Math.max(100, Math.round(gross * (1 - discount / 100)));

    // L'appartenance est posée dans la requête, et non plus laissée à la RLS.
    const { readOwnWeddingForPayment } = await import("@/lib/payments.server");
    const wedding = await readOwnWeddingForPayment(context.userId, data.eventId);
    if (!wedding) throw new Error("Événement introuvable.");

    const email = (context.claims as { email?: string } | null)?.email;
    if (!email) throw new Error("Adresse e-mail introuvable sur votre compte.");

    const reference = generateReference(data.paymentType === "addon_guestbook" ? "GBOOK" : "PUB");

    const metadata = {
      event_id: data.eventId,
      user_id: context.userId,
      payment_type: data.paymentType,
      slug: data.slug ?? null,
      include_guestbook: data.includeGuestbook === true,
      promo_code: promoCodeApplied,
      discount_percent: discount,
      gross_amount_fcfa: gross,
      custom_fields: [
        {
          display_name: "Couple",
          variable_name: "couple_names",
          value: `${wedding.partner1_name ?? ""} & ${wedding.partner2_name ?? ""}`,
        },
      ],
    };

    try {
      const { createPendingPayment } = await import("@/lib/payments.server");
      await createPendingPayment({
        userId: context.userId,
        eventId: data.eventId,
        amountFcfa: amount,
        paymentType: data.paymentType,
        reference,
        metadata,
      });
    } catch (e) {
      console.error("createPendingPayment", e);
      throw new Error("Impossible de créer le paiement.");
    }

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: amount * 100,
        currency: "XOF",
        reference,
        metadata,
        callback_url: callbackUrl.toString(),
        channels: ["card", "mobile_money", "ussd"],
      }),
    });

    const json = (await res.json().catch(() => null)) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string };
    } | null;

    if (!res.ok || !json?.status || !json.data?.authorization_url) {
      console.error("[paystack] init failed", res.status, json?.message);
      throw new Error(json?.message || "Erreur d'initialisation du paiement.");
    }

    return {
      authorization_url: json.data.authorization_url,
      reference,
    };
  });

interface StatusInput {
  reference: string;
}

export const getPaymentStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: StatusInput) => data)
  .handler(async ({ data, context }) => {
    // Borné au porteur du paiement : une référence devinée ne renseigne pas
    // sur le paiement d'un autre.
    const { readOwnPaymentStatus } = await import("@/lib/payments.server");
    let row = await readOwnPaymentStatus(context.userId, data.reference);

    if (!row) return { found: false as const };

    let status = row.status as string;

    // Repli : si le webhook n'a pas (encore) activé le paiement, on vérifie
    // directement auprès de Paystack. Idempotent grâce à activatePaystackPayment.
    if (status === "pending") {
      const secretKey = process.env["PAYSTACK_SECRET_KEY"];
      if (secretKey) {
        try {
          const res = await fetch(
            `https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`,
            { headers: { Authorization: `Bearer ${secretKey}` } },
          );
          const json = (await res.json().catch(() => null)) as {
            status?: boolean;
            data?: {
              status?: string;
              id?: number;
              channel?: string;
              metadata?: any;
              amount?: number;
              currency?: string;
            };
          } | null;
          const trx = json?.data;
          if (json?.status && trx?.status === "success") {
            const { activatePaystackPayment } = await import("@/lib/paystack-activate.server");
            await activatePaystackPayment(data.reference, {
              id: trx.id,
              channel: trx.channel ?? null,
              metadata: trx.metadata ?? null,
              amount: typeof trx.amount === "number" ? trx.amount : null,
              currency: trx.currency ?? null,
            });

            // L'activation peut refuser (montant non conforme) : on relit.
            const fresh = await readOwnPaymentStatus(context.userId, data.reference);
            if (fresh) {
              row = fresh;
              status = fresh.status as string;
            }
          } else if (trx?.status === "failed" || trx?.status === "abandoned") {
            status = trx.status;
          }
        } catch (e) {
          console.error("[paystack] verify fallback failed", e);
        }
      }
    }

    let wedding: {
      partner1Name: string;
      partner2Name: string;
      slug: string | null;
      hasGuestbook: boolean;
      eventDate: string | null;
      theme: string | null;
    } | null = null;

    if (row.event_id) {
      wedding = {
        partner1Name: row.partner1_name ?? "",
        partner2Name: row.partner2_name ?? "",
        slug: row.slug ?? null,
        hasGuestbook: !!row.has_guestbook,
        eventDate: row.event_date ?? null,
        theme: row.theme ?? null,
      };
    }

    // Paiement d'une offre : où revenir, et ce qui a été acheté. Le chemin est
    // revérifié ici, il ne sert qu'à une navigation interne.
    const meta = (row.metadata ?? {}) as Record<string, unknown>;
    const { safeReturnTo } = await import("@/lib/offers");
    const home = row.event_id ? `/app/e/${row.event_id}/accueil` : "/app";
    const afterPayment = () => {
      const to = safeReturnTo(meta["return_to"], home);
      // « Votre page est en ligne » ne s'ouvre que si elle l'est.
      return to.includes("/en-ligne") && !row?.is_published ? home : to;
    };
    const offer =
      meta["target_tier"] === "standard" || meta["target_tier"] === "premium"
        ? {
            target: meta["target_tier"] as "standard" | "premium",
            returnTo: afterPayment(),
            published: !!row.is_published,
          }
        : null;

    return {
      found: true as const,
      status,
      offer,
      paymentType: row.payment_type as PaystackPaymentType,
      eventId: row.event_id as string | null,
      amountFcfa: (row.amount_fcfa as number | null) ?? null,
      // Encaissé mais à rembourser (offre déjà acquise…) : ce n'est pas une vente.
      needsRefund: meta["needs_refund"] === true,
      refundReason: typeof meta["reason"] === "string" ? meta["reason"] : null,
      wedding,
    };
  });

/** Marque le moment où le couple a atteint le paywall (relances email). */
export const markPaywallReached = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { eventId: string }) => input)
  .handler(async ({ data, context }) => {
    // Une seule instruction : la condition « pas publié, pas déjà noté » est
    // dans la clause, donc deux appels simultanés n'écrivent qu'une fois.
    const { markPaywallReachedFor } = await import("@/lib/payments.server");
    return markPaywallReachedFor(context.userId, data.eventId);
  });
