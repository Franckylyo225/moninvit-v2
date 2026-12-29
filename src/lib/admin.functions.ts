import { z } from "zod";
import { createServerFn } from "@tanstack/react-start";
import { requireAuth as requireSupabaseAuth } from "@/lib/auth-middleware";
import { requireAdminMiddleware } from "@/lib/admin-guard.server";
import type { BannerUpsert, BlogUpsert, PromoUpsert } from "@/lib/admin-content.server";
import { BASE_PRICE_XOF } from "@/lib/pricing";

/**
 * Répond « cet utilisateur a-t-il les droits ? ».
 *
 * Seule route de ce fichier ouverte à tout compte connecté : c'est elle que
 * l'interface interroge pour savoir s'il faut afficher le back-office, et la
 * réserver aux administrateurs la ferait échouer pour tous les autres au lieu
 * de leur répondre « non ».
 */
export const checkIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { isAdminUser } = await import("@/lib/admin-role.server");
    const aal = (context.claims as { aal?: string }).aal ?? "aal1";
    return { isAdmin: await isAdminUser(context.userId), mfaVerified: aal === "aal2" };
  });

export interface StatsRangeInput {
  from?: string; // ISO date
  to?: string; // ISO date
}

export const getPlatformStats = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .validator((data: StatsRangeInput | undefined) => data ?? {})
  .handler(async ({ data: range }) => {
    const { readPlatformStats } = await import("@/lib/admin-stats.server");
    return readPlatformStats(range, BASE_PRICE_XOF);
  });
export const listAllUsers = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { readAllUsers } = await import("@/lib/admin-stats.server");
    const rows = await readAllUsers();

    // L'état d'authentification — email confirmé, compte suspendu — reste chez
    // Supabase : c'est lui qui tient encore les comptes. Un échec ici n'empêche
    // pas la liste de s'afficher, elle se contente d'omettre cette colonne.
    let authMap = new Map<
      string,
      {
        email_confirmed_at: string | null;
        banned_until: string | null;
        last_sign_in_at: string | null;
        provider: string | null;
        email: string | null;
        name: string | null;
      }
    >();
    try {
      const { supabaseAdmin: authAdmin } = await import("@/integrations/supabase/client.server");
      const { data, error } = await authAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (error) throw error;
      authMap = new Map(
        data.users.map((u) => [
          u.id,
          {
            email_confirmed_at: u.email_confirmed_at ?? null,
            banned_until: u.banned_until ?? null,
            last_sign_in_at: u.last_sign_in_at ?? null,
            provider: (u.app_metadata?.provider as string | undefined) ?? null,
            email: u.email ?? null,
            name:
              ((u.user_metadata?.full_name ??
                u.user_metadata?.name ??
                u.user_metadata?.first_name) as string | undefined) ?? null,
          },
        ]),
      );
    } catch (error) {
      console.error("Unable to load authentication status for admin users", error);
    }

    return rows.map((p) => ({
      ...p,
      email: p.email ?? authMap.get(p.id)?.email ?? null,
      display_name: p.display_name ?? authMap.get(p.id)?.name ?? null,
      email_confirmed_at: authMap.get(p.id)?.email_confirmed_at ?? null,
      last_sign_in_at: authMap.get(p.id)?.last_sign_in_at ?? null,
      provider: authMap.get(p.id)?.provider ?? null,
      auth_status_available: authMap.has(p.id),
      is_disabled: Boolean(
        authMap.get(p.id)?.banned_until &&
        new Date(authMap.get(p.id)?.banned_until ?? 0).getTime() > Date.now(),
      ),
    }));
  });
export const listAllWeddings = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { readAllWeddings } = await import("@/lib/admin-stats.server");
    return readAllWeddings();
  });
export const listPayments = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { readAllPayments } = await import("@/lib/admin-stats.server");
    return readAllPayments();
  });
export const listEmailLog = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { readEmailLog } = await import("@/lib/admin-stats.server");
    return readEmailLog();
  });
type ActivityItem = {
  id: string;
  kind:
    | "signup"
    | "wedding_created"
    | "wedding_published"
    | "rsvp"
    | "payment"
    | "ticket"
    | "email_failed";
  label: string;
  subtitle: string | null;
  created_at: string;
};

export const listActivity = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async (): Promise<ActivityItem[]> => {
    const { readActivity } = await import("@/lib/admin-stats.server");
    return readActivity();
  });
interface RoleInput {
  userId: string;
  role: "admin" | "moderator";
  grant: boolean;
}

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: RoleInput) => data)
  .handler(async ({ data }) => {
    const { setUserRoleAdmin } = await import("@/lib/admin-content.server");
    return setUserRoleAdmin(data.userId, data.role, data.grant);
  });
// ---------- Codes promo ----------

export const listPromoCodes = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { listPromoCodesAdmin } = await import("@/lib/admin-content.server");
    return listPromoCodesAdmin();
  });

export const upsertPromoCode = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: PromoUpsert) => data)
  .handler(async ({ data, context }) => {
    const { upsertPromoCodeAdmin } = await import("@/lib/admin-content.server");
    return upsertPromoCodeAdmin(context.userId, data);
  });
export const deletePromoCode = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const { deletePromoCodeAdmin } = await import("@/lib/admin-content.server");
    return deletePromoCodeAdmin(data.id);
  });
// ---------------------------------------------------------------------------
// Bandeau d'information
// ---------------------------------------------------------------------------

const BANNER_VARIANTS = ["promo", "info", "alerte"];
const BANNER_AUDIENCES = ["tous", "visiteurs", "connectes"];

/**
 * Les mêmes règles que les contraintes de la table, rejouées ici pour rendre
 * un message lisible plutôt qu'une erreur Postgres.
 */

export const listSiteBanners = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { listSiteBannersAdmin } = await import("@/lib/admin-content.server");
    return listSiteBannersAdmin();
  });
export const upsertSiteBanner = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: BannerUpsert) => data)
  .handler(async ({ data }) => {
    const { upsertSiteBannerAdmin } = await import("@/lib/admin-content.server");
    return upsertSiteBannerAdmin(data);
  });
export const deleteSiteBanner = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const { deleteSiteBannerAdmin } = await import("@/lib/admin-content.server");
    return deleteSiteBannerAdmin(data.id);
  });
// ---------------------------------------------------------------------------
// Blog
// ---------------------------------------------------------------------------

export const listBlogPosts = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { listBlogPostsAdmin } = await import("@/lib/admin-content.server");
    return listBlogPostsAdmin();
  });
export const upsertBlogPost = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: BlogUpsert) => data)
  .handler(async ({ data }) => {
    const { upsertBlogPostAdmin } = await import("@/lib/admin-content.server");
    return upsertBlogPostAdmin(data);
  });
export const setBlogPostPublished = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: { id: string; is_published: boolean }) => data)
  .handler(async ({ data }) => {
    const { setBlogPostPublishedAdmin } = await import("@/lib/admin-content.server");
    return setBlogPostPublishedAdmin(data.id, data.is_published);
  });
export const deleteBlogPost = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const { deleteBlogPostAdmin } = await import("@/lib/admin-content.server");
    return deleteBlogPostAdmin(data.id);
  });
// ---------- Réinitialisation de mot de passe (admin) ----------

export const sendPasswordResetEmail = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: { email: string }) => data)
  .handler(async ({ data, context }) => {
    const email = (data.email || "").trim().toLowerCase();
    if (!email.includes("@")) throw new Error("Adresse email invalide");

    const { runAdminAuthAction } = await import("@/lib/admin-auth-actions.server");
    await runAdminAuthAction({ action: "reset_email", email });
    return { ok: true };
  });

/** Retire la double authentification d'un membre de l'équipe (téléphone perdu). */
export const adminResetUserMfa = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: { userId: string }) => ({
    ...data,
    userId: z.string().uuid().parse(data.userId).toLowerCase(),
  }))
  .handler(async ({ data, context }) => {
    if (data.userId === context.userId.toLowerCase()) {
      throw new Error("Vous ne pouvez pas retirer votre propre double authentification.");
    }
    // Réservé aux membres de l'équipe : les clients n'ont pas de double authentification.
    const { isAdminUser } = await import("@/lib/admin-role.server");
    if (!(await isAdminUser(data.userId))) {
      throw new Error("Ce compte ne fait pas partie de l'équipe.");
    }
    const { runAdminAuthAction } = await import("@/lib/admin-auth-actions.server");
    await runAdminAuthAction({ action: "reset_mfa", userId: data.userId });
    return { ok: true };
  });

export const adminSetUserDisabled = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: { userId: string; disabled: boolean }) => ({
    ...data,
    userId: z.string().uuid().parse(data.userId).toLowerCase(),
  }))
  .handler(async ({ data, context }) => {
    if (data.userId === context.userId.toLowerCase()) {
      throw new Error("Vous ne pouvez pas désactiver votre propre compte.");
    }
    const { runAdminAuthAction } = await import("@/lib/admin-auth-actions.server");
    await runAdminAuthAction({
      action: "set_disabled",
      userId: data.userId,
      disabled: data.disabled,
    });
    return { ok: true };
  });

export const adminDeleteUser = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: { userId: string }) => ({
    ...data,
    userId: z.string().uuid().parse(data.userId).toLowerCase(),
  }))
  .handler(async ({ data, context }) => {
    if (data.userId === context.userId.toLowerCase()) {
      throw new Error("Vous ne pouvez pas supprimer votre propre compte.");
    }
    const { deleteAccount } = await import("@/lib/account-deletion.server");
    return deleteAccount(data.userId);
  });

export const adminCancelDeletion = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data) => z.object({ userId: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { cancelDeletionRequest } = await import("@/lib/account-deletion.server");
    await cancelDeletionRequest(data.userId);
    return { ok: true };
  });

/* ------------------------------------------------------- campagnes email --- */

interface CampaignInput {
  key: string;
  subject: string;
  eyebrow: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
}

/**
 * Les mêmes règles que le formulaire, rejouées côté serveur : un envoi en
 * masse ne doit pas pouvoir partir sur un contenu que seule l'interface avait
 * validé.
 */
function validateCampaign(input: CampaignInput) {
  const key = (input.key || "").trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{2,48}$/.test(key)) {
    throw new Error(
      "Identifiant de campagne invalide (3 à 49 caractères : minuscules, chiffres, tirets).",
    );
  }
  const subject = (input.subject || "").trim();
  if (!subject) throw new Error("L'objet est obligatoire.");
  if (subject.length > 150) throw new Error("Objet trop long (150 caractères maximum).");

  const bodyHtml = (input.bodyHtml || "").trim();
  if (!bodyHtml) throw new Error("Le corps du message est obligatoire.");

  const ctaLabel = (input.ctaLabel || "").trim();
  const ctaUrl = (input.ctaUrl || "").trim();
  if (Boolean(ctaLabel) !== Boolean(ctaUrl)) {
    throw new Error("Un bouton demande un libellé et une adresse.");
  }
  // Une adresse absolue en https : un chemin relatif ne mène nulle part depuis
  // une boîte mail.
  if (ctaUrl && !/^https:\/\//.test(ctaUrl)) {
    throw new Error("L'adresse du bouton doit commencer par « https:// ».");
  }

  return {
    key,
    subject,
    eyebrow: (input.eyebrow || "").trim(),
    bodyHtml,
    ctaLabel,
    ctaUrl,
  };
}

/** Taille du segment, exclusions, et reste à envoyer pour cette campagne. */
export const getCampaignAudience = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .validator((data: { segment: string; key: string }) => data)
  .handler(async ({ data, context }) => {
    const { resolveAudience, alreadySent, SEGMENT_LABELS } =
      await import("@/lib/email-campaign.server");
    const segment = (
      data.segment in SEGMENT_LABELS ? data.segment : "tous"
    ) as keyof typeof SEGMENT_LABELS;

    const { recipients, excluded } = await resolveAudience(segment);
    const key = (data.key || "").trim().toLowerCase();
    const done = key ? await alreadySent(key) : new Set<string>();
    const pending = recipients.filter((r) => !done.has(r.email));

    return {
      segment,
      eligible: recipients.length,
      alreadySent: recipients.length - pending.length,
      pending: pending.length,
      excluded,
      // De quoi vérifier d'un coup d'œil qu'on vise les bonnes personnes.
      sample: pending.slice(0, 5).map((r) => r.email),
    };
  });

/**
 * Le HTML exact qui partira, rendu par le serveur.
 *
 * L'aperçu passe par ici plutôt que d'être reconstruit dans le navigateur :
 * un aperçu qui diverge du message envoyé ne sert à rien.
 */
export const previewCampaign = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: CampaignInput & { firstName?: string }) => data)
  .handler(async ({ data, context }) => {
    const content = validateCampaign(data);
    const { renderCampaign, campaignText } = await import("@/lib/email-campaign.server");
    const firstName = (data.firstName || "Aïcha").trim();
    return {
      html: renderCampaign(content, firstName),
      text: campaignText(content, firstName),
      subject: content.subject,
    };
  });

/** Un seul email, à une seule adresse, pour relecture avant l'envoi réel. */
export const sendCampaignTest = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: CampaignInput & { email?: string }) => data)
  .handler(async ({ data, context }) => {
    const content = validateCampaign(data);

    const { readProfileFor } = await import("@/lib/support.server");
    const profile = await readProfileFor(context.userId);

    const recipient = (data.email || profile?.email || "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(recipient)) {
      throw new Error("Adresse de test invalide.");
    }

    const { sendCampaignTo } = await import("@/lib/email-campaign.server");
    const [outcome] = await sendCampaignTo(
      // L'essai ne doit pas marquer la campagne comme servie pour cette
      // adresse, ni consommer sa clé d'idempotence : il porte sa propre clé.
      {
        ...content,
        key: `${content.key}-test-${Date.now()}`,
        subject: `[TEST] ${content.subject}`,
      },
      [
        {
          userId: context.userId,
          email: recipient,
          firstName:
            profile?.user_first_name?.trim() || profile?.display_name?.trim().split(/\s+/)[0] || "",
        },
      ],
    );
    if (outcome.status === "failed") throw new Error(outcome.error || "Envoi impossible.");
    return { ok: true, recipient };
  });

/**
 * Envoie un lot. L'écran rappelle cette fonction jusqu'à ce que `pending`
 * tombe à zéro, ce qui garde chaque requête courte et rend l'envoi reprenable.
 */
export const sendCampaignBatch = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data: CampaignInput & { segment: string; limit?: number }) => data)
  .handler(async ({ data, context }) => {
    const content = validateCampaign(data);
    const { resolveAudience, alreadySent, sendCampaignTo, SEGMENT_LABELS, MAX_BATCH } =
      await import("@/lib/email-campaign.server");

    const segment = (
      data.segment in SEGMENT_LABELS ? data.segment : "tous"
    ) as keyof typeof SEGMENT_LABELS;
    const limit = Math.min(Math.max(1, Math.round(data.limit ?? MAX_BATCH)), MAX_BATCH);

    const { recipients } = await resolveAudience(segment);
    const done = await alreadySent(content.key);
    const pending = recipients.filter((r) => !done.has(r.email));
    const batch = pending.slice(0, limit);

    if (!batch.length) return { sent: 0, failed: 0, remaining: 0, failures: [] };

    const outcomes = await sendCampaignTo(content, batch);
    const sent = outcomes.filter((o) => o.status === "sent").length;
    const failures = outcomes
      .filter((o) => o.status === "failed")
      .map((o) => ({ email: o.email, error: o.error ?? "" }));

    return {
      sent,
      failed: failures.length,
      // Un échec reste à faire : il n'est pas journalisé comme envoyé.
      remaining: pending.length - sent,
      failures: failures.slice(0, 10),
    };
  });

/** Ce qui est déjà parti, toutes campagnes confondues. */
export const listCampaignHistory = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { readCampaignHistory } = await import("@/lib/admin-content.server");
    return readCampaignHistory();
  });

/* ------------------------------------------------- emails automatiques --- */

export interface EmailAutomationRow {
  id: string;
  trigger_key: string;
  name: string;
  description: string | null;
  phase: string;
  delay_value: number;
  delay_unit: "minutes" | "hours" | "days";
  subject: string;
  body_html: string;
  cta_label: string | null;
  cta_url_pattern: string | null;
  is_active: boolean;
  sort_order: number;
  sent_count: number;
  last_sent_at: string | null;
}

export const listEmailAutomations = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async (): Promise<EmailAutomationRow[]> => {
    const { listEmailAutomationsAdmin } = await import("@/lib/admin-content.server");
    return (await listEmailAutomationsAdmin()) as unknown as EmailAutomationRow[];
  });
export const updateEmailAutomation = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator(
    (input: {
      id: string;
      delay_value?: number;
      delay_unit?: "minutes" | "hours" | "days";
      subject?: string;
      body_html?: string;
      cta_label?: string | null;
      cta_url_pattern?: string | null;
      is_active?: boolean;
    }) => input,
  )
  .handler(async ({ data }) => {
    const { id, ...patch } = data;
    const { updateEmailAutomationAdmin } = await import("@/lib/admin-content.server");
    return updateEmailAutomationAdmin(id, patch);
  });
export const sendAutomationTest = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((input: { id: string; email?: string }) => input)
  .handler(async ({ data, context }) => {
    const { readAutomationById } = await import("@/lib/admin-content.server");
    const automation = await readAutomationById(data.id);
    if (!automation) throw new Error("Automatisation introuvable");

    const { readProfileFor } = await import("@/lib/support.server");
    const profile = await readProfileFor(context.userId);

    const recipient = data.email || profile?.email;
    if (!recipient) throw new Error("Aucune adresse de destination");

    const { sendAutomationEmail } = await import("@/lib/email-automation.server");
    // Le schéma Drizzle nomme ses propriétés en camelCase ; le moteur attend la
    // forme de la base. On traduit ici plutôt que de changer le moteur.
    const pourMoteur = Object.fromEntries(
      Object.entries(automation).map(([k, v]) => [
        k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase()),
        v,
      ]),
    );
    const result = await sendAutomationEmail(
      pourMoteur as never,
      {
        user_id: context.userId,
        event_id: null,
        email: recipient,
        first_name: profile?.user_first_name || profile?.display_name?.split(" ")[0] || "Test",
        partner1_name: "Aïcha",
        partner2_name: "Loïc",
        slug: "aicha-et-loic",
      },
      { idempotencyKey: `test-${automation.triggerKey}-${Date.now()}` },
    );

    return { success: result.status === "sent", recipient, result: result.status };
  });

export const runEmailAutomationsNow = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .handler(async ({ context }) => {
    const { runEmailAutomations } = await import("@/lib/email-automation.server");
    return await runEmailAutomations();
  });

/* ------------------------------------------------------ journal admin --- */

/** Notée par le journal (POST) : une connexion au back-office validée par le code. */
export const recordAdminLogin = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .handler(async () => ({ ok: true }));

export const listAdminAuditLog = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { listAdminAudit } = await import("@/lib/admin-audit.server");
    const rows = await listAdminAudit(200);
    return rows.map((r) => ({
      id: r.id,
      createdAt: r.createdAt,
      actorEmail: r.actorEmail,
      action: r.action,
      ok: r.ok,
      ip: r.ip,
      details: JSON.stringify(r.details ?? {}),
    }));
  });

// ---------- Témoignages de la page d'accueil ----------

const testimonialInput = z.object({
  id: z.string().uuid().optional(),
  quote: z
    .string()
    .trim()
    .min(10, "Le témoignage doit faire au moins 10 caractères.")
    .max(400, "Le témoignage ne doit pas dépasser 400 caractères."),
  authorName: z
    .string()
    .trim()
    .min(1, "Indiquez le nom de la personne.")
    .max(80, "Le nom ne doit pas dépasser 80 caractères."),
  authorDetail: z
    .string()
    .trim()
    .max(80, "La précision ne doit pas dépasser 80 caractères.")
    .transform((v) => v || null)
    .nullable(),
  photoUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => !v || v.startsWith("/") || v.startsWith("https://"),
      "Adresse de photo invalide.",
    )
    .transform((v) => v || null)
    .nullable(),
  rating: z.number().int().min(1).max(5),
  isPublished: z.boolean(),
});

export const listTestimonials = createServerFn({ method: "GET" })
  .middleware([requireAdminMiddleware])
  .handler(async () => {
    const { listTestimonialsAdmin } = await import("@/lib/testimonials.server");
    return listTestimonialsAdmin();
  });

export const saveTestimonial = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data) => testimonialInput.parse(data))
  .handler(async ({ data }) => {
    const { saveTestimonialAdmin } = await import("@/lib/testimonials.server");
    return saveTestimonialAdmin(data);
  });

export const setTestimonialPublished = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data) => z.object({ id: z.string().uuid(), isPublished: z.boolean() }).parse(data))
  .handler(async ({ data }) => {
    const { setTestimonialPublishedAdmin } = await import("@/lib/testimonials.server");
    return setTestimonialPublishedAdmin(data.id, data.isPublished);
  });

export const deleteTestimonial = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { deleteTestimonialAdmin } = await import("@/lib/testimonials.server");
    return deleteTestimonialAdmin(data.id);
  });

export const reorderTestimonials = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .validator((data) => z.object({ ids: z.array(z.string().uuid()).max(50) }).parse(data))
  .handler(async ({ data }) => {
    const { reorderTestimonialsAdmin } = await import("@/lib/testimonials.server");
    return reorderTestimonialsAdmin(data.ids);
  });
