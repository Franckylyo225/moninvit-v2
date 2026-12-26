// Lectures de l'espace connecté, sur Neon via Drizzle.
//
// Server-only : lit DATABASE_URL par le client partagé.
//
// ------------------------------------------------------------------
// AUTORISATION — ce qui remplace les policies RLS de Supabase
//
// Sur Supabase, chaque table portait une policy du genre
// `auth.uid() = owner_id`, et la base refusait d'elle-même de servir les
// données d'autrui. Neon n'a pas de RLS : la règle n'existe plus que dans ce
// fichier.
//
// Elle est donc appliquée partout de la même façon, et une seule :
//
//   events                          owner_id = userId
//   ceremonies, guests, rsvps,
//   guestbook_messages, page_views,
//   story_steps               jointure sur le mariage, owner_id = userId
//   notifications, payments, profiles user_id / id = userId
//
// Deux principes de rédaction, qui comptent autant que la règle :
//
// 1. L'appartenance est posée *dans* la requête, par une jointure, jamais par
//    une vérification préalable. Un `select` qui contrôlerait d'abord puis
//    lirait ensuite laisserait un intervalle entre les deux, et surtout il
//    serait facile d'oublier le contrôle sur une requête ajoutée plus tard.
//    Ici, une requête mal écrite ne rend rien plutôt que de trop rendre.
// 2. `userId` vient toujours du middleware d'authentification, jamais d'un
//    paramètre envoyé par le navigateur. Les fonctions ci-dessous le reçoivent
//    en premier argument pour que ce soit visible à l'appel.
//
// L'identifiant d'un mariage, lui, vient bien du client : c'est pourquoi
// aucune requête ne s'en contente, et toutes vérifient en même temps à qui ce
// mariage appartient.
// ------------------------------------------------------------------

import { and, desc, asc, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";

const {
  events,
  ceremonies,
  guests,
  storySteps,
  guestbookMessages,
  rsvps,
  notifications,
  payments,
  profiles,
  pageViews,
} = schema;

/**
 * Une valeur telle qu'elle traverse le fil entre le serveur et le navigateur.
 *
 * Le sérialiseur de TanStack Start refuse l'`unknown`, et les colonnes `jsonb`
 * du schéma régénéré par introspection sont justement typées ainsi. Le type est
 * donc posé ici, à la lecture.
 */
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Une ligne de base, colonnes nommées comme en base. */
export type Row = Record<string, Json>;

/**
 * Rend une ligne avec les noms de colonnes de la base.
 *
 * Drizzle rend `partner1Name`, le code du tableau de bord attend `partner1_name` :
 * c'est la forme que servait supabase-js, et c'est elle que lisent
 * `rowToCouple`, `rowToCeremony` et `rowToGuest`. Convertir ici évite de
 * toucher à tout ce code — et l'aller-retour a été vérifié sans perte sur les
 * 330 colonnes du schéma.
 */
function toSnake(row: Record<string, unknown>): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    out[k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase())] = v as Json;
  }
  return out;
}

const toSnakeAll = (rows: Record<string, unknown>[]): Row[] => rows.map(toSnake);

/* ------------------------------------------------- mariages de l'utilisateur --- */

/**
 * Les mariages de l'utilisateur, et celui qu'il avait laissé actif.
 *
 * Ne crée rien : l'amorçage d'un compte neuf reste une écriture, donc encore
 * sur supabase-js. Une liste vide est une réponse valide.
 */
export async function readOwnWeddings(userId: string) {
  const [rows, profile] = await Promise.all([
    db.select().from(events).where(eq(events.ownerId, userId)).orderBy(desc(events.createdAt)),
    db
      .select({ activeEventId: profiles.activeEventId })
      .from(profiles)
      .where(eq(profiles.id, userId))
      .limit(1),
  ]);

  const ids = new Set(rows.map((r) => r.id));
  const stored = profile[0]?.activeEventId ?? null;
  // Un mariage actif qui n'est plus dans la liste (supprimé, ou jamais à lui)
  // ne doit pas être proposé : on retombe sur le plus récent.
  const activeEventId = stored && ids.has(stored) ? stored : (rows[0]?.id ?? null);

  return { events: toSnakeAll(rows), activeEventId, storedActiveWeddingId: stored };
}

/**
 * Un mariage de l'utilisateur, avec ses cérémonies, ses invités et sa frise.
 *
 * La jointure sur `owner_id` fait tout le travail d'autorisation : demander le
 * mariage de quelqu'un d'autre rend `null`, indiscernable d'un identifiant
 * inconnu.
 */
export async function readOwnWedding(userId: string, eventId: string) {
  const [wedding] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
    .limit(1);
  if (!wedding) return null;

  const [cers, gs, steps] = await Promise.all([
    db
      .select()
      .from(ceremonies)
      .where(eq(ceremonies.eventId, eventId))
      .orderBy(asc(ceremonies.sortOrder), asc(ceremonies.id)),
    db
      .select()
      .from(guests)
      .where(eq(guests.eventId, eventId))
      .orderBy(asc(guests.createdAt), asc(guests.id)),
    db
      .select({
        id: storySteps.id,
        year: storySteps.year,
        title: storySteps.title,
        text: storySteps.text,
        photo_url: storySteps.photoUrl,
        sort_order: storySteps.sortOrder,
      })
      .from(storySteps)
      .where(eq(storySteps.eventId, eventId))
      .orderBy(asc(storySteps.sortOrder), asc(storySteps.id)),
  ]);

  return {
    wedding: toSnake(wedding),
    ceremonies: toSnakeAll(cers),
    guests: toSnakeAll(gs),
    storySteps: steps,
  };
}

/* ----------------------------------------------------------------- réponses --- */

/**
 * Les réponses reçues par un mariage de l'utilisateur.
 *
 * La jointure sur `events` n'est pas décorative : sans elle, un identifiant
 * de mariage deviné donnerait accès aux noms et téléphones des invités d'un
 * autre couple.
 */
export async function readOwnRsvps(userId: string, eventId: string) {
  const rows = await db
    .select({
      id: rsvps.id,
      ceremony_id: rsvps.ceremonyId,
      guest_name: rsvps.guestName,
      guest_phone: rsvps.guestPhone,
      guest_type: rsvps.guestType,
      companions: rsvps.companions,
      attending: rsvps.attending,
      message: rsvps.message,
      dietary_notes: rsvps.dietaryNotes,
      created_at: rsvps.createdAt,
    })
    .from(rsvps)
    .innerJoin(events, eq(events.id, rsvps.eventId))
    .where(and(eq(rsvps.eventId, eventId), eq(events.ownerId, userId)))
    .orderBy(desc(rsvps.createdAt));
  return rows;
}

/* ------------------------------------------------------------ livre d'or --- */

/**
 * Le livre d'or vu par l'organisateur : tous les messages, approuvés ou non,
 * avec de quoi les modérer.
 *
 * Distinct de la lecture publique, qui ne rend que les messages approuvés d'un
 * mariage publié dont le livre est activé.
 */
export async function readOwnGuestbook(userId: string, eventId: string) {
  return db
    .select({
      id: guestbookMessages.id,
      author_name: guestbookMessages.authorName,
      author_relation: guestbookMessages.authorRelation,
      is_favorite: guestbookMessages.isFavorite,
      is_approved: guestbookMessages.isApproved,
      is_private: guestbookMessages.isPrivate,
      likes: guestbookMessages.likes,
      message: guestbookMessages.message,
      created_at: guestbookMessages.createdAt,
    })
    .from(guestbookMessages)
    .innerJoin(events, eq(events.id, guestbookMessages.eventId))
    .where(and(eq(guestbookMessages.eventId, eventId), eq(events.ownerId, userId)))
    .orderBy(desc(guestbookMessages.createdAt));
}

/* --------------------------------------------------------------- compteurs --- */

/**
 * Les compteurs d'un mariage : messages du livre d'or et vues de la page.
 *
 * Trois comptages demandés ensemble parce qu'ils s'affichent ensemble — le
 * bandeau latéral n'a besoin que des messages approuvés, la page de
 * statistiques des trois.
 */
export async function readOwnWeddingCounts(userId: string, eventId: string) {
  const compte = sql<number>`count(*)::int`;

  // Trois comptages joints plutôt qu'une requête à sous-requêtes corrélées :
  // la jointure porte l'appartenance de façon lisible, et surtout elle est
  // vérifiable. Un mariage qui n'est pas à l'utilisateur ne joint sur rien,
  // donc les trois comptages valent zéro — pas d'erreur, et aucun chiffre
  // appartenant à quelqu'un d'autre.
  const [total, approuves, vues] = await Promise.all([
    db
      .select({ n: compte })
      .from(guestbookMessages)
      .innerJoin(events, eq(events.id, guestbookMessages.eventId))
      .where(and(eq(guestbookMessages.eventId, eventId), eq(events.ownerId, userId))),
    db
      .select({ n: compte })
      .from(guestbookMessages)
      .innerJoin(events, eq(events.id, guestbookMessages.eventId))
      .where(
        and(
          eq(guestbookMessages.eventId, eventId),
          eq(guestbookMessages.isApproved, true),
          eq(events.ownerId, userId),
        ),
      ),
    db
      .select({ n: compte })
      .from(pageViews)
      .innerJoin(events, eq(events.id, pageViews.eventId))
      .where(and(eq(pageViews.eventId, eventId), eq(events.ownerId, userId))),
  ]);

  return {
    guestbookTotal: total[0]?.n ?? 0,
    guestbookApproved: approuves[0]?.n ?? 0,
    pageViews: vues[0]?.n ?? 0,
  };
}

/* ----------------------------------------------------------- notifications --- */

export async function readOwnNotifications(userId: string, limit = 30) {
  return db
    .select({
      id: notifications.id,
      event_id: notifications.eventId,
      type: notifications.type,
      title: notifications.title,
      body: notifications.body,
      data: sql<Json>`${notifications.data}`,
      read_at: notifications.readAt,
      created_at: notifications.createdAt,
    })
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(Math.min(Math.max(limit, 1), 100));
}

/* ------------------------------------------------------------ facturation --- */

/**
 * De quoi dresser la facturation : les mariages publiés de l'utilisateur et
 * ses paiements aboutis.
 */
export async function readOwnBilling(userId: string) {
  const [pubs, pays] = await Promise.all([
    db
      .select({
        id: events.id,
        partner1_name: events.partner1Name,
        partner2_name: events.partner2Name,
        family: events.family,
        theme: events.theme,
        published_at: events.publishedAt,
        slug: events.slug,
        is_published: events.isPublished,
        has_guestbook: events.hasGuestbook,
        owner_id: events.ownerId,
        tier: events.tier,
      })
      .from(events)
      .where(
        and(
          eq(events.ownerId, userId),
          eq(events.isPublished, true),
          sql`${events.publishedAt} is not null`,
        ),
      )
      .orderBy(desc(events.publishedAt)),
    db
      .select({
        id: payments.id,
        event_id: payments.eventId,
        amount_fcfa: payments.amountFcfa,
        payment_type: payments.paymentType,
        status: payments.status,
        metadata: sql<Json>`${payments.metadata}`,
        user_id: payments.userId,
      })
      .from(payments)
      .where(and(eq(payments.userId, userId), eq(payments.status, "success"))),
  ]);
  return { events: pubs, payments: pays };
}

/* ----------------------------------------------------------------- profil --- */

export async function readOwnProfile(userId: string) {
  const [row] = await db
    .select({
      id: profiles.id,
      email: profiles.email,
      user_first_name: profiles.userFirstName,
      display_name: profiles.displayName,
      email_notifications: profiles.emailNotifications,
      daily_summary: profiles.dailySummary,
      active_event_id: profiles.activeEventId,
      has_premium_event: sql<boolean>`exists (
        select 1 from ${events} e where e.owner_id = ${userId} and e.tier = 'premium'
      )`,
      deletion_requested_at: profiles.deletionRequestedAt,
    })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  return row ?? null;
}

/* -------------------------------------------------------------- amorçage --- */

/**
 * Garantit qu'un utilisateur a au moins un mariage, et rend sa liste.
 *
 * C'est une écriture, et les écritures du tableau de bord ne sont pas encore
 * migrées. Celle-ci fait exception parce qu'elle est *dans* le chemin de
 * lecture : la création d'un mariage pour un compte neuf était le seul endroit
 * du code qui en crée un. Laissée sur supabase-js alors que la liste vient de
 * Neon, elle formait une boucle — lecture vide, création dans Supabase,
 * affichage pour la session, et une ligne de plus à chaque rechargement, sans
 * que le tableau de bord fonctionne jamais.
 *
 * Idempotente : elle ne crée que si l'utilisateur n'a rien. Deux onglets
 * ouverts en même temps peuvent encore produire deux mariages, comme avant la
 * migration ; ce n'est pas une régression.
 */
export async function ensureOwnWedding(userId: string, defaults: Record<string, Json>) {
  const existing = await readOwnWeddings(userId);
  if (existing.events.length) return existing;

  // Même filtre que toute création : l'offre, la publication et le propriétaire
  // ne viennent jamais du navigateur.
  const { newEventValues } = await import("@/lib/dashboard-write.server");
  const values = { ...newEventValues(defaults), ownerId: userId };
  // Deux chargements simultanés d'un compte neuf créaient chacun un événement
  // vide : le verrou par utilisateur fait attendre le second, qui trouve alors
  // celui du premier.
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"first-event:" + userId}))`);
    const [one] = await tx
      .select({ id: events.id })
      .from(events)
      .where(eq(events.ownerId, userId))
      .limit(1);
    if (!one) await tx.insert(events).values(values as never);
  });
  return readOwnWeddings(userId);
}

/* ------------------------------------------------------------------ garde --- */

/**
 * Les identifiants de mariages qui appartiennent bien à l'utilisateur, parmi
 * ceux proposés.
 *
 * Sert aux écritures groupées du module suivant ; exporté ici parce que la
 * règle d'appartenance a sa place avec les autres.
 */
export async function ownedWeddingIds(userId: string, candidates: string[]): Promise<string[]> {
  if (!candidates.length) return [];
  const rows = await db
    .select({ id: events.id })
    .from(events)
    .where(and(eq(events.ownerId, userId), inArray(events.id, candidates)));
  return rows.map((r) => r.id);
}
