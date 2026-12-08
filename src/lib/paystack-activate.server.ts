/**
 * Activation partagée après un paiement Paystack réussi.
 *
 * N'est plus qu'une façade : la logique vit dans `payments.server.ts`, qui a
 * repris les deux fonctions Postgres `activate_payment_secure` et
 * `mark_payment_failed_secure`, absentes de Neon.
 *
 * Le client Supabase anonyme et son bricolage d'en-têtes ont disparu avec
 * elles : la connexion Drizzle est déjà privilégiée, et ces fonctions ne sont
 * joignables que depuis le serveur.
 */

export type { ChargeData, ActivationResult } from "@/lib/payments.server";

/**
 * Marque le paiement comme réussi et active la publication ou le livre d'or.
 * Idempotent : un paiement déjà « success » rend « already ».
 */
export async function activatePaystackPayment(
  reference: string,
  charge: import("@/lib/payments.server").ChargeData,
): Promise<import("@/lib/payments.server").ActivationResult> {
  const { activatePayment } = await import("@/lib/payments.server");
  return activatePayment(reference, charge);
}

/** Marque un paiement en échec ou abandon. */
export async function markPaystackPaymentFailed(
  reference: string,
  status: "failed" | "abandoned",
): Promise<void> {
  const { markPaymentFailed } = await import("@/lib/payments.server");
  return markPaymentFailed(reference, status);
}
