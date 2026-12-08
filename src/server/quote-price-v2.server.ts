import { and, eq, lte, gte, sql } from "drizzle-orm";
import type { EventFamily, OfferTier } from "./types";

export interface PriceQuote {
  base: number;
  discount: number;
  total: number;
  label: string;
  promoLabel?: string;
  promoCode?: string;
  gridId: string;
}

export async function quotePriceV2(opts: {
  family: EventFamily;
  tier: OfferTier;
  promoCode?: string;
  now?: Date;
}): Promise<PriceQuote> {
  const { db } = await import("@/db/index.server");
  const schema = await import("../../drizzle/schema");

  const now = opts.now ?? new Date();
  const nowStr = now.toISOString();

  const [settings] = await db
    .select({
      priceGridId: schema.familySettings.priceGridId,
    })
    .from(schema.familySettings)
    .where(eq(schema.familySettings.family, opts.family));

  if (!settings) {
    throw new Error(`Famille inconnue : ${opts.family}`);
  }

  const [grid] = await db
    .select()
    .from(schema.priceGrids)
    .where(eq(schema.priceGrids.id, settings.priceGridId));

  if (!grid) {
    throw new Error(`Grille tarifaire introuvable : ${settings.priceGridId}`);
  }

  const base = opts.tier === "premium" ? grid.premiumPrice : grid.standardPrice;
  let discount = 0;
  let promoLabel: string | undefined;
  let promoCode: string | undefined;

  const activePromos = await db
    .select()
    .from(schema.promotions)
    .where(
      and(
        eq(schema.promotions.family, opts.family),
        eq(schema.promotions.tier, opts.tier),
        lte(schema.promotions.startsAt, nowStr),
        gte(schema.promotions.endsAt, nowStr),
      ),
    )
    .limit(1);

  if (activePromos.length > 0) {
    const promo = activePromos[0];
    if (promo.kind === "percent") {
      discount = Math.round(base * promo.value / 100);
    } else {
      discount = Math.min(promo.value, base);
    }
    promoLabel = promo.label;
  }

  if (opts.promoCode) {
    const [code] = await db
      .select()
      .from(schema.promoCodes)
      .where(
        and(
          eq(schema.promoCodes.code, opts.promoCode.toUpperCase()),
          eq(schema.promoCodes.isActive, true),
        ),
      )
      .limit(1);

    if (code) {
      const isValid =
        (!code.validFrom || code.validFrom <= nowStr) &&
        (!code.validUntil || code.validUntil >= nowStr) &&
        (!code.maxUses || code.uses < code.maxUses);

      if (isValid) {
        let codeDiscount: number;
        if (code.kind === "percent") {
          const pct = code.value ?? code.discountPercent;
          codeDiscount = Math.round(base * pct / 100);
        } else {
          codeDiscount = Math.min(code.value ?? 0, base);
        }

        if (codeDiscount > discount) {
          discount = codeDiscount;
          promoLabel = undefined;
          promoCode = code.code;
        }
      }
    }
  }

  const total = Math.max(0, base - discount);

  const label = opts.tier === "premium" ? "Premium" : "Standard";

  return {
    base,
    discount,
    total,
    label,
    promoLabel,
    promoCode,
    gridId: grid.id,
  };
}
