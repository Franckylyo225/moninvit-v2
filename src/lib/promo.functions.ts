import { createServerFn } from "@tanstack/react-start";
import { requireAuth as requireSupabaseAuth } from "@/lib/auth-middleware";
import { normalizePromoCode } from "./promo.server";

interface ValidateInput {
  code: string;
}

export const validatePromoCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: ValidateInput) => data)
  .handler(async ({ data }) => {
    const raw = normalizePromoCode(data.code);
    if (!raw) throw new Error("Veuillez saisir un code promo.");
    // Les conditions d'usage — actif, dans sa fenêtre, non épuisé — sont posées
    // dans la requête : c'est la base qui connaît l'heure et le compteur.
    const { readUsablePromo } = await import("@/lib/admin-content.server");
    const row = await readUsablePromo(raw);
    if (!row) throw new Error("Code promo invalide, expiré ou épuisé.");
    return { code: row.code, discount: row.discount_percent };
  });

interface PublishInput {
  eventId: string;
  slug: string;
  code?: string;
  includeGuestbook?: boolean;
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,59}$/;

/** Ancienne publication gratuite par code (V1), fermée depuis les offres. */
const LEGACY_PROMO_PUBLISH_ENABLED = false;

/**
 * Free publication with a 100 % promo code. A valid, fully-discounted code is
 * mandatory: without it the only way to publish is the paid flow, which is
 * activated by the Paystack webhook.
 */
export const publishWithPromo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: PublishInput) => data)
  .handler(async ({ data, context }) => {
    // Publication sans offre (V1). Un code s'applique désormais à une offre,
    // depuis la page Offre : voir `redeemOfferCode`.
    if (!LEGACY_PROMO_PUBLISH_ENABLED) {
      throw new Error("Les codes s'utilisent désormais depuis la page Offre de votre événement.");
    }
    const raw = normalizePromoCode(data.code ?? "");
    if (!raw) throw new Error("Un code promo valide est nécessaire pour publier sans paiement.");
    if (typeof data.slug !== "string" || !SLUG_RE.test(data.slug)) {
      throw new Error("Lien public invalide.");
    }
    // Vérification du code, enregistrement de l'usage, incrément et publication
    // dans une seule transaction côté serveur.
    const { redeemPromoAndPublish } = await import("@/lib/admin-content.server");
    return redeemPromoAndPublish(
      context.userId,
      raw,
      data.eventId,
      data.slug,
      !!data.includeGuestbook,
    );
  });
