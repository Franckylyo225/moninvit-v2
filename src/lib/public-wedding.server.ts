// Lectures de la page publique d'invitation, sur Neon via Drizzle.
//
// Server-only : lit DATABASE_URL par le client partagé.
//
// ------------------------------------------------------------------
// AUTORISATION — ce qui remplace les policies RLS de Supabase
//
// Sur Supabase, l'anonymat était borné par la base elle-même : une policy par
// table disait ce que le rôle `anon` pouvait lire. Neon n'a pas de RLS en
// place, donc la borne n'existe plus que dans ce fichier. Chaque requête ci-
// dessous porte explicitement la condition que portait sa policy :
//
//   events             is_published = true
//   ceremonies           le mariage parent est publié
//   story_steps  le mariage parent est publié
//   guestbook_messages   is_approved = true ET le mariage parent est publié
//                        ET has_guestbook = true
//   guests               le token d'invitation correspond, et le mariage est
//                        publié — `guests` est une table privée, jamais
//                        lisible en anonyme autrement
//
// Deux conséquences à ne pas perdre de vue :
//
// 1. Aucune de ces fonctions ne doit servir à lire un mariage non publié. Un
//    slug inconnu et un slug non publié rendent la même chose : rien.
// 2. Les colonnes rendues sont énumérées une à une, jamais `select *`. La page
//    publique n'affiche pas `owner_id`, ni les emails de contact privés, ni
//    les compteurs internes, et ce qui n'est pas listé ici ne quitte pas le
//    serveur.
// ------------------------------------------------------------------

import { eventName, pageFamily } from "@/lib/event-family";
import { and, asc, desc, eq, sql, type AnyColumn } from "drizzle-orm";
import { db, schema } from "@/db/index.server";

const { events, ceremonies, storySteps, guestbookMessages, guests, rsvps } = schema;

/**
 * Le contenu d'une colonne `jsonb`.
 *
 * Le schéma régénéré par l'introspection type ces colonnes en `unknown`, et le
 * sérialiseur de TanStack Start refuse de faire passer de l'`unknown` sur le
 * fil. Le type est donc posé ici, à la lecture — et pas dans
 * `drizzle/schema.ts`, que la prochaine introspection réécrirait.
 */
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Une colonne `jsonb` lue comme du JSON plutôt que comme de l'inconnu. */
const json = <T extends AnyColumn>(col: T) => sql<Json>`${col}`;

/** Les colonnes du mariage que la page publique affiche. */
const WEDDING_PUBLIC_COLUMNS = {
  id: events.id,
  tier: events.tier,
  partner1_name: events.partner1Name,
  partner2_name: events.partner2Name,
  event_date: events.eventDate,
  city: events.city,
  intro_message: events.introMessage,
  couple_story: events.coupleStory,
  story_enabled: events.storyEnabled,
  story_title: events.storyTitle,
  story_body: events.storyBody,
  story_images: events.storyImages,
  story_style: json(events.storyStyle),
  story_layout: events.storyLayout,
  story_photo_shape: events.storyPhotoShape,
  theme_block_enabled: events.themeBlockEnabled,
  theme_block_title: events.themeBlockTitle,
  speakers: events.speakers,
  perks: events.perks,
  partners: events.partners,
  theme_block_body: events.themeBlockBody,
  theme_block_reference: events.themeBlockReference,
  theme_block_style: json(events.themeBlockStyle),
  gallery_enabled: events.galleryEnabled,
  gallery_title: events.galleryTitle,
  gallery_images: events.galleryImages,
  gallery_display: events.galleryDisplay,
  hero_image_url: events.heroImageUrl,
  template_id: events.templateId,
  theme: events.theme,
  palette: events.palette,
  event_type: events.family,
  accent: events.accent,
  accent_color: events.accentColor,
  background_base: events.backgroundBase,
  secondary_color: events.secondaryColor,
  ornament_color: events.ornamentColor,
  text_color: events.textColor,
  custom_font_title: events.customFontTitle,
  custom_font_body: events.customFontBody,
  hashtag: events.hashtag,
  slug: events.slug,
  is_published: events.isPublished,
  published_at: events.publishedAt,
  has_envelope_animation: events.hasEnvelopeAnimation,
  has_opening_effect: events.hasOpeningEffect,
  opening_effect_slug: events.openingEffectSlug,
  contact_name: events.contactName,
  contact_phone: events.contactPhone,
  contact_email: events.contactEmail,
  dress_code_enabled: events.dressCodeEnabled,
  dress_code_title: events.dressCodeTitle,
  dress_code_display: events.dressCodeDisplay,
  dress_code_note: events.dressCodeNote,
  dress_code_colors: events.dressCodeColors,
  dress_code_images: json(events.dressCodeImages),
  custom_info_title: events.customInfoTitle,
  custom_info_body: events.customInfoBody,
  caption: events.caption,
  countdown_enabled: events.countdownEnabled,
  countdown_units: events.countdownUnits,
  countdown_style: json(events.countdownStyle),
  practical_info_enabled: events.practicalInfoEnabled,
  practical_parking: events.practicalParking,
  practical_accommodation: events.practicalAccommodation,
  practical_contact_name: events.practicalContactName,
  practical_contact_phone: events.practicalContactPhone,
  practical_custom_fields: json(events.practicalCustomFields),
  registry_enabled: events.registryEnabled,
  registry_title: events.registryTitle,
  registry_note: events.registryNote,
  registry_stores: json(events.registryStores),
  share_title: events.shareTitle,
  share_description: events.shareDescription,
  share_image_url: events.shareImageUrl,
  particle_effect_slug: events.particleEffectSlug,
  particle_intensity: events.particleIntensity,
  particle_speed: events.particleSpeed,
  particle_size: events.particleSize,
  particle_color_mode: events.particleColorMode,
  particle_trigger_open: events.particleTriggerOpen,
  particle_trigger_loop: events.particleTriggerLoop,
  particle_trigger_rsvp: events.particleTriggerRsvp,
  music_enabled: events.musicEnabled,
  music_slug: events.musicSlug,
  has_guestbook: events.hasGuestbook,
  guestbook_public: events.guestbookPublic,
  rsvp_deadline: events.rsvpDeadline,
  guestbook_title: events.guestbookTitle,
  guestbook_subtitle: events.guestbookSubtitle,
  splash_enabled: events.splashEnabled,
  splash_bg_mode: events.splashBgMode,
  splash_bg_color: events.splashBgColor,
  splash_bg_image_url: events.splashBgImageUrl,
  splash_kicker: events.splashKicker,
  splash_tap_label: events.splashTapLabel,
  splash_show_date: events.splashShowDate,
  opening_page_model: events.openingPageModel,
  opening_page_effect: events.openingPageEffect,
  opening_page_config: json(events.openingPageConfig),
  rsvp_enabled: events.rsvpEnabled,
  rsvp_quota: events.rsvpQuota,
  rsvp_quota_behavior: events.rsvpQuotaBehavior,
} as const;

const CEREMONY_PUBLIC_COLUMNS = {
  id: ceremonies.id,
  type: ceremonies.type,
  label: ceremonies.label,
  name: ceremonies.name,
  date: ceremonies.date,
  time_start: ceremonies.timeStart,
  time_end: ceremonies.timeEnd,
  venue: ceremonies.venue,
  maps_url: ceremonies.mapsUrl,
  dress_code: ceremonies.dressCode,
  color: ceremonies.color,
  capacity: ceremonies.capacity,
  notes: ceremonies.notes,
  program: json(ceremonies.program),
  status: ceremonies.status,
  public_slug: ceremonies.publicSlug,
  sort_order: ceremonies.sortOrder,
} as const;

const STORY_PUBLIC_COLUMNS = {
  id: storySteps.id,
  year: storySteps.year,
  title: storySteps.title,
  text: storySteps.text,
  photo_url: storySteps.photoUrl,
  sort_order: storySteps.sortOrder,
} as const;

/**
 * Le nombre de places confirmées pour un mariage publié.
 *
 * Reprend mot pour mot le calcul de la fonction `rsvp_confirmed_count` de
 * Supabase, qui n'existe pas sur Neon : une réponse positive compte pour la
 * personne plus ses accompagnants, un `companions` négatif ou nul comptant
 * pour zéro.
 */
async function confirmedSeats(eventId: string): Promise<number> {
  // Lu pour un mariage déjà reconnu publié par l'appelant.
  return seatsTaken(db, eventId);
}

/** Vrai si un événement publié porte ce slug. Un brouillon répond comme un inconnu. */
export async function publicWeddingExists(slug: string): Promise<boolean> {
  const [row] = await db
    .select({ id: events.id })
    .from(events)
    .where(and(eq(events.slug, slug), eq(events.isPublished, true)))
    .limit(1);
  return !!row;
}

/**
 * Le mariage publié portant ce slug, avec ce que la page affiche autour.
 *
 * Rend un mariage à `null` quand le slug est inconnu **ou** quand le mariage
 * n'est pas publié : la page ne doit pas pouvoir distinguer les deux cas, sans
 * quoi elle révélerait l'existence d'invitations encore privées.
 */
export async function readPublicWedding(slug: string, design?: "v1" | "v2") {
  // Demandés tout de suite : presque toujours en mémoire, jamais en erreur.
  const { readOpeningRules } = await import("@/lib/opening-rules.server");
  const openingRules = readOpeningRules();
  const { readLegacySnapshot, toLegacyWedding } = await import("@/lib/legacy-page.server");
  // Page partagée avant la V2 et gardée avec son design : demandée en même temps.
  const legacySnapshot = readLegacySnapshot(slug, design).catch((e) => {
    console.error("[legacy] lecture de la copie", e);
    return null;
  });
  let [wedding] = await db
    .select(WEDDING_PUBLIC_COLUMNS)
    .from(events)
    .where(and(eq(events.slug, slug), eq(events.isPublished, true)))
    .limit(1);

  if (!wedding)
    return { wedding: null, ceremonies: [], storySteps: [], rsvpCount: 0, legacy: null };
  const snapshot = await legacySnapshot;
  const { hideDisabledContent } = await import("@/lib/page-visibility");
  const legacyWedding = snapshot
    ? toLegacyWedding(hideDisabledContent({ ...wedding }), snapshot)
    : null;

  // Sans Premium, la page en ligne ne montre pas ce que Premium ajoute, même
  // si l'organisateur l'a essayé dans l'aperçu.
  if (wedding.tier !== "premium") {
    const { readPremiumThemeIds, readStandardFallback } = await import("@/lib/offers.server");
    const { stripPremium } = await import("@/lib/offers");
    const [premiumThemes, fallback] = await Promise.all([
      readPremiumThemeIds(),
      readStandardFallback(wedding.event_type),
    ]);
    wedding = stripPremium(wedding, wedding.tier, (t) => premiumThemes.has(t), fallback);
  }

  // L'ouverture que cette offre comprend, parmi celles que MonInvit propose.
  // Après l'étape ci-dessus : le thème a pu changer, et son ouverture avec lui.
  if (wedding.splash_enabled !== false) {
    const { publishedOpening } = await import("@/components/public/opening/config");
    const family = pageFamily({
      family: wedding.event_type,
      theme: wedding.theme,
      partner1Name: wedding.partner1_name,
      partner2Name: wedding.partner2_name,
    });
    const model = publishedOpening(
      {
        theme: wedding.theme,
        openingPageModel: wedding.opening_page_model,
        isPublished: true,
        publishedAt: wedding.published_at,
      },
      family,
      { rules: await openingRules, tier: wedding.tier },
    );
    wedding = model
      ? { ...wedding, opening_page_model: model }
      : { ...wedding, splash_enabled: false };
  }

  // Une section masquée n'est pas envoyée au navigateur des invités.
  wedding = hideDisabledContent(wedding);
  // Page d'ouverture désactivée : ses textes et son image restent privés.
  if (wedding.splash_enabled === false) {
    wedding = {
      ...wedding,
      splash_kicker: null,
      splash_tap_label: null,
      splash_bg_image_url: null,
      opening_page_config: null,
    };
  }

  // Les deux listes ne dépendent pas l'une de l'autre : autant les demander
  // ensemble, la page attend les deux pour s'afficher.
  const [cers, steps, rsvpCount] = await Promise.all([
    db
      .select(CEREMONY_PUBLIC_COLUMNS)
      .from(ceremonies)
      // Une étape en brouillon n'est pas encore annoncée aux invités.
      .where(and(eq(ceremonies.eventId, wedding.id), eq(ceremonies.status, "publiée")))
      // `sort_order` est souvent à 0 partout : sans départage, c'est l'ordre
      // physique des lignes qui tranche, et il n'est pas le même d'une base à
      // l'autre. La date, l'heure puis l'identifiant rendent l'ordre stable.
      .orderBy(
        asc(ceremonies.sortOrder),
        asc(ceremonies.date),
        asc(ceremonies.timeStart),
        asc(ceremonies.id),
      ),
    wedding.story_enabled === false
      ? Promise.resolve([])
      : db
          .select(STORY_PUBLIC_COLUMNS)
          .from(storySteps)
          .where(eq(storySteps.eventId, wedding.id))
          .orderBy(asc(storySteps.sortOrder), asc(storySteps.id)),
    wedding.rsvp_enabled ? confirmedSeats(wedding.id) : Promise.resolve(0),
  ]);

  // Ordre chronologique, comme la frise du tableau de bord. Array.prototype.sort
  // est stable, donc deux cérémonies à la même date gardent leur sort_order.
  const orderedCeremonies = cers.slice().sort((a, b) => {
    const da = a.date || "9999-12-31";
    const dbb = b.date || "9999-12-31";
    if (da !== dbb) return da < dbb ? -1 : 1;
    const ta = a.time_start || "99:99";
    const tb = b.time_start || "99:99";
    return ta < tb ? -1 : ta > tb ? 1 : 0;
  });

  return {
    wedding,
    // Code vestimentaire masqué : celui des étapes aussi.
    ceremonies: wedding.dress_code_enabled
      ? orderedCeremonies
      : orderedCeremonies.map((c) => ({ ...c, dress_code: null })),
    storySteps: steps,
    rsvpCount,
    // La V1 montrait la tenue de chaque étape, sans réglage pour la masquer.
    legacy: legacyWedding
      ? { wedding: legacyWedding as Json as { [key: string]: Json }, ceremonies: orderedCeremonies }
      : null,
  };
}

/**
 * Les messages approuvés du livre d'or d'un mariage publié.
 *
 * La condition sur `has_guestbook` vient de la policy d'origine, et le code
 * supabase-js ne la portait pas : il s'en remettait à la base. Ici elle est
 * explicite, sinon désactiver le livre d'or cesserait d'en masquer le contenu.
 */
export async function readPublicGuestbook(eventId: string) {
  return db
    .select({
      id: guestbookMessages.id,
      author_name: guestbookMessages.authorName,
      author_relation: guestbookMessages.authorRelation,
      message: guestbookMessages.message,
      likes: guestbookMessages.likes,
      created_at: guestbookMessages.createdAt,
    })
    .from(guestbookMessages)
    .innerJoin(events, eq(events.id, guestbookMessages.eventId))
    .where(
      and(
        eq(guestbookMessages.eventId, eventId),
        eq(guestbookMessages.isApproved, true),
        eq(guestbookMessages.isPrivate, false),
        eq(events.isPublished, true),
        eq(events.hasGuestbook, true),
        eq(events.guestbookPublic, true),
        eq(events.tier, "premium"),
      ),
    )
    .orderBy(desc(guestbookMessages.createdAt))
    .limit(200);
}

/** Un cœur de plus sur un message public. Le navigateur évite le double clic. */
export async function likeGuestbookMessage(id: string): Promise<number | null> {
  const rows = (await db.execute(sql`
    update guestbook_messages m set likes = m.likes + 1
      from events e
     where m.id = ${id} and e.id = m.event_id
       and m.is_approved and not m.is_private
       and e.is_published and e.has_guestbook and e.guestbook_public and e.tier = 'premium'
     returning m.likes`)) as unknown as { likes: number }[];
  return rows[0]?.likes ?? null;
}

/**
 * L'invité désigné par le token de son lien personnel, sur un mariage publié.
 *
 * `guests` n'est lisible en anonyme par aucun autre chemin : c'est le token,
 * secret et propre à une personne, qui autorise cette lecture — exactement ce
 * que faisait la fonction `guest_by_invite_token` en SECURITY DEFINER.
 *
 * Deux écarts assumés avec elle, tous deux dans le sens de la retenue :
 *
 * - elle joignait `events` sur le seul slug, sans regarder `is_published` ;
 *   la condition est ajoutée ici, puisque la page publique d'un mariage non
 *   publié ne s'affiche de toute façon pas ;
 * - elle rendait aussi `phone`, `guest_type`, `ceremony_ids` et
 *   `allowed_plus_ones`. La page n'affiche que le prénom : le reste ne quitte
 *   plus le serveur.
 */
export async function readGuestByInviteToken(slug: string, token: string) {
  const [guest] = await db
    .select({ id: guests.id, name: guests.name })
    .from(guests)
    .innerJoin(events, eq(events.id, guests.eventId))
    .where(and(eq(events.slug, slug), eq(events.isPublished, true), eq(guests.inviteToken, token)))
    .limit(1);
  return guest ?? null;
}

/* ======================================================================
   ÉCRITURES PUBLIQUES
   ======================================================================

   Trois procédures de Supabase sont reprises ici : `rsvp_public_signup`,
   `rsvp_respond_by_token` et l'insertion de message du livre d'or. Les deux
   premières étaient des fonctions plpgsql en SECURITY DEFINER, la troisième un
   insert borné par une policy.

   Elles touchent plusieurs tables par appel, et doivent le faire tout ou rien :
   un invité créé sans ses réponses, ou des réponses sans l'invité, laisseraient
   le tableau de bord du marié incohérent. D'où une transaction par appel.

   LES DÉCLENCHEURS N'EXISTENT PAS SUR NEON. Sur Supabase, `rsvps` et
   `guestbook_messages` portaient chacun un `AFTER INSERT` qui créait la
   notification du propriétaire, et, pour les RSVP, enregistrait les paliers
   atteints. L'export DDL n'a repris ni les fonctions ni les déclencheurs, donc
   ces effets sont reproduits explicitement ci-dessous — sans quoi un marié
   cesserait d'être prévenu des confirmations et des messages reçus.

   E-mails : jamais un par réponse ni par mot. L'organisateur reçoit une
   notification dans son tableau de bord à chaque fois, et un e-mail seulement
   quand un palier est franchi (10, 20, 50, 100…). L'e-mail part après la
   transaction, pour ne pas la tenir ouverte pendant l'appel à Resend.
*/

/** Ce que rend une écriture publique, dans les termes que l'interface connaît. */
export type RsvpOutcome = "ok" | "invalid" | "not_found" | "closed" | "full";

type Db = typeof db;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
type Executor = Db | Tx;

/** Les paliers qui valent un e-mail à l'organisateur. */
const MILESTONES = [10, 20, 50, 100, 200, 500, 1000, 2000] as const;

/** Les paliers franchis en passant de `before` à `after`. */
function crossedMilestones(before: number, after: number): number[] {
  return MILESTONES.filter((m) => before < m && m <= after);
}

/** Un e-mail de palier à envoyer une fois la transaction validée. */
interface MilestoneMail {
  kind: "rsvp" | "guestbook";
  eventId: string;
  milestone: number;
}

const CEREMONY_PUBLISHED = "publiée";
const GUEST_TYPE_DEFAULT = "autre";

/** Le mariage visé par une écriture publique, ou `null` s'il est hors limites. */
async function publishedWeddingBySlug(tx: Executor, slug: string) {
  const [w] = await tx
    .select({
      id: events.id,
      ownerId: events.ownerId,
      rsvpEnabled: events.rsvpEnabled,
      rsvpQuota: events.rsvpQuota,
      hasGuestbook: events.hasGuestbook,
    })
    .from(events)
    .where(and(eq(events.slug, slug), eq(events.isPublished, true)))
    .limit(1);
  return w ?? null;
}

/** Les cérémonies publiées d'un mariage, dans l'ordre d'affichage. */
async function publishedCeremonyIds(tx: Executor, eventId: string): Promise<string[]> {
  const rows = await tx
    .select({ id: ceremonies.id })
    .from(ceremonies)
    .where(and(eq(ceremonies.eventId, eventId), eq(ceremonies.status, CEREMONY_PUBLISHED)))
    .orderBy(asc(ceremonies.sortOrder), asc(ceremonies.id));
  return rows.map((r) => r.id);
}

/**
 * Les places déjà confirmées : chaque personne une fois (elle-même plus ses
 * accompagnants), quel que soit le nombre de cérémonies auxquelles elle a
 * répondu. Une ligne de `rsvps` existe par cérémonie : les additionner telles
 * quelles comptait deux fois l'invité d'un mariage à deux cérémonies, et le
 * quota se remplissait deux fois trop vite.
 *
 * `exceptGuestId` retire les places d'un invité qui modifie sa réponse : ses
 * anciennes lignes vont être remplacées.
 */
export async function seatsTaken(
  tx: Executor,
  eventId: string,
  exceptGuestId?: string,
): Promise<number> {
  const rows = (await tx.execute(sql`
    select coalesce(sum(places), 0)::int as total from (
      select max(1 + greatest(coalesce(r.companions, 0), 0)) as places
        from rsvps r
       where r.event_id = ${eventId}
         and r.attending
         ${exceptGuestId ? sql`and r.guest_id is distinct from ${exceptGuestId}::uuid` : sql``}
       group by coalesce(r.guest_id::text, r.id::text)
    ) personnes`)) as unknown as { total: number }[];
  return Number(rows[0]?.total ?? 0);
}

/**
 * Sérialise les écritures publiques d'un même événement jusqu'à la fin de la
 * transaction. Sans ce verrou, deux réponses simultanées lisaient le même
 * nombre de places (et pouvaient dépasser le quota ensemble), et les paliers
 * étaient sautés : chaque envoi voyait un compteur déjà décalé par les autres.
 * Le verrou est propre à la transaction, compatible avec le pooler en mode
 * transaction, et ne bloque que les envois du même événement.
 */
export async function lockEventWrites(tx: Tx, scope: "rsvp" | "guestbook", eventId: string) {
  // L'attente est bornée : au-delà, l'invité reçoit un message clair plutôt
  // que l'erreur brute de la base (qui annule tout au bout de 2 minutes).
  await tx.execute(sql`set local lock_timeout = '15s'`);
  try {
    await tx.execute(
      sql`select pg_advisory_xact_lock(${scope === "rsvp" ? 1 : 2}::int, hashtext(${eventId}))`,
    );
  } catch (error) {
    const code =
      (error as { cause?: { code?: string }; code?: string }).cause?.code ??
      (error as { code?: string }).code;
    if (code === "55P03" || code === "57014") throw new Error(EVENT_BUSY);
    throw error;
  }
}

/** Message affiché à l'invité quand trop d'envois arrivent en même temps. */
export const EVENT_BUSY =
  "Beaucoup de réponses arrivent en même temps. Patientez quelques secondes puis réessayez.";

/** Les invités qui ont confirmé, chacun compté une fois quel que soit le nombre de cérémonies. */
async function confirmedGuests(tx: Executor, eventId: string): Promise<number> {
  const [row] = await tx
    .select({
      n: sql<number>`count(distinct coalesce(${rsvps.guestId}::text, ${rsvps.id}::text))::int`,
    })
    .from(rsvps)
    .where(and(eq(rsvps.eventId, eventId), eq(rsvps.attending, true)));
  return row?.n ?? 0;
}

/**
 * Un invité vient de confirmer : une notification dans le tableau de bord, et,
 * si un palier est franchi, sa notification et son e-mail (rendu à l'appelant,
 * qui l'envoie après la transaction).
 *
 * `before` est le nombre d'invités confirmés avant cette réponse.
 */
async function notifyRsvpConfirmed(
  tx: Executor,
  wedding: { id: string; ownerId: string },
  guestName: string,
  before: number,
): Promise<MilestoneMail[]> {
  await tx.insert(schema.notifications).values({
    userId: wedding.ownerId,
    eventId: wedding.id,
    type: "rsvp_confirmed",
    title: "Nouvelle confirmation",
    body: `${guestName || "Un invité"} a confirmé sa présence.`,
    data: { guest_name: guestName },
  });

  const after = await confirmedGuests(tx, wedding.id);
  const mails: MilestoneMail[] = [];
  for (const milestone of crossedMilestones(before, after)) {
    // Un palier n'est annoncé qu'une fois : la clé (event_id, milestone) le garantit.
    const posed = await tx
      .insert(schema.rsvpMilestonesSent)
      .values({ eventId: wedding.id, milestone })
      .onConflictDoNothing()
      .returning({ milestone: schema.rsvpMilestonesSent.milestone });
    if (!posed.length) continue;
    await tx.insert(schema.notifications).values({
      userId: wedding.ownerId,
      eventId: wedding.id,
      type: "rsvp_milestone",
      title: `Cap franchi : ${milestone} confirmations`,
      body: `${milestone} invités ont confirmé leur présence.`,
      data: { milestone, total: after },
    });
    mails.push({ kind: "rsvp", eventId: wedding.id, milestone });
  }
  return mails;
}

/**
 * Envoie les e-mails de palier. Ne lève jamais : un e-mail manqué ne doit pas
 * faire échouer la réponse de l'invité, déjà enregistrée.
 */
async function sendMilestoneMails(mails: MilestoneMail[]): Promise<void> {
  if (!mails.length) return;
  try {
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    for (const m of mails) {
      const [owner] = (await db.execute(sql`
        select coalesce(u.email, p.email) as email,
               coalesce(p.email_notifications, true) as ok,
               e.guestbook_notify_email as gb_ok,
               e.partner1_name as p1, e.partner2_name as p2, e.slug, e.family, e.theme
          from events e
          join auth.users u on u.id = e.owner_id
          left join profiles p on p.id = e.owner_id
         where e.id = ${m.eventId}`)) as unknown as {
        email: string | null;
        ok: boolean;
        gb_ok: boolean | null;
        p1: string | null;
        p2: string | null;
        slug: string | null;
        family: string | null;
        theme: string | null;
      }[];
      if (!owner?.email || !owner.ok) continue;
      if (m.kind === "guestbook" && owner.gb_ok === false) continue;
      const coupleLabel = eventName(
        pageFamily({ ...owner, partner1Name: owner.p1, partner2Name: owner.p2 }),
        owner.p1,
        owner.p2,
      );
      await sendTemplateEmail(
        m.kind === "rsvp" ? "rsvp-milestone" : "guestbook-milestone",
        owner.email,
        {
          templateData: {
            milestone: m.milestone,
            coupleLabel,
            slug: owner.slug ?? "",
            eventId: m.eventId,
            email: owner.email,
          },
          idempotencyKey: `${m.kind}-milestone-${m.eventId}-${m.milestone}`,
        },
      );
    }
  } catch (e) {
    console.error("[paliers] e-mail non envoyé", e);
  }
}

/** Les réponses d'un invité, telles que `guests.rsvps` les stocke. */
function guestRsvpPayload(ceremonyIds: string[], status: string, plusOnes: number) {
  return ceremonyIds.map((ceremonyId) => ({ ceremonyId, status, plusOnes }));
}

export interface PublicRsvpSignup {
  slug: string;
  name: string;
  phone?: string | null;
  guestType?: string | null;
  companions?: number | null;
  /** Faux pour un refus : fiche « décliné », sans accompagnant ni place comptée. */
  attending?: boolean | null;
  /** Cérémonies choisies par l'invité ; filtrées sur les publiées. */
  ceremonyIds?: string[] | null;
  companionNames?: string | null;
  dietaryNotes?: string | null;
  message?: string | null;
}

/**
 * Inscription d'un invité depuis la page publique — l'ancien
 * `rsvp_public_signup`.
 *
 * Crée la fiche invité puis une réponse positive par cérémonie publiée. Un
 * mariage non publié, inconnu, ou dont les confirmations sont fermées ne permet
 * rien : c'est ici que vit la borne que portait la policy RLS.
 */
export async function signUpPublicRsvp(input: PublicRsvpSignup): Promise<RsvpOutcome> {
  const name = input.name.trim();
  if (name.length < 2) return "invalid";
  const attending = input.attending !== false;
  const plusOnes = attending ? Math.max(0, Math.trunc(input.companions ?? 0)) : 0;
  const phone = (input.phone ?? "").trim() || null;
  const guestType = (input.guestType ?? "").trim() || GUEST_TYPE_DEFAULT;
  const clean = (v?: string | null) => (v ?? "").trim() || null;
  const companionNames = attending && plusOnes > 0 ? clean(input.companionNames) : null;
  const dietaryNotes = attending ? clean(input.dietaryNotes) : null;
  const message = clean(input.message);

  const result = await db.transaction(async (tx) => {
    const wedding = await publishedWeddingBySlug(tx, input.slug);
    if (!wedding) return { status: "not_found" as const };
    if (!wedding.rsvpEnabled) return { status: "closed" as const };

    const published = await publishedCeremonyIds(tx, wedding.id);
    // L'invité peut ne retenir qu'une partie des cérémonies ; jamais une
    // cérémonie non publiée ou d'un autre événement.
    const picked = input.ceremonyIds?.length
      ? published.filter((id) => input.ceremonyIds!.includes(id))
      : [];
    const ceremonyIds = picked.length ? picked : published;

    // À partir d'ici, une réponse à la fois pour cet événement : la partie
    // verrouillée est gardée la plus courte possible.
    await lockEventWrites(tx, "rsvp", wedding.id);

    // Le quota n'était vérifié que par l'interface, qui masque le formulaire
    // quand il est atteint. Le poser aussi ici ferme l'écart entre ce que la
    // page montre et ce que la base accepte.
    const quota =
      typeof wedding.rsvpQuota === "number" && wedding.rsvpQuota > 0 ? wedding.rsvpQuota : null;
    if (attending && quota !== null && (await seatsTaken(tx, wedding.id)) + 1 + plusOnes > quota) {
      return { status: "full" as const };
    }
    const before = attending ? await confirmedGuests(tx, wedding.id) : 0;

    const [guest] = await tx
      .insert(guests)
      .values({
        eventId: wedding.id,
        name,
        phone,
        guestType,
        source: "qr_signup",
        respondedAt: sql`now()`,
        ceremonyIds,
        allowedPlusOnes: plusOnes,
        companionNames,
        message,
        rsvps: guestRsvpPayload(ceremonyIds, attending ? "confirmé" : "décliné", plusOnes),
      })
      .returning({ id: guests.id });

    // Sans cérémonie publiée, la fiche invité existe et aucune réponse n'est
    // enregistrée — exactement ce que faisait la boucle de l'ancienne fonction.
    if (ceremonyIds.length) {
      await tx.insert(rsvps).values(
        ceremonyIds.map((ceremonyId) => ({
          eventId: wedding.id,
          ceremonyId,
          guestId: guest.id,
          guestName: name,
          guestPhone: phone,
          guestType,
          attending,
          companions: plusOnes,
          dietaryNotes,
          message,
        })),
      );
    }
    const mails =
      attending && ceremonyIds.length ? await notifyRsvpConfirmed(tx, wedding, name, before) : [];

    return { status: "ok" as const, mails };
  });

  if (result.status === "ok") await sendMilestoneMails(result.mails);
  return result.status;
}

export interface RsvpTokenResponse {
  slug: string;
  token: string;
  attending: boolean;
  companions?: number | null;
}

/**
 * Réponse d'un invité déjà fiché, par le token de son lien personnel —
 * l'ancien `rsvp_respond_by_token`.
 *
 * Remplace ses réponses précédentes : on efface puis on réinsère, pour qu'un
 * invité qui se ravise ne laisse pas deux réponses contradictoires. Les
 * cérémonies retenues sont celles auxquelles il est convié, ou toutes les
 * publiées si sa fiche n'en précise aucune.
 */
export async function respondRsvpByToken(input: RsvpTokenResponse): Promise<RsvpOutcome> {
  const result = await db.transaction(async (tx) => {
    const wedding = await publishedWeddingBySlug(tx, input.slug);
    if (!wedding) return { status: "not_found" as const };

    const [guest] = await tx
      .select({
        id: guests.id,
        name: guests.name,
        phone: guests.phone,
        guestType: guests.guestType,
        ceremonyIds: guests.ceremonyIds,
      })
      .from(guests)
      .where(and(eq(guests.eventId, wedding.id), eq(guests.inviteToken, input.token)))
      .limit(1);
    if (!guest) return { status: "not_found" as const };
    if (!wedding.rsvpEnabled) return { status: "closed" as const };

    const attending = input.attending;
    const plusOnes = attending ? Math.max(0, Math.trunc(input.companions ?? 0)) : 0;
    const status = attending ? "confirmé" : "décliné";

    const invited = (guest.ceremonyIds ?? []).filter((id): id is string => !!id);
    const published = await publishedCeremonyIds(tx, wedding.id);
    const target = invited.length ? invited : published;

    // Une réponse à la fois pour cet événement, à partir d'ici seulement.
    await lockEventWrites(tx, "rsvp", wedding.id);

    if (attending) {
      const quota =
        typeof wedding.rsvpQuota === "number" && wedding.rsvpQuota > 0 ? wedding.rsvpQuota : null;
      if (quota !== null) {
        // Les places que cet invité occupait déjà ne comptent pas contre lui :
        // ses anciennes réponses vont être effacées juste après.
        const taken = await seatsTaken(tx, wedding.id, guest.id);
        if (taken + 1 + plusOnes > quota) return { status: "full" as const };
      }
    }

    // Compté avant d'effacer ses réponses : un invité qui confirme à nouveau ne franchit aucun palier.
    const before = await confirmedGuests(tx, wedding.id);
    let mails: MilestoneMail[] = [];

    await tx
      .update(guests)
      .set({ rsvps: guestRsvpPayload(target, status, plusOnes), respondedAt: sql`now()` })
      .where(eq(guests.id, guest.id));

    await tx.delete(rsvps).where(eq(rsvps.guestId, guest.id));

    if (attending) {
      const retained = published.filter((id) => !invited.length || invited.includes(id));
      if (retained.length) {
        await tx.insert(rsvps).values(
          retained.map((ceremonyId) => ({
            eventId: wedding.id,
            ceremonyId,
            guestId: guest.id,
            guestName: guest.name,
            guestPhone: guest.phone,
            guestType: guest.guestType,
            attending: true,
            companions: plusOnes,
          })),
        );
      }
      if (retained.length) mails = await notifyRsvpConfirmed(tx, wedding, guest.name, before);
    }

    return { status: "ok" as const, mails };
  });

  if (result.status === "ok") await sendMilestoneMails(result.mails);
  return result.status;
}

export type GuestbookOutcome = "ok" | "invalid" | "not_found" | "closed";

/**
 * Dépose un message dans le livre d'or d'un mariage publié.
 *
 * Les deux conditions de la policy d'origine sont portées ici : le mariage doit
 * être publié **et** avoir son livre d'or activé. Le code supabase-js n'en
 * vérifiait aucune — il s'en remettait à la base, qui refusait l'insert.
 *
 * `is_approved` garde son défaut à vrai : la modération se fait après coup,
 * depuis le tableau de bord, et ce n'est pas à l'invité d'en décider.
 */
export async function addGuestbookMessage(input: {
  eventId: string;
  authorName: string;
  message: string;
  authorRelation?: string | null;
  isPrivate?: boolean;
}): Promise<GuestbookOutcome> {
  const authorName = input.authorName.trim();
  const message = input.message.trim();
  if (!authorName || !message) return "invalid";
  const authorRelation = (input.authorRelation ?? "").trim() || null;
  const isPrivate = input.isPrivate === true;

  const outcome = await db.transaction(async (tx) => {
    const [wedding] = await tx
      .select({
        id: events.id,
        ownerId: events.ownerId,
        hasGuestbook: events.hasGuestbook,
        tier: events.tier,
        moderation: events.guestbookModeration,
      })
      .from(events)
      .where(and(eq(events.id, input.eventId), eq(events.isPublished, true)))
      .limit(1);
    if (!wedding) return { status: "not_found" as const };
    // Le livre d'or fait partie de Premium.
    if (!wedding.hasGuestbook || wedding.tier !== "premium") return { status: "closed" as const };
    await lockEventWrites(tx, "guestbook", wedding.id);

    // « Valider avant publication » : le message attend l'accord des hôtes.
    // Un message privé n'est jamais public : la validation ne le concerne pas.
    const pending = wedding.moderation && !isPrivate;
    const [{ before }] = await tx
      .select({ before: sql<number>`count(*)::int` })
      .from(guestbookMessages)
      .where(eq(guestbookMessages.eventId, wedding.id));
    const [row] = await tx
      .insert(guestbookMessages)
      .values({
        eventId: wedding.id,
        authorName,
        authorRelation,
        message,
        isPrivate,
        isApproved: !pending,
      })
      .returning({ id: guestbookMessages.id });

    // Ce que faisait le déclencheur `on_guestbook_message_created`.
    await tx.insert(schema.notifications).values({
      userId: wedding.ownerId,
      eventId: wedding.id,
      type: "guestbook_message",
      title: "Nouveau message dans votre livre d'or",
      body: `${authorName} vous a laissé un message.`,
      data: { guestbook_id: row.id, author_name: authorName },
    });

    // Palier du livre d'or : notification, et e-mail envoyé après la transaction.
    const mails: MilestoneMail[] = [];
    for (const milestone of crossedMilestones(before, before + 1)) {
      const [seen] = await tx
        .select({ id: schema.notifications.id })
        .from(schema.notifications)
        .where(
          and(
            eq(schema.notifications.eventId, wedding.id),
            eq(schema.notifications.type, "guestbook_milestone"),
            sql`${schema.notifications.data}->>'milestone' = ${String(milestone)}`,
          ),
        )
        .limit(1);
      if (seen) continue;
      await tx.insert(schema.notifications).values({
        userId: wedding.ownerId,
        eventId: wedding.id,
        type: "guestbook_milestone",
        title: `Cap franchi : ${milestone} mots dans votre livre d'or`,
        body: `Vos invités vous ont laissé ${milestone} mots.`,
        data: { milestone },
      });
      mails.push({ kind: "guestbook", eventId: wedding.id, milestone });
    }

    return { status: "ok" as const, mails };
  });

  if (outcome.status === "ok") await sendMilestoneMails(outcome.mails);
  return outcome.status;
}
