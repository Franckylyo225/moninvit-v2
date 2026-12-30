// Vues de synthèse du back-office, sur Neon via Drizzle : statistiques,
// utilisateurs, événements, paiements, journal d'emails, activité.
//
// Server-only. L'autorisation est portée par `requireAdminMiddleware`, posé sur
// les routes qui appellent ces fonctions.
//
// Les agrégations sont faites en base. L'ancienne version rapatriait les lignes
// pour les compter en JavaScript — tout le journal d'emails, toutes les
// réponses de la période, tous les thèmes — et plafonnait à 1 000 lignes, de
// sorte qu'au-delà les chiffres devenaient faux sans rien dire.

import { and, desc, eq, gte, lt, lte, sql, isNotNull, inArray } from "drizzle-orm";
import { db, qualified, schema } from "@/db/index.server";
import { isReservedAddress } from "@/lib/short-address";

const { events, guests, rsvps, profiles, payments, emailSendLog, userRoles } = schema;

const JOUR_MS = 24 * 3600 * 1000;

/** Un comptage simple, rendu comme un entier. */
const compte = sql<number>`count(*)::int`;

/** La valeur d'un comptage, ou zéro : une requête d'agrégat rend toujours une ligne. */
async function n(requete: PromiseLike<{ v: number }[]>): Promise<number> {
  const [row] = await requete;
  return row?.v ?? 0;
}

export interface StatsRange {
  from?: string;
  to?: string;
}

function ecart(courant: number, precedent: number) {
  if (precedent === 0) return courant === 0 ? 0 : 100;
  return Math.round(((courant - precedent) / precedent) * 100);
}

/**
 * Les statistiques de la plateforme sur une période, et la variation par
 * rapport à la période précédente de même durée.
 *
 * Les séries par jour sont construites en base avec `generate_series` : une
 * ligne par jour, y compris les jours sans événement, pour que le graphe n'ait
 * pas de trous.
 */
export async function readPlatformStats(range: StatsRange, prixPublication: number) {
  const toMs = range.to ? Date.parse(range.to) : Date.now();
  const fromMs = range.from ? Date.parse(range.from) : toMs - 30 * JOUR_MS;
  const sureFrom = Number.isFinite(fromMs) ? fromMs : toMs - 30 * JOUR_MS;
  const sureTo = Number.isFinite(toMs) ? toMs : Date.now();
  const depuis = new Date(sureFrom).toISOString();
  const jusqua = new Date(sureTo).toISOString();
  const avant = new Date(sureFrom - (sureTo - sureFrom)).toISOString();
  const nbJours = Math.max(1, Math.min(370, Math.round((sureTo - sureFrom) / JOUR_MS) + 1));

  const publieEtDate = and(eq(events.isPublished, true), isNotNull(events.publishedAt));

  const [
    utilisateurs,
    utilisateursAvant,
    evenements,
    evenementsAvant,
    publies,
    publiesAvant,
    reponses,
    reponsesAvant,
    invites,
    derniersEvenements,
    derniersInscrits,
    seriePublications,
    serieReponses,
    themes,
  ] = await Promise.all([
    n(
      db
        .select({ v: compte })
        .from(profiles)
        .where(and(gte(profiles.createdAt, depuis), lte(profiles.createdAt, jusqua))),
    ),
    n(
      db
        .select({ v: compte })
        .from(profiles)
        .where(and(gte(profiles.createdAt, avant), lt(profiles.createdAt, depuis))),
    ),
    n(
      db
        .select({ v: compte })
        .from(events)
        .where(and(gte(events.createdAt, depuis), lte(events.createdAt, jusqua))),
    ),
    n(
      db
        .select({ v: compte })
        .from(events)
        .where(and(gte(events.createdAt, avant), lt(events.createdAt, depuis))),
    ),
    n(
      db
        .select({ v: compte })
        .from(events)
        .where(
          and(publieEtDate, gte(events.publishedAt, depuis), lte(events.publishedAt, jusqua)),
        ),
    ),
    n(
      db
        .select({ v: compte })
        .from(events)
        .where(
          and(publieEtDate, gte(events.publishedAt, avant), lt(events.publishedAt, depuis)),
        ),
    ),
    n(
      db
        .select({ v: compte })
        .from(rsvps)
        .where(and(gte(rsvps.createdAt, depuis), lte(rsvps.createdAt, jusqua))),
    ),
    n(
      db
        .select({ v: compte })
        .from(rsvps)
        .where(and(gte(rsvps.createdAt, avant), lt(rsvps.createdAt, depuis))),
    ),
    n(
      db
        .select({ v: compte })
        .from(guests)
        .where(and(gte(guests.createdAt, depuis), lte(guests.createdAt, jusqua))),
    ),
    db
      .select({
        id: events.id,
        partner1_name: events.partner1Name,
        partner2_name: events.partner2Name,
        is_published: events.isPublished,
        created_at: events.createdAt,
        published_at: events.publishedAt,
        slug: events.slug,
      })
      .from(events)
      .orderBy(desc(events.createdAt))
      .limit(6),
    db
      .select({
        id: profiles.id,
        email: profiles.email,
        user_first_name: profiles.userFirstName,
        created_at: profiles.createdAt,
      })
      .from(profiles)
      .orderBy(desc(profiles.createdAt))
      .limit(6),
    serieParJour(sql`${events.publishedAt}`, "events", depuis, jusqua, publieEtDate),
    serieParJour(sql`${rsvps.createdAt}`, "rsvps", depuis, jusqua),
    db
      .select({ theme: events.theme, n: compte })
      .from(events)
      .where(isNotNull(events.theme))
      .groupBy(events.theme)
      .orderBy(desc(compte))
      .limit(6),
  ]);

  const recetteXof = publies * prixPublication;
  const conversion = evenements === 0 ? 0 : Math.round((publies / evenements) * 100);

  return {
    users: utilisateurs,
    events: evenements,
    published: publies,
    rsvps: reponses,
    guests: invites,
    revenueXof: recetteXof,
    revenuePeriodXof: recetteXof,
    pricePerPublish: prixPublication,
    conversionRate: conversion,
    range: { from: depuis, to: jusqua, days: nbJours },
    trends: {
      users: ecart(utilisateurs, utilisateursAvant),
      events: ecart(evenements, evenementsAvant),
      published: ecart(publies, publiesAvant),
      rsvps: ecart(reponses, reponsesAvant),
      revenue: ecart(publies * prixPublication, publiesAvant * prixPublication),
    },
    recentWeddings: derniersEvenements,
    recentUsers: derniersInscrits,
    publishedSeries: seriePublications.map((d) => ({
      date: d.date,
      count: d.count,
      revenueXof: d.count * prixPublication,
    })),
    rsvpSeries: serieReponses,
    topThemes: themes.map((t) => ({ theme: String(t.theme), count: t.n })),
  };
}

/**
 * Un comptage par jour sur la période, zéros compris.
 *
 * `generate_series` produit la grille de dates, la jointure externe y accroche
 * les comptages : c'est la base qui remplit les jours creux, là où le code
 * précédent construisait la grille en JavaScript puis y versait les lignes.
 */
async function serieParJour(
  colonne: ReturnType<typeof sql>,
  table: "events" | "rsvps",
  debut: string,
  fin: string,
  extra?: ReturnType<typeof and>,
): Promise<{ date: string; count: number }[]> {
  const source = table === "events" ? events : rsvps;
  const filtre = extra ? sql` and ${extra}` : sql``;
  const rows = await db.execute(sql`
    with grille as (
      select generate_series(${debut}::date, ${fin}::date, interval '1 day')::date as jour
    ),
    faits as (
      select (${colonne})::date as jour, count(*)::int as n
        from ${source}
       where ${colonne} >= ${debut} and ${colonne} <= ${fin}${filtre}
       group by 1
    )
    select to_char(grille.jour, 'YYYY-MM-DD') as date, coalesce(faits.n, 0)::int as count
      from grille left join faits on faits.jour = grille.jour
     order by grille.jour
  `);
  return rows as unknown as { date: string; count: number }[];
}

/* ========================================================== utilisateurs === */

/**
 * Les comptes, avec le nombre d'événements et les rôles de chacun.
 *
 * Les comptages par propriétaire sont faits en base : l'ancienne version
 * rapatriait tous les événements et tous les rôles pour les regrouper en
 * mémoire.
 */
export async function readAllUsers(limite = 1000) {
  const rows = await db
    .select({
      id: profiles.id,
      email: profiles.email,
      user_first_name: profiles.userFirstName,
      display_name: profiles.displayName,
      created_at: profiles.createdAt,
      deletion_requested_at: profiles.deletionRequestedAt,
      weddings_total: sql<number>`(
        select count(*)::int from ${events} where ${events.ownerId} = ${qualified(profiles.id)}
      )`,
      weddings_published: sql<number>`(
        select count(*)::int from ${events}
         where ${events.ownerId} = ${qualified(profiles.id)} and ${events.isPublished} = true
      )`,
      roles: sql<string[]>`coalesce((
        select array_agg(${userRoles.role}::text)
          from ${userRoles} where ${userRoles.userId} = ${qualified(profiles.id)}
      ), '{}')`,
      user_last_name: profiles.userLastName,
      spent_fcfa: sql<number>`coalesce((
        select sum(p.amount_fcfa)::int from payments p
         where p.user_id = ${qualified(profiles.id)} and p.status = 'success'
      ), 0)`,
      paid_count: sql<number>`(
        select count(*)::int from payments p
         where p.user_id = ${qualified(profiles.id)} and p.status = 'success'
      )`,
    })
    .from(profiles)
    .orderBy(desc(profiles.createdAt))
    .limit(limite);
  return rows;
}

/* ============================================================ événements === */

export async function readAllWeddings(limite = 1000) {
  return db
    .select({
      id: events.id,
      owner_id: events.ownerId,
      partner1_name: events.partner1Name,
      partner2_name: events.partner2Name,
      event_type: events.family,
      city: events.city,
      slug: events.slug,
      is_published: events.isPublished,
      published_at: events.publishedAt,
      event_date: events.eventDate,
      created_at: events.createdAt,
      theme: events.theme,
      owner_email: profiles.email,
      owner_name: profiles.userFirstName,
      rsvp_count: sql<number>`(
        select count(*)::int from ${rsvps} where ${rsvps.eventId} = ${qualified(events.id)}
      )`,
      tier: events.tier,
      online_until: events.onlineUntil,
      owner_last_name: profiles.userLastName,
      guests_count: sql<number>`(
        select count(*)::int from guests g where g.event_id = ${qualified(events.id)}
      )`,
    })
    .from(events)
    .leftJoin(profiles, eq(profiles.id, events.ownerId))
    .orderBy(desc(events.createdAt))
    .limit(limite);
}

/* ============================================================= paiements === */

export async function readAllPayments(limite = 1000) {
  const rows = await db
    .select({
      id: payments.id,
      event_id: payments.eventId,
      partner1_name: events.partner1Name,
      partner2_name: events.partner2Name,
      slug: events.slug,
      owner_email: profiles.email,
      amount_fcfa: payments.amountFcfa,
      currency: payments.currency,
      payment_type: payments.paymentType,
      status: payments.status,
      reference: payments.paystackReference,
      transaction_id: payments.paystackTransactionId,
      method: payments.paymentMethod,
      created_at: payments.createdAt,
      updated_at: payments.updatedAt,
      kind: payments.kind,
      tier: payments.tier,
      discount: payments.discount,
      promo_code: payments.promoCode,
      confirmed_at: payments.confirmedAt,
      receipt_number: payments.receiptNumber,
      payer_name: payments.payerName,
      family: events.family,
      owner_first_name: profiles.userFirstName,
      // Argent reçu sans offre accordée : doublon, événement supprimé, montant faux.
      to_refund: sql<boolean>`(
        (${payments.status} = 'success' and ${payments.metadata} ->> 'needs_refund' = 'true')
        or (${payments.status} = 'failed' and ${payments.metadata} ->> 'amount_mismatch' = 'true')
      ) is true`,
      refund_reason: sql<string | null>`${payments.metadata} ->> 'reason'`,
    })
    .from(payments)
    .leftJoin(events, eq(events.id, payments.eventId))
    .leftJoin(profiles, eq(profiles.id, payments.userId))
    .orderBy(desc(payments.createdAt))
    .limit(limite);

  return rows.map((p) => ({
    id: p.id,
    event_id: p.event_id,
    couple: p.partner1_name ? `${p.partner1_name} & ${p.partner2_name}` : "—",
    slug: p.slug ?? null,
    owner_email: p.owner_email ?? null,
    amount_xof: Number(p.amount_fcfa ?? 0),
    currency: p.currency ?? "XOF",
    payment_type: p.payment_type,
    status: p.status,
    reference: p.reference,
    transaction_id: p.transaction_id,
    method: p.method,
    created_at: p.created_at,
    updated_at: p.updated_at,
    kind: p.kind,
    tier: p.tier,
    discount: Number(p.discount ?? 0),
    promo_code: p.promo_code ?? null,
    confirmed_at: p.confirmed_at,
    receipt_number: p.receipt_number,
    payer_name: p.payer_name ?? p.owner_first_name ?? null,
    family: p.family,
    to_refund: p.to_refund,
    refund_reason: p.refund_reason,
  }));
}

/* ======================================================= journal d'emails === */

const ECHECS = ["bounced", "rejected", "complained", "suppressed", "failed"];

/**
 * Le journal d'envoi, et ses totaux.
 *
 * Les totaux sont comptés en base. Les lignes rendues sont plafonnées — le
 * journal grossit sans fin, et l'écran n'en montre qu'une page — mais les
 * totaux, eux, portent sur tout le journal.
 */
export async function readEmailLog(limite = 1000) {
  const [logs, totaux] = await Promise.all([
    db
      .select({
        id: emailSendLog.id,
        template_name: emailSendLog.templateName,
        recipient_email: emailSendLog.recipientEmail,
        status: emailSendLog.status,
        error_message: emailSendLog.errorMessage,
        created_at: emailSendLog.createdAt,
      })
      .from(emailSendLog)
      .orderBy(desc(emailSendLog.createdAt))
      .limit(limite),
    db
      .select({
        sent: sql<number>`count(*) filter (where ${emailSendLog.status} = 'sent')::int`,
        failed: sql<number>`count(*) filter (where ${inArray(emailSendLog.status, ECHECS)})::int`,
        last24: sql<number>`count(*) filter (where ${emailSendLog.createdAt} >= now() - interval '24 hours')::int`,
        total: compte,
      })
      .from(emailSendLog),
  ]);
  return {
    logs,
    totals: totaux[0] ?? { sent: 0, failed: 0, last24: 0, total: 0 },
    historyStartsAt: null as string | null,
    notice:
      "Journal interne de tous les envois (Resend et historique antérieur). Le statut « sent » signifie accepté par le service d'envoi.",
  };
}

/* ============================================================= activité === */

export interface ActivityItem {
  id: string;
  kind: "signup" | "wedding_created" | "wedding_published" | "rsvp" | "payment" | "ticket" | "email_failed";
  label: string;
  subtitle: string | null;
  created_at: string;
}

/**
 * Le fil d'activité : inscriptions, créations, publications, réponses.
 *
 * Les quatre sources sont fusionnées et triées **en base**, par une union, puis
 * tronquées. L'ancienne version prenait 40 lignes de chaque, les fusionnait en
 * JavaScript puis gardait les 80 premières : une journée chargée en réponses
 * pouvait masquer toutes les inscriptions.
 */
export async function readActivity(limite = 150): Promise<ActivityItem[]> {
  const rows = await db.execute(sql`
    (select 'signup-' || p.id as id, 'signup' as kind,
            'Nouvelle inscription : ' || coalesce(nullif(p.user_first_name, ''), nullif(p.display_name, ''), p.email, 'compte sans nom') as label,
            p.email as subtitle, p.created_at as created_at
       from ${profiles} p order by p.created_at desc limit ${limite})
    union all
    (select 'wed-' || w.id, 'wedding_created',
            'Événement créé : ' || coalesce(nullif(trim(both ' &' from coalesce(w.partner1_name, '') || ' & ' || coalesce(w.partner2_name, '')), ''), 'sans nom'),
            null, w.created_at
       from ${events} w order by w.created_at desc limit ${limite})
    union all
    (select 'pub-' || w.id, 'wedding_published',
            'Page publiée : ' || coalesce(nullif(trim(both ' &' from coalesce(w.partner1_name, '') || ' & ' || coalesce(w.partner2_name, '')), ''), 'sans nom'),
            null, w.published_at
       from ${events} w
      where w.is_published = true and w.published_at is not null
      order by w.published_at desc limit ${limite})
    union all
    (select 'rsvp-' || r.id, 'rsvp',
            'Réponse de ' || coalesce(nullif(r.guest_name, ''), 'un invité')
              || coalesce(' · ' || nullif(trim(both ' &' from coalesce(w.partner1_name, '') || ' & ' || coalesce(w.partner2_name, '')), ''), ''),
            case when r.attending then 'présent' else 'absent' end, r.created_at
       from ${rsvps} r left join ${events} w on w.id = r.event_id
      order by r.created_at desc limit ${limite})
    union all
    (select 'pay-' || x.id, 'payment',
            'Paiement reçu · ' || coalesce(nullif(trim(both ' &' from coalesce(w.partner1_name, '') || ' & ' || coalesce(w.partner2_name, '')), ''), 'événement')
              || ' · ' || to_char(x.amount_fcfa, 'FM999G999G999') || ' F',
            case when x.kind = 'upgrade' then 'passage en Premium' else coalesce(x.tier::text, 'publication') end,
            coalesce(x.confirmed_at, x.created_at)
       from payments x left join ${events} w on w.id = x.event_id
      where x.status = 'success'
      order by coalesce(x.confirmed_at, x.created_at) desc limit ${limite})
    union all
    (select 'tk-' || t.id, 'ticket',
            'Ticket support : ' || t.subject,
            coalesce(t.category, '') , t.created_at
       from support_tickets t order by t.created_at desc limit ${limite})
    union all
    (select 'mail-' || m.id, 'email_failed',
            'E-mail non distribué : ' || m.template_name,
            case m.status when 'bounced' then 'adresse rejetée' else 'échec d''envoi' end || coalesce(' · ' || m.recipient_email, ''), m.created_at
       from email_send_log m where m.status in ('failed', 'bounced')
      order by m.created_at desc limit ${limite})
    order by created_at desc
    limit ${limite}
  `);
  return rows as unknown as ActivityItem[];
}

/** Les comptes dont l'identifiant est connu, pour l'écran de modération. */
export async function readProfilesByIds(ids: string[]) {
  if (!ids.length) return [];
  return db
    .select({ id: profiles.id, email: profiles.email, display_name: profiles.displayName })
    .from(profiles)
    .where(inArray(profiles.id, ids));
}

/** Le nombre d'événements publiés, pour le compteur de la vitrine. */
export async function readPublishedCount() {
  const [row] = await db.select({ n: compte }).from(events).where(eq(events.isPublished, true));
  return row?.n ?? 0;
}

/** Vrai si ce slug est déjà pris par un autre événement, ou par une page du site. */
export async function slugTaken(slug: string, excludeId?: string) {
  if (isReservedAddress(slug)) return true;
  const [row] = await db
    .select({ id: events.id })
    .from(events)
    .where(
      excludeId
        ? and(eq(events.slug, slug), sql`${events.id} <> ${excludeId}`)
        : eq(events.slug, slug),
    )
    .limit(1);
  return !!row;
}

/** L'état d'onboarding des événements d'un utilisateur, pour la reprise après connexion. */
export async function readOnboardingState(userId: string) {
  return db
    .select({
      id: events.id,
      onboarding_step: events.onboardingStep,
      created_at: events.createdAt,
      partner1_name: events.partner1Name,
      partner2_name: events.partner2Name,
    })
    .from(events)
    .where(eq(events.ownerId, userId))
    .orderBy(desc(events.createdAt));
}

/** Vrai si une adresse est déjà associée à un compte. */
export async function emailExists(email: string) {
  const [row] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(sql`lower(${profiles.email}) = lower(${email.trim()})`)
    .limit(1);
  return !!row;
}

/** Le compte créé il y a moins de 15 minutes avec cette adresse, sinon null. */
export async function recentSignup(
  email: string,
): Promise<{ id: string; email: string; name: string } | null> {
  const rows = (await db.execute(sql`
    select u.id, u.email,
           coalesce(nullif(trim(p.display_name), ''), split_part(u.email, '@', 1)) as name
      from auth.users u
      left join profiles p on p.id = u.id
     where lower(u.email) = lower(${email.trim()})
       and u.created_at > now() - interval '15 minutes'
     limit 1`)) as unknown as { id: string; email: string; name: string }[];
  return rows[0] ?? null;
}
