// Prix Standard par famille et thèmes publiés, pour les écrans de création.
import { eq } from "drizzle-orm";
import { db, schema } from "@/db/index.server";
import type { WizardTheme } from "@/lib/onboarding.functions";

export async function readWizardCatalog(): Promise<{
  prices: Record<string, number>;
  themes: WizardTheme[];
}> {
  const [settings, grids, themes] = await Promise.all([
    db.select().from(schema.familySettings),
    db.select().from(schema.priceGrids),
    db
      .select({ id: schema.themes.id, tier: schema.themes.tier, families: schema.themes.families })
      .from(schema.themes)
      .where(eq(schema.themes.status, "published")),
  ]);
  const gridById = new Map(grids.map((g) => [g.id, g]));
  const prices: Record<string, number> = {};
  for (const s of settings) {
    const grid = gridById.get(s.priceGridId);
    if (grid) prices[s.family] = grid.standardPrice;
  }
  return {
    prices,
    themes: themes.map((t) => ({ id: t.id, tier: t.tier, families: t.families ?? [] })),
  };
}
