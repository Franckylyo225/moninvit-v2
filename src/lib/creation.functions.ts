import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuth } from "@/lib/auth-middleware";
import {
  CREATION_FAMILIES,
  creationFieldsSchema,
  creationKeySchema,
  unpackKey,
} from "@/lib/creation-fields";
import { CREATION_STEPS } from "@/lib/creation-steps";
import type { WizardTheme } from "@/lib/onboarding.functions";

/** Ce que le parcours public affiche : prix et thèmes publiés, rien d'autre. */
export const getCreationCatalog = createServerFn({ method: "GET" })
  // Parcours fermé : les thèmes servent encore à finir une invitation commencée.
  .validator((input) => z.object({ finishing: z.boolean() }).parse(input))
  .handler(async ({ data }) => {
    const { readCreationMode } = await import("@/lib/creation.server");
    const mode = await readCreationMode();
    if (mode === "off" && !data.finishing) return { mode, prices: {}, themes: [] as WizardTheme[] };
    const { readWizardCatalog } = await import("@/lib/wizard-catalog.server");
    try {
      const catalog = await readWizardCatalog();
      if (catalog.themes.length === 0) throw new Error("aucun thème publié");
      return { mode, ...catalog };
    } catch (error) {
      // Sans thèmes ni prix, le parcours ne peut pas marcher : on sert l'ancien.
      console.error("[creation] catalogue illisible", error);
      return { mode: "off" as const, prices: {}, themes: [] as WizardTheme[] };
    }
  });

export type CreationCatalog = Awaited<ReturnType<typeof getCreationCatalog>>;

/**
 * Ajoute un aux étapes franchies (Admin > Acquisition). Public et anonyme : ni
 * identifiant, ni texte saisi. « saved » n'est pas accepté d'ici.
 */
export const countCreationSteps = createServerFn({ method: "POST" })
  .validator((input) =>
    z
      .object({
        steps: z
          .array(z.enum(CREATION_STEPS).exclude(["saved"]))
          .min(1)
          .max(CREATION_STEPS.length),
        family: z.enum(CREATION_FAMILIES).nullish(),
        source: z.string().max(40).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.creationStep);
    const { countSteps } = await import("@/lib/acquisition.server");
    await countSteps(data.steps, data.family, data.source);
    return { ok: true };
  });

/** Compter l'enregistrement, sauf refus de la mesure ; et d'où venait le visiteur. */
const countedSchema = z.object({ source: z.string().max(40).optional() }).optional();

/** Copie temporaire du brouillon, au moment de s'inscrire ou de changer de navigateur. */
export const parkCreationDraft = createServerFn({ method: "POST" })
  .validator((input) =>
    z.object({ key: creationKeySchema, fields: creationFieldsSchema }).parse(input),
  )
  .handler(async ({ data }) => {
    // Ouverte même parcours coupé : une invitation commencée avant doit pouvoir se
    // finir sur un autre appareil. Seule la variable d'environnement ferme tout.
    if (process.env.CREATION_SANS_COMPTE === "off") throw new Error("Parcours fermé.");
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.creationDraft);
    const { parkDraft } = await import("@/lib/creation.server");
    return { ok: await parkDraft(data.key, data.fields) };
  });

/** Rouvre un brouillon dans un autre navigateur, avec son jeton. */
export const openCreationDraft = createServerFn({ method: "POST" })
  .validator((input) => z.object({ key: creationKeySchema }).parse(input))
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.creationDraft);
    const { openDraft } = await import("@/lib/creation.server");
    return { fields: await openDraft(data.key) };
  });

/**
 * Rattache le brouillon au compte connecté. Reste ouverte même si le parcours
 * est coupé entre-temps : une invitation commencée n'est jamais perdue.
 */
export const claimCreationDraft = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input) =>
    z
      .object({
        key: creationKeySchema,
        fields: creationFieldsSchema,
        /** La personne qui a demandé l'enregistrement. */
        userId: z.string().uuid(),
        counted: countedSchema,
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    // Le compte a changé dans un autre onglet pendant l'envoi : rien n'est rattaché.
    if (context.userId !== data.userId) return { status: "switched" as const };
    const { claimDraft } = await import("@/lib/creation.server");
    const res = await claimDraft(context.userId, data.key, data.fields);
    if (data.counted && res.status === "ok" && res.created) {
      const { countSteps } = await import("@/lib/acquisition.server");
      await countSteps(["saved"], data.fields.family, data.counted.source);
    }
    return res;
  });

/**
 * L'adresse e-mail a été confirmée dans un autre navigateur : la clé du
 * brouillon, rangée dans le compte à l'inscription, permet de le retrouver.
 */
export const claimAccountDraft = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input) => z.object({ counted: countedSchema }).parse(input ?? {}))
  .handler(
    async ({ data, context }): Promise<{ eventId: string | null; themeReplaced?: boolean }> => {
      const meta = (context.claims as { user_metadata?: Record<string, unknown> }).user_metadata;
      const key = unpackKey(meta?.creation_draft);
      if (!key) return { eventId: null };
      const { claimDraft } = await import("@/lib/creation.server");
      const res = await claimDraft(context.userId, key, null);
      if (data.counted && res.status === "ok" && res.created) {
        const { countSteps } = await import("@/lib/acquisition.server");
        await countSteps(["saved"], res.family, data.counted.source);
      }
      // Déjà rattaché lors d'une visite précédente : la connexion suit son cours normal.
      return res.status === "ok" && res.created
        ? { eventId: res.eventId, themeReplaced: res.themeReplaced }
        : { eventId: null };
    },
  );
