import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { EventFamily } from "@/server/types";

/**
 * Prix Standard et Premium d'une famille d'événement, lus dans la grille
 * tarifaire gérée depuis l'administration (promotions comprises).
 * `null` quand la grille est indisponible : l'interface masque alors le prix
 * plutôt que d'en afficher un faux.
 */
export const getOfferPrices = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ family: z.string().min(1).max(40) }).parse(input))
  .handler(async ({ data }) => {
    const { quotePriceV2 } = await import("@/server/quote-price-v2.server");
    const family = data.family as EventFamily;
    const quote = async (tier: "standard" | "premium") => {
      try {
        return (await quotePriceV2({ family, tier })).total;
      } catch (e) {
        console.error("getOfferPrices", e);
        return null;
      }
    };
    const [standard, premium] = await Promise.all([quote("standard"), quote("premium")]);
    return { standard, premium };
  });

export function formatPrice(n: number | null | undefined): string | null {
  if (n == null) return null;
  return `${n.toLocaleString("fr-FR").replace(/ | /g, " ")} F`;
}
