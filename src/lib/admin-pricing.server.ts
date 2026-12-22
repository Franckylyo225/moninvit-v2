import { desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";

const { familySettings, priceGrids, priceHistory, profiles } = schema;

/** Grilles de prix, réglages par famille et historique, pour la page Tarifs. */
export async function readPricing() {
  // Requêtes l'une après l'autre : en parallèle, le pooler Supabase (mode
  // transaction) laisse parfois une requête en attente indéfiniment.
  const grids = await db.select().from(priceGrids).orderBy(priceGrids.id);
  const families = await db.select().from(familySettings);
  const history = await db
    .select({
      id: sql<string>`${priceHistory.id}::text`,
      summary: priceHistory.summary,
      created_at: priceHistory.createdAt,
      by: profiles.userFirstName,
      by_email: profiles.email,
    })
    .from(priceHistory)
    .leftJoin(profiles, eq(profiles.id, priceHistory.changedBy))
    .orderBy(desc(priceHistory.createdAt))
    .limit(30);
  return {
    grids,
    families,
    history,
  };
}

const fmt = (n: number) => `${n.toLocaleString("fr-FR")} F`;

export async function updateGridPrices(userId: string, id: string, standard: number, premium: number) {
  if (premium <= standard) throw new Error("Le prix Premium doit être supérieur au prix Standard.");
  const [before] = await db.select().from(priceGrids).where(eq(priceGrids.id, id));
  if (!before) throw new Error("Grille introuvable.");
  if (before.standardPrice === standard && before.premiumPrice === premium) return { ok: true, changed: false };
  await db.transaction(async (tx) => {
    await tx
      .update(priceGrids)
      .set({ standardPrice: standard, premiumPrice: premium, updatedAt: sql`now()` })
      .where(eq(priceGrids.id, id));
    const parts: string[] = [];
    if (before.standardPrice !== standard) parts.push(`Standard ${fmt(before.standardPrice)} → ${fmt(standard)}`);
    if (before.premiumPrice !== premium) parts.push(`Premium ${fmt(before.premiumPrice)} → ${fmt(premium)}`);
    await tx.insert(priceHistory).values({ changedBy: userId, summary: `Grille ${id} (${before.name}) : ${parts.join(", ")}` });
  });
  return { ok: true, changed: true };
}

type Family = (typeof familySettings.$inferSelect)["family"];

export async function updateFamilySetting(
  userId: string,
  data: { family: Family; priceGridId: string; standardGuestCap: number; standardDaysAfterEvent: number; premiumMonthsOnline: number },
) {
  const [before] = await db.select().from(familySettings).where(eq(familySettings.family, data.family));
  if (!before) throw new Error("Famille introuvable.");
  const [grid] = await db.select({ id: priceGrids.id }).from(priceGrids).where(eq(priceGrids.id, data.priceGridId));
  if (!grid) throw new Error("Grille introuvable.");
  const parts: string[] = [];
  if (before.priceGridId !== data.priceGridId) parts.push(`grille ${before.priceGridId} → ${data.priceGridId}`);
  if (before.standardGuestCap !== data.standardGuestCap)
    parts.push(`invités Standard ${before.standardGuestCap} → ${data.standardGuestCap}`);
  if (before.standardDaysAfterEvent !== data.standardDaysAfterEvent)
    parts.push(`en ligne Standard ${before.standardDaysAfterEvent} → ${data.standardDaysAfterEvent} j après`);
  if (before.premiumMonthsOnline !== data.premiumMonthsOnline)
    parts.push(`en ligne Premium ${before.premiumMonthsOnline} → ${data.premiumMonthsOnline} mois`);
  if (!parts.length) return { ok: true, changed: false };
  await db.transaction(async (tx) => {
    await tx
      .update(familySettings)
      .set({
        priceGridId: data.priceGridId,
        standardGuestCap: data.standardGuestCap,
        standardDaysAfterEvent: data.standardDaysAfterEvent,
        premiumMonthsOnline: data.premiumMonthsOnline,
      })
      .where(eq(familySettings.family, data.family));
    await tx.insert(priceHistory).values({ changedBy: userId, summary: `Famille ${data.family} : ${parts.join(", ")}` });
  });
  return { ok: true, changed: true };
}
