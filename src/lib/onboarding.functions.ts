import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuth } from "@/lib/auth-middleware";

/**
 * Ce dont le wizard de création a besoin, en une lecture : la famille de
 * l'événement (elle fixe les thèmes proposés et le prix), le prix Standard de
 * chaque famille pour les « dès … F » du choix du type, et les thèmes publiés
 * avec leur niveau d'offre.
 *
 * Les prix viennent de la base, jamais du code : la grille change sans
 * déploiement.
 */
export interface WizardTheme {
  id: string;
  tier: string;
  families: string[];
}

export interface WizardData {
  family: string | null;
  tier: string | null;
  /** Prix Standard par famille, en francs CFA. */
  prices: Record<string, number>;
  themes: WizardTheme[];
}

export const getWizardData = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .inputValidator((input) => z.object({ eventId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }): Promise<WizardData> => {
    const { db } = await import("@/db/index.server");
    const schema = await import("../../drizzle/schema");
    const { and, eq } = await import("drizzle-orm");

    const [[event], settings, grids, themes] = await Promise.all([
      db
        .select({ family: schema.events.family, tier: schema.events.tier })
        .from(schema.events)
        .where(and(eq(schema.events.id, data.eventId), eq(schema.events.ownerId, context.userId)))
        .limit(1),
      db.select().from(schema.familySettings),
      db.select().from(schema.priceGrids),
      db
        .select({
          id: schema.themes.id,
          tier: schema.themes.tier,
          families: schema.themes.families,
        })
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
      family: event?.family ?? null,
      tier: event?.tier ?? null,
      prices,
      themes: themes.map((t) => ({ id: t.id, tier: t.tier, families: t.families ?? [] })),
    };
  });
