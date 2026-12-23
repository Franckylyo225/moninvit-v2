import { createServerFn } from "@tanstack/react-start";

/** Prix affichés sur le site vitrine, déjà formatés (« 19 500 »), sans la devise. */
export interface SitePrices {
  mariageStandard: string;
  mariagePremium: string;
  autreStandard: string;
  autrePremium: string;
}

const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n).replace(/\u202f|\u00a0/g, " ");

export const FALLBACK_PRICES: SitePrices = {
  mariageStandard: "19 500",
  mariagePremium: "29 500",
  autreStandard: "4 500",
  autrePremium: "7 500",
};

/** Lit la grille de prix (A = mariage, B = autres événements), avec repli sur les prix publiés. */
export const fetchSitePrices = createServerFn({ method: "GET" }).handler(
  async (): Promise<SitePrices> => {
    try {
      const { db } = await import("@/db/index.server");
      const schema = await import("../../../drizzle/schema");
      const grids = await db.select().from(schema.priceGrids);
      const a = grids.find((g) => g.id === "A");
      const b = grids.find((g) => g.id === "B");
      return {
        mariageStandard: a ? fmt(a.standardPrice) : FALLBACK_PRICES.mariageStandard,
        mariagePremium: a ? fmt(a.premiumPrice) : FALLBACK_PRICES.mariagePremium,
        autreStandard: b ? fmt(b.standardPrice) : FALLBACK_PRICES.autreStandard,
        autrePremium: b ? fmt(b.premiumPrice) : FALLBACK_PRICES.autrePremium,
      };
    } catch {
      return FALLBACK_PRICES;
    }
  },
);
