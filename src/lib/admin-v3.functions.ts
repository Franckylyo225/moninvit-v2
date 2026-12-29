import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdminMiddleware } from "@/lib/admin-guard.server";

/** Fonctions serveur du nouveau back-office, toutes réservées aux administrateurs. */

const periodSchema = z.object({ days: z.number().int().min(1).max(370) });

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .validator((input) => periodSchema.parse(input))
  .handler(async ({ data }) => {
    const { readOverview } = await import("@/lib/admin-overview.server");
    return readOverview(data.days);
  });

export const getAdminAcquisition = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .validator((input) => periodSchema.parse(input))
  .handler(async ({ data }) => {
    const { readAcquisition } = await import("@/lib/acquisition.server");
    return readAcquisition(data.days);
  });

export const getAdminCohorts = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .validator((input) =>
    z.object({ months: z.union([z.literal(6), z.literal(12), z.null()]) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { readCohorts } = await import("@/lib/cohorts.server");
    return readCohorts(data.months);
  });

export const getAdminEngagement = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .validator((input) => periodSchema.parse(input))
  .handler(async ({ data }) => {
    const { readEngagement } = await import("@/lib/engagement.server");
    return readEngagement(data.days);
  });

export const getAdminEmailStats = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .validator((input) => periodSchema.parse(input))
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
  .validator((input) => z.object({ id: z.string().min(1).max(8), standard: price, premium: price }).parse(input))
  .handler(async ({ data, context }) => {
    const { updateGridPrices } = await import("@/lib/admin-pricing.server");
    return updateGridPrices(context.userId, data.id, data.standard, data.premium);
  });

export const saveFamilySetting = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((input) =>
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
  .validator((input) =>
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

/* ----------------------------------------------------------- ouvertures --- */

export const getAdminOpenings = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { readOpeningsAdmin } = await import("@/lib/opening-rules.server");
    return readOpeningsAdmin();
  });

export const saveOpening = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((input) =>
    z
      .object({
        // « opening » et non « key » : le journal masque les champs nommés « key ».
        opening: z.string().min(1).max(90),
        on: z.boolean().optional(),
        tier: z.enum(["standard", "premium"]).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { updateOpeningAdmin } = await import("@/lib/opening-rules.server");
    return updateOpeningAdmin(context.userId, data.opening, {
      ...(data.on !== undefined ? { on: data.on } : {}),
      ...(data.tier ? { tier: data.tier } : {}),
    });
  });

/* ------------------------------------------------------------ réglages --- */

export const getAdminSettings = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async ({ context }) => {
    const { readTeam, readSystemStatus } = await import("@/lib/admin-settings.server");
    return { me: context.userId, team: await readTeam(), status: readSystemStatus() };
  });

export const grantAdminAccess = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((input) => z.object({ email: z.string().trim().email().max(254) }).parse(input))
  .handler(async ({ data }) => {
    const { grantAdminByEmail } = await import("@/lib/admin-settings.server");
    return grantAdminByEmail(data.email);
  });

export const revokeAdminAccess = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((input) => z.object({ userId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { revokeAdmin } = await import("@/lib/admin-settings.server");
    return revokeAdmin(context.userId, data.userId);
  });

export const getMyAdminProfile = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async ({ context }) => {
    const { readMyProfile } = await import("@/lib/admin-settings.server");
    return readMyProfile(context.userId);
  });

export const saveMyAdminProfile = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((input) =>
    z.object({ firstName: z.string().max(80), lastName: z.string().max(80) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { saveMyProfile } = await import("@/lib/admin-settings.server");
    return saveMyProfile(context.userId, data.firstName, data.lastName);
  });

/** L'interrupteur de la création sans compte, et ce qu'elle a produit cette semaine. */
export const getCreationSwitch = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { readCreationSwitch } = await import("@/lib/creation-admin.server");
    return readCreationSwitch();
  });

export const setCreationMode = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((input) => z.object({ mode: z.enum(["off", "test", "on"]) }).parse(input))
  .handler(async ({ data }) => {
    const { writeCreationSwitch } = await import("@/lib/creation-admin.server");
    return writeCreationSwitch(data.mode);
  });
