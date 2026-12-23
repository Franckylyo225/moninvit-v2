// Contenus du back-office, sur Neon via Drizzle : blog, bandeaux, codes promo,
// automatisations email, rôles.
//
// Server-only : lit DATABASE_URL par le client partagé.
//
// ------------------------------------------------------------------
// AUTORISATION
//
// Rien ici ne vérifie les droits : c'est `requireAdminMiddleware` qui le fait,
// avant que ces fonctions ne soient appelées. Le partage est volontaire — un
// contrôle recopié dans chaque fonction finit par manquer dans l'une d'elles,
// alors qu'un middleware déclaré sur la route se voit.
//
// Ces tables n'appartiennent à personne en particulier : un bandeau, un article
// ou un code promo sont des contenus de la plateforme. L'appartenance n'a donc
// pas de sens ici, contrairement au tableau de bord — mais le rôle, lui, est
// exigé sans exception.
//
// CONTRAINTES — la base refuse déjà : catégorie d'article dans une liste de
// cinq, variante et audience de bandeau, remise entre 0 et 100, `max_uses`
// strictement positif, fenêtre de diffusion cohérente, lien de bandeau
// commençant par « / » ou « https:// », libellé et adresse présents ensemble ou
// pas du tout, unité de délai parmi minutes/heures/jours. Les validations
// ci-dessous disent la même chose plus tôt et en français, pour que l'écran
// d'administration montre une phrase utile au lieu d'un message de contrainte.
// ------------------------------------------------------------------

import { isGuidePath, isGuideTopic } from "@/lib/guide";
import { and, desc, asc, eq, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";
import type { Json, Row } from "@/lib/dashboard.server";

const {
  pageViews,
  emailSendLog,
  blogPosts,
  siteBanners,
  promoCodes,
  promoCodeRedemptions,
  emailAutomations,
  emailAutomationLog,
  userRoles,
  profiles,
  events,
} = schema;

function toSnake(row: Record<string, unknown>): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    out[k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase())] = v as Json;
  }
  return out;
}

/* =================================================================== blog === */

export const BLOG_CATEGORIES = [
  "traditions",
  "organisation",
  "style",
  "reception",
  "histoires",
] as const;

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface BlogUpsert {
  id?: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  cover_image_url: string | null;
  category: string;
  author_name: string;
  author_avatar_url: string | null;
  reading_time_minutes: number;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  show_in_blog?: boolean;
  show_in_guide?: boolean;
  guide_topic?: string | null;
  guide_path?: string | null;
  guide_path_order?: number | null;
}

export async function listBlogPostsAdmin() {
  const rows = await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
  return rows.map(toSnake);
}

/**
 * Crée ou modifie un article.
 *
 * `is_featured` est exclusif : un seul article peut être mis en avant. Le
 * dévoilement des autres et l'écriture de celui-ci tiennent dans une
 * transaction, sinon une erreur entre les deux laisserait soit deux articles en
 * avant, soit aucun.
 *
 * L'image de couverture arrive comme une URL : le fichier est déjà déposé sur
 * le stockage Supabase, qui reste en place. Seule l'adresse est écrite ici.
 */
export async function upsertBlogPostAdmin(data: BlogUpsert) {
  const title = (data.title || "").trim();
  if (title.length < 3) throw new Error("Le titre est requis (3 caractères minimum).");
  const slug = slugify(data.slug || title);
  if (!slug) throw new Error("Slug invalide.");
  if (!(BLOG_CATEGORIES as readonly string[]).includes(data.category)) {
    throw new Error("Catégorie invalide.");
  }
  const showInBlog = data.show_in_blog ?? true;
  const showInGuide = !!data.show_in_guide;
  if (!showInBlog && !showInGuide) {
    throw new Error("Choisissez au moins une rubrique : Guide ou Blog.");
  }
  const guideTopic = showInGuide && data.guide_topic ? data.guide_topic : null;
  if (guideTopic !== null && !isGuideTopic(guideTopic)) throw new Error("Thème du guide invalide.");
  if (showInGuide && guideTopic === null) throw new Error("Choisissez le thème du guide.");
  const guidePath = showInGuide && data.guide_path ? data.guide_path : null;
  if (guidePath !== null && !isGuidePath(guidePath)) throw new Error("Parcours invalide.");
  const order = Math.round(Number(data.guide_path_order));
  const guidePathOrder =
    guidePath !== null ? (Number.isFinite(order) && order > 0 ? Math.min(order, 99) : 1) : null;

  const values = {
    slug,
    title,
    excerpt: data.excerpt?.trim() || null,
    content: data.content ?? null,
    coverImageUrl: data.cover_image_url?.trim() || null,
    category: data.category,
    authorName: data.author_name?.trim() || "L'équipe MonInvit",
    authorAvatarUrl: data.author_avatar_url?.trim() || null,
    readingTimeMinutes: Math.max(1, Math.round(Number(data.reading_time_minutes) || 4)),
    isFeatured: !!data.is_featured,
    isPublished: !!data.is_published,
    publishedAt: data.is_published ? data.published_at || new Date().toISOString() : null,
    seoTitle: data.seo_title?.trim() || null,
    seoDescription: data.seo_description?.trim() || null,
    showInBlog,
    showInGuide,
    guideTopic,
    guidePath,
    guidePathOrder,
    updatedAt: sql`now()`,
  };

  return db.transaction(async (tx) => {
    if (values.isFeatured) {
      await tx
        .update(blogPosts)
        .set({ isFeatured: false })
        .where(
          data.id
            ? and(eq(blogPosts.isFeatured, true), ne(blogPosts.id, data.id))
            : eq(blogPosts.isFeatured, true),
        );
    }

    try {
      if (data.id) {
        const rows = await tx
          .update(blogPosts)
          .set(values as never)
          .where(eq(blogPosts.id, data.id))
          .returning({ id: blogPosts.id });
        if (!rows.length) throw new Error("Article introuvable.");
        return { ok: true, id: data.id };
      }
      const [created] = await tx
        .insert(blogPosts)
        .values(values as never)
        .returning({ id: blogPosts.id });
      return { ok: true, id: created.id };
    } catch (e) {
      // `blog_posts_slug_key` : deux articles ne peuvent pas partager un slug.
      if (estDoublon(e)) throw new Error("Ce slug existe déjà.");
      throw e;
    }
  });
}

export async function setBlogPostPublishedAdmin(id: string, isPublished: boolean) {
  const rows = await db
    .update(blogPosts)
    .set({
      isPublished,
      publishedAt: isPublished ? new Date().toISOString() : null,
      updatedAt: sql`now()`,
    })
    .where(eq(blogPosts.id, id))
    .returning({ id: blogPosts.id });
  return { ok: rows.length > 0 };
}

export async function deleteBlogPostAdmin(id: string) {
  const rows = await db
    .delete(blogPosts)
    .where(eq(blogPosts.id, id))
    .returning({ id: blogPosts.id });
  return { ok: rows.length > 0 };
}

/* ----------------------------------------------------------- blog, public --- */

const BLOG_PUBLIC = {
  id: blogPosts.id,
  slug: blogPosts.slug,
  title: blogPosts.title,
  excerpt: blogPosts.excerpt,
  content: blogPosts.content,
  cover_image_url: blogPosts.coverImageUrl,
  category: blogPosts.category,
  author_name: blogPosts.authorName,
  author_avatar_url: blogPosts.authorAvatarUrl,
  reading_time_minutes: blogPosts.readingTimeMinutes,
  is_featured: blogPosts.isFeatured,
  published_at: blogPosts.publishedAt,
  seo_title: blogPosts.seoTitle,
  seo_description: blogPosts.seoDescription,
  show_in_blog: blogPosts.showInBlog,
  show_in_guide: blogPosts.showInGuide,
  guide_topic: blogPosts.guideTopic,
  guide_path: blogPosts.guidePath,
  guide_path_order: blogPosts.guidePathOrder,
  updated_at: blogPosts.updatedAt,
} as const;

/**
 * Les articles publiés, pour le site.
 *
 * Migré avec l'écriture, et pas plus tard : un article publié depuis le
 * back-office — qui écrit sur Neon — ne serait jamais apparu sur un blog qui lit
 * Supabase.
 */
export async function readPublishedPosts() {
  return db
    .select(BLOG_PUBLIC)
    .from(blogPosts)
    .where(and(eq(blogPosts.isPublished, true), eq(blogPosts.showInBlog, true)))
    .orderBy(desc(blogPosts.publishedAt));
}

/** Les articles publiés du Guide, du plus lu au moins lu. Sans le contenu. */
export async function readGuidePosts() {
  return db
    .select({
      id: blogPosts.id,
      slug: blogPosts.slug,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      cover_image_url: blogPosts.coverImageUrl,
      reading_time_minutes: blogPosts.readingTimeMinutes,
      published_at: blogPosts.publishedAt,
      guide_topic: blogPosts.guideTopic,
      guide_path: blogPosts.guidePath,
      guide_path_order: blogPosts.guidePathOrder,
      view_count: blogPosts.viewCount,
    })
    .from(blogPosts)
    .where(and(eq(blogPosts.isPublished, true), eq(blogPosts.showInGuide, true)))
    .orderBy(desc(blogPosts.viewCount), desc(blogPosts.publishedAt));
}

/** Compte une lecture d'article publié. */
export async function addArticleView(slug: string) {
  const rows = await db
    .update(blogPosts)
    .set({ viewCount: sql`${blogPosts.viewCount} + 1` })
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.isPublished, true)))
    .returning({ id: blogPosts.id });
  return rows.length > 0;
}

export async function readPublishedPost(slug: string) {
  const [row] = await db
    .select(BLOG_PUBLIC)
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.isPublished, true)))
    .limit(1);
  return row ?? null;
}

/* =============================================================== bandeaux === */

export const BANNER_VARIANTS = ["promo", "info", "alerte"] as const;
export const BANNER_AUDIENCES = ["tous", "visiteurs", "connectes"] as const;

export interface BannerUpsert {
  id?: string;
  message: string;
  link_label: string | null;
  link_href: string | null;
  variant: string;
  audience: string;
  is_dismissible: boolean;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  notes: string | null;
}

/** Les mêmes règles que les contraintes de la table, dites en français. */
function validateBanner(data: BannerUpsert) {
  const message = (data.message || "").trim();
  if (!message) throw new Error("Le message est requis.");
  if (!(BANNER_VARIANTS as readonly string[]).includes(data.variant)) {
    throw new Error("Variante invalide.");
  }
  if (!(BANNER_AUDIENCES as readonly string[]).includes(data.audience)) {
    throw new Error("Audience invalide.");
  }
  const label = data.link_label?.trim() || null;
  const href = data.link_href?.trim() || null;
  // La contrainte exige les deux ou aucun : un libellé sans adresse donnerait un
  // lien mort, une adresse sans libellé un lien invisible.
  if (!!label !== !!href) {
    throw new Error(
      "Le libellé et l'adresse du lien vont ensemble : renseignez les deux, ou aucun.",
    );
  }
  if (href && !/^(\/|https:\/\/)/.test(href)) {
    throw new Error("L'adresse doit commencer par « / » ou « https:// ».");
  }
  const starts = data.starts_at || null;
  const ends = data.ends_at || null;
  if (starts && ends && new Date(ends) <= new Date(starts)) {
    throw new Error("La fin de diffusion doit suivre son début.");
  }
  return { message, label, href, starts, ends };
}

export async function listSiteBannersAdmin() {
  const rows = await db.select().from(siteBanners).orderBy(desc(siteBanners.updatedAt));
  return rows.map(toSnake);
}

export async function upsertSiteBannerAdmin(data: BannerUpsert) {
  const { message, label, href, starts, ends } = validateBanner(data);
  const values = {
    message,
    linkLabel: label,
    linkHref: href,
    variant: data.variant,
    audience: data.audience,
    isDismissible: data.is_dismissible,
    isActive: data.is_active,
    startsAt: starts,
    endsAt: ends,
    notes: data.notes?.trim() || null,
    updatedAt: sql`now()`,
  };
  if (data.id) {
    const rows = await db
      .update(siteBanners)
      .set(values as never)
      .where(eq(siteBanners.id, data.id))
      .returning({ id: siteBanners.id });
    if (!rows.length) throw new Error("Bandeau introuvable.");
    return { ok: true, id: data.id };
  }
  const [created] = await db
    .insert(siteBanners)
    .values(values as never)
    .returning({ id: siteBanners.id });
  return { ok: true, id: created.id };
}

export async function deleteSiteBannerAdmin(id: string) {
  const rows = await db
    .delete(siteBanners)
    .where(eq(siteBanners.id, id))
    .returning({ id: siteBanners.id });
  return { ok: rows.length > 0 };
}

/**
 * Le bandeau à afficher, ou `null`.
 *
 * La fenêtre de diffusion est filtrée ici : un bandeau programmé pour plus tard
 * ne doit pas s'afficher, même à l'administrateur qui vient de le créer.
 */
export async function readActiveBanner() {
  const [row] = await db
    .select({
      id: siteBanners.id,
      message: siteBanners.message,
      link_label: siteBanners.linkLabel,
      link_href: siteBanners.linkHref,
      variant: siteBanners.variant,
      audience: siteBanners.audience,
      is_dismissible: siteBanners.isDismissible,
      updated_at: siteBanners.updatedAt,
    })
    .from(siteBanners)
    .where(
      and(
        eq(siteBanners.isActive, true),
        sql`(${siteBanners.startsAt} is null or ${siteBanners.startsAt} <= now())`,
        sql`(${siteBanners.endsAt} is null or ${siteBanners.endsAt} > now())`,
      ),
    )
    .orderBy(desc(siteBanners.updatedAt))
    .limit(1);
  return row ?? null;
}

/* ============================================================ codes promo === */

export interface PromoUpsert {
  id?: string;
  code: string;
  discount_percent: number;
  max_uses: number | null;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  notes: string | null;
}

function validatePromo(data: PromoUpsert) {
  const code = (data.code || "").trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,32}$/.test(code)) {
    throw new Error("Code invalide (3-32 caractères A-Z, chiffres, - ou _).");
  }
  const discount = Math.round(Number(data.discount_percent));
  if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
    throw new Error("La remise doit être entre 0 et 100.");
  }
  const maxUses =
    data.max_uses === null || data.max_uses === undefined
      ? null
      : Math.max(1, Math.round(Number(data.max_uses)));
  return { code, discount, maxUses };
}

export async function listPromoCodesAdmin() {
  const rows = await db.select().from(promoCodes).orderBy(desc(promoCodes.createdAt));
  return rows.map(toSnake);
}

export async function upsertPromoCodeAdmin(userId: string, data: PromoUpsert) {
  const { code, discount, maxUses } = validatePromo(data);
  const values = {
    code,
    discountPercent: discount,
    maxUses,
    validFrom: data.valid_from || null,
    validUntil: data.valid_until || null,
    isActive: data.is_active,
    notes: data.notes?.trim() || null,
    updatedAt: sql`now()`,
  };
  try {
    if (data.id) {
      const rows = await db
        .update(promoCodes)
        .set(values as never)
        .where(eq(promoCodes.id, data.id))
        .returning({ id: promoCodes.id });
      if (!rows.length) throw new Error("Code introuvable.");
      return { ok: true, id: data.id };
    }
    const [created] = await db
      .insert(promoCodes)
      .values({ ...values, createdBy: userId } as never)
      .returning({ id: promoCodes.id });
    return { ok: true, id: created.id };
  } catch (e) {
    if (estDoublon(e)) throw new Error("Ce code existe déjà.");
    throw e;
  }
}

export async function deletePromoCodeAdmin(id: string) {
  const rows = await db
    .delete(promoCodes)
    .where(eq(promoCodes.id, id))
    .returning({ id: promoCodes.id });
  return { ok: rows.length > 0 };
}

/**
 * Le code promo utilisable derrière ce libellé, ou `null`.
 *
 * « Utilisable » veut dire actif, dans sa fenêtre de validité, et pas épuisé.
 * Les trois conditions sont posées en base plutôt qu'après lecture : c'est la
 * base qui connaît l'heure, et le compteur d'usages.
 */
export async function readUsablePromo(code: string) {
  const [row] = await db
    .select({
      id: promoCodes.id,
      code: promoCodes.code,
      discount_percent: promoCodes.discountPercent,
      max_uses: promoCodes.maxUses,
      uses: promoCodes.uses,
    })
    .from(promoCodes)
    .where(
      and(
        eq(promoCodes.code, code.trim().toUpperCase()),
        eq(promoCodes.isActive, true),
        sql`(${promoCodes.validFrom} is null or ${promoCodes.validFrom} <= now())`,
        sql`(${promoCodes.validUntil} is null or ${promoCodes.validUntil} > now())`,
        sql`(${promoCodes.maxUses} is null or ${promoCodes.uses} < ${promoCodes.maxUses})`,
      ),
    )
    .limit(1);
  return row ?? null;
}

/**
 * Consomme un code promo à 100 % et publie l'événement.
 *
 * Tout tient dans une transaction, et le code est verrouillé le temps de
 * celle-ci (`for update`). Sans ce verrou, deux publications simultanées sur le
 * dernier usage disponible passeraient toutes les deux : chacune lirait
 * `uses < max_uses` avant que l'autre n'incrémente.
 *
 * Remplace aussi la fonction SQL `increment_promo_uses`, absente de Neon, par
 * un incrément dans la même transaction.
 *
 * L'appartenance de l'événement est vérifiée : l'ancienne version publiait à
 * partir d'un identifiant reçu du navigateur, en s'en remettant à la RLS.
 */
export async function redeemPromoAndPublish(
  userId: string,
  code: string,
  eventId: string,
  slug: string,
  includeGuestbook: boolean,
) {
  return db.transaction(async (tx) => {
    const [promo] = await tx
      .select({
        id: promoCodes.id,
        code: promoCodes.code,
        discountPercent: promoCodes.discountPercent,
        maxUses: promoCodes.maxUses,
        uses: promoCodes.uses,
        isActive: promoCodes.isActive,
        validFrom: promoCodes.validFrom,
        validUntil: promoCodes.validUntil,
      })
      .from(promoCodes)
      .where(eq(promoCodes.code, code.trim().toUpperCase()))
      .limit(1)
      .for("update");

    if (!promo) throw new Error("Code promo invalide.");
    if (!promo.isActive) throw new Error("Ce code promo est désactivé.");
    const maintenant = Date.now();
    if (promo.validFrom && new Date(promo.validFrom).getTime() > maintenant) {
      throw new Error("Ce code promo n'est pas encore actif.");
    }
    if (promo.validUntil && new Date(promo.validUntil).getTime() < maintenant) {
      throw new Error("Ce code promo est expiré.");
    }
    if (promo.maxUses !== null && promo.uses >= promo.maxUses) {
      throw new Error("Ce code promo a atteint sa limite d'utilisation.");
    }
    if (promo.discountPercent < 100) {
      throw new Error("Ce code ne couvre pas la totalité du paiement.");
    }

    const [owned] = await tx
      .select({ id: events.id })
      .from(events)
      .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
      .limit(1);
    if (!owned) throw new Error("Événement introuvable.");

    // L'utilisation est enregistrée avant la publication : un code ne doit pas
    // pouvoir servir sans laisser de trace.
    await tx.insert(promoCodeRedemptions).values({
      promoCodeId: promo.id,
      code: promo.code,
      eventId,
      userId,
    } as never);
    await tx
      .update(promoCodes)
      .set({ uses: sql`${promoCodes.uses} + 1`, updatedAt: sql`now()` })
      .where(eq(promoCodes.id, promo.id));

    const patch: Record<string, unknown> = {
      isPublished: true,
      isLocked: true,
      publishedAt: new Date().toISOString(),
      slug,
      hasEnvelopeAnimation: false,
      updatedAt: sql`now()`,
    };
    if (includeGuestbook) patch.hasGuestbook = true;
    await tx
      .update(events)
      .set(patch as never)
      .where(eq(events.id, eventId));

    return { published: true as const };
  });
}

/* ====================================================== automatisations === */

export const DELAY_UNITS = ["minutes", "hours", "days"] as const;

export async function listEmailAutomationsAdmin() {
  const [rows, stats] = await Promise.all([
    db.select().from(emailAutomations).orderBy(asc(emailAutomations.sortOrder)),
    // Le comptage est fait en base : l'ancienne version rapatriait jusqu'à
    // 5 000 lignes de journal pour les compter en JavaScript, et au-delà le
    // compte devenait faux sans rien dire.
    db
      .select({
        trigger_key: emailAutomationLog.triggerKey,
        sent_count: sql<number>`count(*)::int`,
        last_sent_at: sql<string | null>`max(${emailAutomationLog.sentAt})`,
      })
      .from(emailAutomationLog)
      .groupBy(emailAutomationLog.triggerKey),
  ]);
  const parCle = new Map(stats.map((s) => [s.trigger_key, s]));
  return rows.map((r) => ({
    ...toSnake(r),
    sent_count: parCle.get(r.triggerKey)?.sent_count ?? 0,
    last_sent_at: parCle.get(r.triggerKey)?.last_sent_at ?? null,
  }));
}

/** Une automatisation par son identifiant, pour l'envoi de test. */
export async function readAutomationById(id: string) {
  const [row] = await db
    .select()
    .from(emailAutomations)
    .where(eq(emailAutomations.id, id))
    .limit(1);
  return row ?? null;
}

export async function updateEmailAutomationAdmin(
  id: string,
  patch: {
    delay_value?: number;
    delay_unit?: string;
    subject?: string;
    body_html?: string;
    cta_label?: string | null;
    cta_url_pattern?: string | null;
    is_active?: boolean;
  },
) {
  const values: Record<string, unknown> = {};
  if (patch.delay_value !== undefined) {
    const v = Math.round(Number(patch.delay_value));
    if (!Number.isFinite(v) || v < 0) throw new Error("Le délai doit être un entier positif.");
    values.delayValue = v;
  }
  if (patch.delay_unit !== undefined) {
    if (!(DELAY_UNITS as readonly string[]).includes(patch.delay_unit)) {
      throw new Error("Unité de délai invalide (minutes, hours ou days).");
    }
    values.delayUnit = patch.delay_unit;
  }
  if (patch.subject !== undefined) values.subject = patch.subject;
  if (patch.body_html !== undefined) values.bodyHtml = patch.body_html;
  if (patch.cta_label !== undefined) values.ctaLabel = patch.cta_label;
  if (patch.cta_url_pattern !== undefined) values.ctaUrlPattern = patch.cta_url_pattern;
  if (patch.is_active !== undefined) values.isActive = patch.is_active;
  if (!Object.keys(values).length) return { success: false };

  const rows = await db
    .update(emailAutomations)
    .set(values as never)
    .where(eq(emailAutomations.id, id))
    .returning({ id: emailAutomations.id });
  return { success: rows.length > 0 };
}

/**
 * L'historique des campagnes : ce qui est parti, campagne par campagne.
 *
 * Agrégé en base. L'ancienne version rapatriait 5 000 lignes du journal pour
 * les regrouper en JavaScript, et au-delà l'historique devenait muet sur les
 * campagnes les plus anciennes.
 *
 * Les essais portent une clé horodatée (`-test-123456`) : ils sont écartés,
 * sinon un test gonflerait le compte d'une campagne jamais envoyée.
 */
export async function readCampaignHistory() {
  const rows = await db
    .select({
      key: sql<string>`regexp_replace(${emailSendLog.templateName}, '^campaign-', '')`,
      sent: sql<number>`count(*) filter (where ${emailSendLog.status} = 'sent')::int`,
      failed: sql<number>`count(*) filter (where ${emailSendLog.status} <> 'sent')::int`,
      last: sql<string>`max(${emailSendLog.createdAt})`,
    })
    .from(emailSendLog)
    .where(
      and(
        sql`${emailSendLog.templateName} like 'campaign-%'`,
        sql`${emailSendLog.templateName} !~ '-test-[0-9]+$'`,
      ),
    )
    .groupBy(sql`regexp_replace(${emailSendLog.templateName}, '^campaign-', '')`)
    .orderBy(sql`max(${emailSendLog.createdAt}) desc`);
  return rows;
}

/**
 * Compte une vue sur un événement publié.
 *
 * L'insertion est conditionnée à l'existence d'un événement publié : un
 * identifiant inventé ne crée pas de ligne, là où la policy d'origine
 * acceptait tout.
 */
export async function addPageView(eventId: string, referrer: string | null) {
  // `insert … select` plutôt qu'une sous-requête dans `values` : si l'événement
  // n'est pas publié, le select ne rend aucune ligne et rien n'est inséré. Avec
  // une sous-requête, elle aurait rendu NULL, et `event_id` étant NOT NULL
  // l'appel aurait levé une erreur au lieu de répondre « non compté ».
  const rows = await db.execute(sql`
    insert into ${pageViews} (event_id, referrer)
    select ${events.id}, ${referrer}
      from ${events}
     where ${events.id} = ${eventId} and ${events.isPublished} = true
    returning id
  `);
  return (rows as unknown as unknown[]).length > 0;
}

/* ==================================================================== rôles === */

export const ASSIGNABLE_ROLES = ["admin", "moderator", "user", "owner"] as const;

/**
 * Accorde ou retire un rôle.
 *
 * `onConflictDoNothing` plutôt qu'une erreur de doublon : accorder deux fois le
 * même rôle est une action sans effet, pas un échec.
 */
export async function setUserRoleAdmin(userId: string, role: string, grant: boolean) {
  if (!(ASSIGNABLE_ROLES as readonly string[]).includes(role)) {
    throw new Error("Rôle inconnu.");
  }
  if (grant) {
    await db
      .insert(userRoles)
      .values({ userId, role: role as never })
      .onConflictDoNothing();
    return { ok: true };
  }
  await db
    .delete(userRoles)
    .where(and(eq(userRoles.userId, userId), eq(userRoles.role, role as never)));
  return { ok: true };
}

/** Les adresses des administrateurs, pour les notifications internes. */
export async function readAdminEmails(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ email: profiles.email })
    .from(userRoles)
    .innerJoin(profiles, eq(profiles.id, userRoles.userId))
    .where(eq(userRoles.role, "admin" as never));
  return rows.map((r) => r.email).filter((e): e is string => !!e);
}

/* ---------------------------------------------------------------- utilitaire --- */

/** Vrai si l'erreur vient d'une contrainte d'unicité (code Postgres 23505). */
function estDoublon(e: unknown): boolean {
  const cause = (e as { cause?: { code?: string } })?.cause;
  if (cause?.code === "23505") return true;
  const msg = e instanceof Error ? e.message.toLowerCase() : "";
  return msg.includes("duplicate") || msg.includes("unique");
}
