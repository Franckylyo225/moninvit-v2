import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdminMiddleware } from "@/lib/admin-guard.server";

/** Fonctions serveur du nouveau back-office, toutes réservées aux administrateurs. */

const periodSchema = z.object({ days: z.number().int().min(1).max(370) });

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .inputValidator((input) => periodSchema.parse(input))
  .handler(async ({ data }) => {
    const { readOverview } = await import("@/lib/admin-overview.server");
    return readOverview(data.days);
  });

export const getAdminEmailStats = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .inputValidator((input) => periodSchema.parse(input))
  .handler(async ({ data }) => {
    const { readEmailStats } = await import("@/lib/admin-emails.server");
    return readEmailStats(data.days);
  });

export const getAdminPricing = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { readPricing } = await import("@/lib/admin-pricing.server");
    return readPricing();
  });

const price = z.number().int().min(500).max(2_000_000);

export const saveGridPrices = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .inputValidator((input) => z.object({ id: z.string().min(1).max(8), standard: price, premium: price }).parse(input))
  .handler(async ({ data, context }) => {
    const { updateGridPrices } = await import("@/lib/admin-pricing.server");
    return updateGridPrices(context.userId, data.id, data.standard, data.premium);
  });

export const saveFamilySetting = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .inputValidator((input) =>
    z
      .object({
        family: z.enum(["mariage", "entreprise", "anniversaire", "bapteme", "inauguration", "hommage", "autres"]),
        priceGridId: z.string().min(1).max(8),
        standardGuestCap: z.number().int().min(10).max(5000),
        standardDaysAfterEvent: z.number().int().min(1).max(365),
        premiumMonthsOnline: z.number().int().min(1).max(60),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { updateFamilySetting } = await import("@/lib/admin-pricing.server");
    return updateFamilySetting(context.userId, data);
  });

export const getAdminThemes = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { readThemesAdmin } = await import("@/lib/admin-themes.server");
    return readThemesAdmin();
  });

export const saveTheme = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .inputValidator((input) =>
    z
      .object({
        id: z.string().min(1).max(80),
        tier: z.enum(["standard", "premium"]).optional(),
        status: z.enum(["published", "archived"]).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { updateThemeAdmin } = await import("@/lib/admin-themes.server");
    return updateThemeAdmin(context.userId, data.id, { tier: data.tier, status: data.status });
  });
