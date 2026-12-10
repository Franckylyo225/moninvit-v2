import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuth } from "@/lib/auth-middleware";

const uuid = z.string().uuid();
const tier = z.enum(["standard", "premium"]);
const slug = z
  .string()
  .trim()
  .max(60)
  .regex(
    /^[a-z0-9][a-z0-9-]*$/,
    "Le lien ne peut contenir que des lettres, des chiffres et des tirets.",
  )
  .optional()
  .nullable();

/** L'offre d'un événement : prix, droits acquis, éléments Premium utilisés. */
export const getEventOffer = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .inputValidator((input) => z.object({ eventId: uuid }).parse(input))
  .handler(async ({ data, context }) => {
    const { getEventOffer } = await import("@/lib/offers.server");
    return getEventOffer(context.userId, data.eventId);
  });

/**
 * Démarre le paiement d'une offre. Rend l'adresse Paystack, ou
 * `unavailable` tant que le paiement n'est pas branché.
 */
export const startOfferCheckout = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .inputValidator((input) =>
    z
      .object({
        eventId: uuid,
        target: tier,
        publishAfter: z.boolean(),
        slug,
        returnTo: z.string().max(300).optional().nullable(),
        promoCode: z.string().trim().max(40).optional().nullable(),
        callbackUrl: z.string().url().max(500),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    // Le retour doit être notre propre page de confirmation, sur l'origine qui
    // a fait la demande.
    const { getRequest } = await import("@tanstack/react-start/server");
    const origin = getRequest()?.headers.get("origin");
    const cb = new URL(data.callbackUrl);
    if (
      !/^https?:$/.test(cb.protocol) ||
      cb.pathname !== "/payment/callback" ||
      (origin && cb.origin !== origin)
    ) {
      throw new Error("Adresse de retour invalide.");
    }
    const email = (context.claims as { email?: string } | null)?.email;
    const { startOfferCheckout } = await import("@/lib/offers.server");
    return startOfferCheckout(context.userId, email, data);
  });

/** Publie un événement dont l'offre est déjà acquise. */
export const publishEventNow = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .inputValidator((input) => z.object({ eventId: uuid, slug }).parse(input))
  .handler(async ({ data, context }) => {
    const { publishEventNow } = await import("@/lib/offers.server");
    return publishEventNow(context.userId, data.eventId, data.slug);
  });

/** Acquiert une offre avec un code qui en couvre tout le prix. */
export const redeemOfferCode = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .inputValidator((input) =>
    z
      .object({
        eventId: uuid,
        code: z.string().trim().min(1).max(40),
        target: tier,
        publishAfter: z.boolean(),
        slug,
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { redeemOfferCode } = await import("@/lib/offers.server");
    return redeemOfferCode(context.userId, data);
  });

/** Vérifie un code sans le consommer, pour afficher la remise. */
export const previewOfferCode = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .inputValidator((input) =>
    z.object({ eventId: uuid, code: z.string().trim().min(1).max(40) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { getEventOffer } = await import("@/lib/offers.server");
    const offer = await getEventOffer(context.userId, data.eventId);
    if (offer.tier) throw new Error("Les codes s'appliquent au premier achat d'une offre.");
    const { quotePriceV2 } = await import("@/server/quote-price-v2.server");
    const [standard, premium] = await Promise.all([
      quotePriceV2({ family: offer.family, tier: "standard", promoCode: data.code }),
      quotePriceV2({ family: offer.family, tier: "premium", promoCode: data.code }),
    ]);
    if (!standard.promoCode && !premium.promoCode) {
      throw new Error("Code invalide, expiré ou épuisé.");
    }
    return {
      code: standard.promoCode ?? premium.promoCode ?? data.code.toUpperCase(),
      standard: standard.total,
      premium: premium.total,
    };
  });
