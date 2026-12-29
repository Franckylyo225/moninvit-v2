// Offres Standard et Premium : lecture, paiement, publication.
//
// Server-only. Les règles de calcul vivent dans `offers.ts`, pur et testé ;
// ce fichier lit la base, verrouille ce qu'il faut et écrit.
//
// ------------------------------------------------------------------
// D'OÙ VIENNENT LES DROITS
//
// `events.tier` est la seule source. Il n'est écrit que par trois chemins, tous
// ici ou dans `payments.server.ts` :
//
// 1. la confirmation d'un paiement par Paystack (webhook signé, ou
//    vérification serveur à serveur) — jamais par le retour du navigateur ;
// 2. un code d'accès qui couvre la totalité du prix ;
// 3. rien d'autre : le patch de l'éditeur ignore ces colonnes
//    (`dashboard-write.server.ts`).
//
// Le montant est calculé ici, à partir de la grille en base. Le navigateur dit
// quelle offre il veut, jamais combien elle coûte.
// ------------------------------------------------------------------

import { eventName, pageFamily } from "@/lib/event-family";
import { and, eq, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";
import type { EventFamily } from "@/server/types";
import {
  checkoutFor,
  maxTier,
  onlineUntilFor,
  premiumItemsInUse,
  readSnapshot,
  safeReturnTo,
  tierRank,
  type OfferTier,
  type PriceSnapshot,
} from "@/lib/offers";
import { triesPremiumOpening } from "@/components/public/opening/config";
import { readOpeningRules } from "@/lib/opening-rules.server";
import { isReservedAddress } from "@/lib/short-address";

const {
  events,
  payments,
  familySettings,
  priceGrids,
  themes,
  storySteps,
  promoCodes,
  promoCodeRedemptions,
  notifications,
} = schema;

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Db = typeof db | Tx;

export const NOT_FOUND = "Événement introuvable.";

/** Le paiement en ligne est-il branché sur ce déploiement ? */
export const paymentsEnabled = () => Boolean(process.env["PAYSTACK_SECRET_KEY"]);

/* ------------------------------------------------------------ lectures --- */

/** Grille et durées d'une famille. */
export async function readFamilyTerms(family: EventFamily, conn: Db = db) {
  const [row] = await conn
    .select({
      gridId: priceGrids.id,
      standard: priceGrids.standardPrice,
      premium: priceGrids.premiumPrice,
      standardDaysAfterEvent: familySettings.standardDaysAfterEvent,
      premiumMonthsOnline: familySettings.premiumMonthsOnline,
      standardGuestCap: familySettings.standardGuestCap,
    })
    .from(familySettings)
    .innerJoin(priceGrids, eq(priceGrids.id, familySettings.priceGridId))
    .where(eq(familySettings.family, family))
    .limit(1);
  if (!row) throw new Error("La grille tarifaire de cet événement est introuvable.");
  return row;
}

/** Les thèmes réservés à Premium. */
export async function readPremiumThemeIds(conn: Db = db): Promise<Set<string>> {
  const rows = await conn.select({ id: themes.id }).from(themes).where(eq(themes.tier, "premium"));
  return new Set(rows.map((r) => r.id));
}

/**
 * Le thème Standard qu'une page sans Premium affiche à la place d'un thème
 * Premium : le premier thème Standard publié du même type d'événement. `null`
 * quand ce type n'en a aucun : la page garde alors son thème, plutôt qu'un
 * thème pensé pour un autre événement.
 */
export async function readStandardFallback(
  family: string | null | undefined,
  conn: Db = db,
): Promise<string | null> {
  if (!family) return null;
  const [row] = await conn
    .select({ id: themes.id })
    .from(themes)
    .where(
      and(
        eq(themes.tier, "standard"),
        eq(themes.status, "published"),
        sql`${family} = any(${themes.families})`,
      ),
    )
    // À position égale, l'identifiant : le même thème à chaque lecture.
    .orderBy(themes.position, sql`${themes.id} collate "C"`)
    .limit(1);
  return row?.id ?? null;
}

/** Prix du moment, promotions automatiques comprises. */
async function quoted(family: EventFamily, promoCode?: string) {
  const { quotePriceV2 } = await import("@/server/quote-price-v2.server");
  const [standard, premium] = await Promise.all([
    quotePriceV2({ family, tier: "standard", promoCode }),
    quotePriceV2({ family, tier: "premium", promoCode }),
  ]);
  return { standard, premium };
}

/** Le droit d'un utilisateur sur un événement, et l'offre de celui-ci. */
export async function readEventTier(userId: string, eventId: string) {
  const [row] = await db
    .select({ tier: events.tier })
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
    .limit(1);
  if (!row) throw new Error(NOT_FOUND);
  return (row.tier ?? null) as OfferTier | null;
}

/**
 * Refuse l'action si l'événement n'a pas Premium. À appeler côté serveur
 * avant toute lecture ou écriture d'une fonction Premium.
 */
export async function assertPremium(userId: string, eventId: string) {
  const tier = await readEventTier(userId, eventId);
  if (tier !== "premium") {
    throw new Error("Cette fonction est incluse dans l'offre Premium.");
  }
}

/** Tout ce que la page d'offre affiche, calculé côté serveur. */
export async function getEventOffer(userId: string, eventId: string) {
  const [ev] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
    .limit(1);
  if (!ev) throw new Error(NOT_FOUND);

  const family = ev.family as EventFamily;
  const [terms, quotes, premiumThemes, pending, fallback, [stories], openings] = await Promise.all([
    readFamilyTerms(family),
    quoted(family),
    readPremiumThemeIds(),
    db
      .select({ createdAt: payments.createdAt })
      .from(payments)
      .where(and(eq(payments.eventId, eventId), eq(payments.status, "pending")))
      .limit(1),
    readStandardFallback(family),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(storySteps)
      .where(eq(storySteps.eventId, eventId)),
    readOpeningRules(),
  ]);

  const tier = (ev.tier ?? null) as OfferTier | null;
  const snapshot = readSnapshot(ev.priceGridSnapshot);
  const catalogue = { standard: terms.standard, premium: terms.premium };
  const prices = { standard: quotes.standard.total, premium: quotes.premium.total };
  const upgrade = checkoutFor({
    current: tier ?? "standard",
    target: "premium",
    quoted: prices,
    catalogue,
    snapshot,
  });

  return {
    eventId: ev.id,
    family,
    tier,
    isPublished: ev.isPublished,
    publishedAt: ev.publishedAt,
    onlineUntil: ev.onlineUntil,
    slug: ev.slug,
    suggestedSlug: ev.slug || suggestSlug(ev.partner1Name, ev.partner2Name),
    names: eventName(pageFamily(ev), ev.partner1Name, ev.partner2Name),
    eventDate: ev.eventDate,
    prices,
    catalogue,
    promoLabels: {
      standard: quotes.standard.promoLabel ?? null,
      premium: quotes.premium.promoLabel ?? null,
    },
    /** Le prix du passage en Premium pour un événement déjà en Standard. */
    upgradePrice: tier === "standard" ? (upgrade?.amount ?? null) : null,
    /** Le détail de la différence : prix Premium et valeur de Standard déjà acquis. */
    upgradeBreakdown:
      tier === "standard" && upgrade
        ? {
            premium: (snapshot ?? catalogue).premium,
            standardAcquired: (snapshot ?? catalogue).standard,
          }
        : null,
    durations: {
      standardDaysAfterEvent: terms.standardDaysAfterEvent,
      premiumMonthsOnline: terms.premiumMonthsOnline,
      standardGuestCap: terms.standardGuestCap,
    },
    // Un thème Premium n'est « perdu » en Standard que s'il existe un thème
    // Standard pour ce type d'événement ; une section vide ne compte pas.
    premiumItems: premiumItemsInUse(
      ev as unknown as Record<string, unknown>,
      (t) => fallback != null && premiumThemes.has(t),
      {
        storySteps: stories?.n ?? 0,
        premiumOpening: triesPremiumOpening(ev, pageFamily(ev), { rules: openings, tier }),
      },
    ),
    paymentsEnabled: paymentsEnabled(),
    hasPendingPayment: pending.length > 0,
  };
}

/* --------------------------------------------------------------- slug --- */

const ACCENTS = "àáâãäåçèéêëìíîïñòóôõöùúûüýÿÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝ";
const SANS_ACCENT = "aaaaaaceeeeiiiinooooouuuuyyAAAAAACEEEEIIIINOOOOOUUUUY";

export function toSlug(valeur: string): string {
  let out = "";
  for (const c of valeur) {
    const i = ACCENTS.indexOf(c);
    out += i === -1 ? c : SANS_ACCENT[i];
  }
  return out
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

function suggestSlug(a: string | null, b: string | null) {
  return toSlug([a, b].filter(Boolean).join("-et-")) || "mon-invitation";
}

/** Un lien libre, suffixé si un autre événement ou une page du site l'a déjà. */
async function uniqueSlug(tx: Db, base: string, eventId: string) {
  let candidat = base;
  for (let i = 2; i < 50; i++) {
    const [pris] = await tx
      .select({ id: events.id })
      .from(events)
      .where(and(eq(events.slug, candidat), ne(events.id, eventId)))
      .limit(1);
    if (!pris && !isReservedAddress(candidat)) return candidat;
    candidat = `${base}-${i}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

/* ---------------------------------------------------------- publication --- */

/**
 * Met en ligne un événement verrouillé par l'appelant (`for update`).
 *
 * Exige une offre acquise. Garde la première date de publication : la durée
 * en ligne se compte depuis elle, une dépublication ne la remet pas à zéro.
 */
export async function publishLockedEvent(
  tx: Tx,
  ev: typeof events.$inferSelect,
  opts: { slug?: string | null },
) {
  const tier = (ev.tier ?? null) as OfferTier | null;
  if (!tier) throw new Error("Choisissez une offre pour publier votre invitation.");
  if (ev.onlineUntil && new Date(ev.onlineUntil).getTime() < Date.now()) {
    throw new Error("La durée de mise en ligne de cette offre est écoulée.");
  }

  const terms = await readFamilyTerms(ev.family as EventFamily, tx);
  const publishedAt = ev.publishedAt ? new Date(ev.publishedAt) : new Date();
  const voulu =
    toSlug(opts.slug?.trim() || ev.slug || "") || suggestSlug(ev.partner1Name, ev.partner2Name);
  const slug = await uniqueSlug(tx, voulu, ev.id);
  const onlineUntil = onlineUntilFor({
    tier,
    publishedAt,
    eventDate: ev.eventDate,
    durations: terms,
    current: ev.onlineUntil,
  });

  await tx
    .update(events)
    .set({
      isPublished: true,
      isLocked: true,
      publishedAt: publishedAt.toISOString(),
      slug,
      onlineUntil,
      updatedAt: sql`now()`,
    })
    .where(eq(events.id, ev.id));
  return { slug, onlineUntil };
}

async function lockOwnedEvent(tx: Tx, userId: string, eventId: string) {
  const [ev] = await tx
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
    .limit(1)
    .for("update");
  if (!ev) throw new Error(NOT_FOUND);
  return ev;
}

/** Publie un événement qui a déjà une offre. */
export async function publishEventNow(userId: string, eventId: string, slug?: string | null) {
  return db.transaction(async (tx) => {
    const ev = await lockOwnedEvent(tx, userId, eventId);
    if (ev.isPublished) return { slug: ev.slug, already: true as const };
    const out = await publishLockedEvent(tx, ev, { slug });
    return { ...out, already: false as const };
  });
}

/* ------------------------------------------------------- droits acquis --- */

/**
 * Pose une offre acquise sur un événement verrouillé. Ne fait jamais descendre
 * d'offre ; le montant s'ajoute à ce qui a déjà été payé ; l'instantané des
 * prix n'est pris qu'au premier achat.
 */
export async function grantTierLocked(
  tx: Tx,
  ev: typeof events.$inferSelect,
  input: { target: OfferTier; amount: number; snapshot: PriceSnapshot | null },
) {
  const tier = maxTier(ev.tier as OfferTier | null, input.target) as OfferTier;
  const values: Record<string, unknown> = {
    tier,
    pricePaid: (ev.pricePaid ?? 0) + input.amount,
    updatedAt: sql`now()`,
  };
  if (!ev.priceGridSnapshot && input.snapshot) values.priceGridSnapshot = input.snapshot;

  // Déjà en ligne : la durée suit la nouvelle offre.
  if (ev.isPublished && ev.publishedAt) {
    const terms = await readFamilyTerms(ev.family as EventFamily, tx);
    values.onlineUntil = onlineUntilFor({
      tier,
      publishedAt: new Date(ev.publishedAt),
      eventDate: ev.eventDate,
      durations: terms,
      current: ev.onlineUntil,
    });
  }
  await tx
    .update(events)
    .set(values as never)
    .where(eq(events.id, ev.id));
  return { ...ev, ...values, tier } as typeof events.$inferSelect;
}

/* ------------------------------------------------------------- paiement --- */

export interface CheckoutInput {
  eventId: string;
  target: OfferTier;
  publishAfter: boolean;
  slug?: string | null;
  returnTo?: string | null;
  promoCode?: string | null;
  callbackUrl: string;
}

function reference(prefix: string) {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${Date.now()}-${random}`;
}

/**
 * Prépare le paiement d'une offre et rend l'adresse Paystack.
 *
 * Le montant vient de la grille. Un paiement encore en attente sur le même
 * événement est abandonné d'abord : un seul paiement ouvert à la fois. S'il
 * aboutit malgré tout chez Paystack, l'activation le reconnaîtra comme un
 * doublon et le marquera à rembourser, sans rien accorder deux fois.
 */
export async function startOfferCheckout(
  userId: string,
  email: string | undefined,
  input: CheckoutInput,
) {
  const secretKey = process.env["PAYSTACK_SECRET_KEY"];
  if (!secretKey) return { status: "unavailable" as const };
  if (!email) throw new Error("Adresse e-mail introuvable sur votre compte.");

  const [ev] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, input.eventId), eq(events.ownerId, userId)))
    .limit(1);
  if (!ev) throw new Error(NOT_FOUND);

  const family = ev.family as EventFamily;
  const terms = await readFamilyTerms(family);
  const current = (ev.tier ?? null) as OfferTier | null;
  // Les codes ne s'appliquent qu'au premier achat.
  const quotes = await quoted(family, current ? undefined : (input.promoCode ?? undefined));
  const catalogue = { standard: terms.standard, premium: terms.premium };
  const checkout = checkoutFor({
    current,
    target: input.target,
    quoted: { standard: quotes.standard.total, premium: quotes.premium.total },
    catalogue,
    snapshot: readSnapshot(ev.priceGridSnapshot),
  });
  if (!checkout) throw new Error("Cette offre est déjà active sur cet événement.");
  if (checkout.amount <= 0) {
    throw new Error("Ce code couvre la totalité : utilisez « Appliquer le code ».");
  }

  const snapshot: PriceSnapshot = {
    gridId: terms.gridId,
    standard: terms.standard,
    premium: terms.premium,
    capturedAt: new Date().toISOString(),
  };
  const ref = reference(checkout.kind === "upgrade" ? "UPG" : "PUB");
  const returnTo = safeReturnTo(input.returnTo, `/app/e/${ev.id}/accueil`);
  const promo = current ? undefined : quotes[input.target].promoCode;
  const metadata = {
    event_id: ev.id,
    user_id: userId,
    // Le type dont vient le prix : il peut changer avant la confirmation.
    family,
    payment_type: "publication",
    target_tier: input.target,
    publish_after: input.publishAfter,
    return_to: returnTo,
    slug: input.slug ? toSlug(input.slug) : null,
    expected_amount: checkout.amount,
    snapshot,
    promo_code: promo ?? null,
  };

  await db.transaction(async (tx) => {
    await tx
      .update(payments)
      .set({ status: "abandoned", updatedAt: sql`now()` })
      .where(and(eq(payments.eventId, ev.id), eq(payments.status, "pending")));
    await tx.insert(payments).values({
      userId,
      eventId: ev.id,
      amountFcfa: checkout.amount,
      currency: "XOF",
      paymentType: "publication",
      kind: checkout.kind,
      tier: input.target,
      status: "pending",
      paystackReference: ref,
      promoCode: promo ?? null,
      discount: current ? quotes[input.target].discount : 0,
      metadata,
    } as never);
  });

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      amount: checkout.amount * 100,
      currency: "XOF",
      reference: ref,
      metadata: { event_id: ev.id, payment_type: "publication", target_tier: input.target },
      callback_url: input.callbackUrl,
      channels: ["card", "mobile_money", "ussd"],
    }),
  });
  const json = (await res.json().catch(() => null)) as {
    status?: boolean;
    message?: string;
    data?: { authorization_url?: string };
  } | null;
  if (!res.ok || !json?.status || !json.data?.authorization_url) {
    console.error("[paystack] init failed", res.status, json?.message);
    await db
      .update(payments)
      .set({ status: "failed", updatedAt: sql`now()` })
      .where(eq(payments.paystackReference, ref));
    throw new Error("Le paiement n'a pas pu démarrer. Réessayez dans un instant.");
  }
  return { status: "redirect" as const, url: json.data.authorization_url, reference: ref };
}

/* -------------------------------------------------------- code d'accès --- */

/**
 * Acquiert une offre avec un code qui en couvre tout le prix, et publie si
 * demandé. Le code est verrouillé le temps de la transaction : deux usages
 * simultanés du dernier crédit ne passent pas tous les deux.
 */
export async function redeemOfferCode(
  userId: string,
  input: {
    eventId: string;
    code: string;
    target: OfferTier;
    publishAfter: boolean;
    slug?: string | null;
  },
) {
  const code = input.code.trim().toUpperCase();
  return db.transaction(async (tx) => {
    const ev = await lockOwnedEvent(tx, userId, input.eventId);
    if (tierRank(ev.tier as OfferTier | null) >= tierRank(input.target)) {
      throw new Error("Cette offre est déjà active sur cet événement.");
    }
    if (ev.tier) throw new Error("Les codes s'appliquent au premier achat d'une offre.");

    const [promo] = await tx
      .select()
      .from(promoCodes)
      .where(eq(promoCodes.code, code))
      .limit(1)
      .for("update");
    const now = Date.now();
    if (
      !promo ||
      !promo.isActive ||
      (promo.validFrom && new Date(promo.validFrom).getTime() > now) ||
      (promo.validUntil && new Date(promo.validUntil).getTime() < now) ||
      (promo.maxUses !== null && promo.uses >= promo.maxUses)
    ) {
      throw new Error("Code invalide, expiré ou épuisé.");
    }

    const terms = await readFamilyTerms(ev.family as EventFamily, tx);
    const base = input.target === "premium" ? terms.premium : terms.standard;
    const remise =
      promo.kind === "amount"
        ? Math.min(promo.value ?? 0, base)
        : Math.round((base * (promo.value ?? promo.discountPercent)) / 100);
    if (remise < base) {
      throw new Error("Ce code ne couvre pas tout le prix : il s'appliquera au paiement.");
    }

    await tx.insert(promoCodeRedemptions).values({
      promoCodeId: promo.id,
      code: promo.code,
      weddingId: ev.id,
      userId,
    } as never);
    await tx
      .update(promoCodes)
      .set({ uses: sql`${promoCodes.uses} + 1`, updatedAt: sql`now()` })
      .where(eq(promoCodes.id, promo.id));

    const granted = await grantTierLocked(tx, ev, {
      target: input.target,
      amount: 0,
      snapshot: {
        gridId: terms.gridId,
        standard: terms.standard,
        premium: terms.premium,
        capturedAt: new Date().toISOString(),
      },
    });
    let slug = ev.slug;
    if (input.publishAfter && !ev.isPublished) {
      slug = (await publishLockedEvent(tx, granted, { slug: input.slug })).slug;
    }
    await tx.insert(notifications).values({
      userId,
      eventId: ev.id,
      type: "offer_activated",
      title: input.target === "premium" ? "Premium est actif" : "Standard est actif",
      body: "Votre code a été appliqué à cet événement.",
      data: { code: promo.code, tier: input.target },
    } as never);
    return { tier: granted.tier, slug, published: input.publishAfter || ev.isPublished };
  });
}
