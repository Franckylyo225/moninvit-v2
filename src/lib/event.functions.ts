import { eventName, pageFamily } from "@/lib/event-family";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuth } from "@/lib/auth-middleware";
import type { EventFamily, OfferTier } from "@/server/types";

/*
 * Sécurité
 *
 * Toutes les fonctions de ce fichier sont des points d'entrée HTTP publics :
 * n'importe qui peut les appeler avec n'importe quel identifiant. Celles qui
 * servent l'espace organisateur passent donc par `requireAuth` et ne touchent
 * qu'aux événements dont `context.userId` est propriétaire. Restent ouvertes
 * les seules fonctions de la page invitée (lecture d'un événement publié,
 * réponse RSVP, recherche de table), chacune bornée aux événements publiés.
 */

const NOT_FOUND = "Événement introuvable.";
/** Refus d'une fonction Premium sur un événement qui ne l'a pas. */
const PREMIUM_ONLY = "Cette fonction est incluse dans l'offre Premium.";
type Gate = { premium?: boolean };
const uuid = z.string().uuid();
const eventIdInput = z.object({ eventId: uuid });

/**
 * Condition « la colonne `eventId` désigne un événement de l'utilisateur »,
 * en sous-requête : une seule requête SQL, sans aller-retour de plus.
 * (Une requête Drizzle s'exécute dès qu'on l'attend : on renvoie donc la
 * condition construite, jamais le constructeur de requête lui-même.)
 */
async function inOwnedEvents(
  column: Parameters<typeof import("drizzle-orm").eq>[0],
  userId: string,
  gate: Gate = {},
) {
  const { db, schema } = await import("@/db/index.server");
  const { and, eq, inArray } = await import("drizzle-orm");
  return inArray(
    column,
    db
      .select({ id: schema.events.id })
      .from(schema.events)
      .where(
        and(
          eq(schema.events.ownerId, userId),
          gate.premium ? eq(schema.events.tier, "premium") : undefined,
        ),
      ),
  );
}

/** Lève une erreur si l'événement n'existe pas ou n'appartient pas à l'utilisateur. */
async function assertOwnsEvent(eventId: string, userId: string, gate: Gate = {}): Promise<void> {
  const { db, schema } = await import("@/db/index.server");
  const { and, eq } = await import("drizzle-orm");
  const [row] = await db
    .select({ id: schema.events.id, tier: schema.events.tier })
    .from(schema.events)
    .where(and(eq(schema.events.id, eventId), eq(schema.events.ownerId, userId)))
    .limit(1);
  if (!row) throw new Error(NOT_FOUND);
  if (gate.premium && row.tier !== "premium") throw new Error(PREMIUM_ONLY);
}

/** Invité de l'utilisateur, avec son événement ; erreur sinon. */
async function ownedGuest(
  guestId: string,
  userId: string,
  gate: Gate = {},
): Promise<{ id: string; eventId: string }> {
  const { db, schema } = await import("@/db/index.server");
  const { and, eq } = await import("drizzle-orm");
  const [row] = await db
    .select({ id: schema.guests.id, eventId: schema.guests.eventId, tier: schema.events.tier })
    .from(schema.guests)
    .innerJoin(schema.events, eq(schema.events.id, schema.guests.eventId))
    .where(and(eq(schema.guests.id, guestId), eq(schema.events.ownerId, userId)))
    .limit(1);
  if (!row) throw new Error("Invité introuvable.");
  if (gate.premium && row.tier !== "premium") throw new Error(PREMIUM_ONLY);
  return { id: row.id, eventId: row.eventId };
}

/** Table de l'utilisateur, avec son événement ; erreur sinon. */
async function ownedTable(
  tableId: string,
  userId: string,
  gate: Gate = {},
): Promise<{ id: string; eventId: string }> {
  const { db, schema } = await import("@/db/index.server");
  const { and, eq } = await import("drizzle-orm");
  const [row] = await db
    .select({
      id: schema.seatingTables.id,
      eventId: schema.seatingTables.eventId,
      tier: schema.events.tier,
    })
    .from(schema.seatingTables)
    .innerJoin(schema.events, eq(schema.events.id, schema.seatingTables.eventId))
    .where(and(eq(schema.seatingTables.id, tableId), eq(schema.events.ownerId, userId)))
    .limit(1);
  if (!row) throw new Error("Table introuvable.");
  if (gate.premium && row.tier !== "premium") throw new Error(PREMIUM_ONLY);
  return { id: row.id, eventId: row.eventId };
}

/**
 * Colonnes de `events` que l'éditeur peut modifier. Tout le reste (propriétaire,
 * offre, prix payé, publication, adresse, réglages internes) suit son propre
 * circuit : paiement, publication, plan de table, organisation.
 */
const EDITABLE_EVENT_FIELD_LIST = [
  "partner1Name",
  "partner2Name",
  // Pas `eventDate` : la date passe par `saveOwnWedding`, qui déplace aussi les étapes.
  "city",
  "theme",
  "accent",
  "accentColor",
  "secondaryColor",
  "ornamentColor",
  "textColor",
  "palette",
  "backgroundBase",
  "customFontTitle",
  "customFontBody",
  "heroImageUrl",
  "introMessage",
  "coupleStory",
  "storyEnabled",
  "storyTitle",
  "galleryEnabled",
  "galleryImages",
  "dressCodeEnabled",
  "dressCodeNote",
  "dressCodeColors",
  "hasGuestbook",
  "hasEnvelopeAnimation",
  "hasOpeningEffect",
  "musicEnabled",
  "musicSlug",
  "countdownEnabled",
  "practicalInfoEnabled",
  "practicalParking",
  "practicalAccommodation",
  "rsvpEnabled",
  "registryEnabled",
  "splashEnabled",
] as const satisfies ReadonlyArray<keyof EditorEvent>;
const EDITABLE_EVENT_FIELDS: ReadonlySet<string> = new Set(EDITABLE_EVENT_FIELD_LIST);

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export interface EditorEvent {
  id: string;
  ownerId: string;
  family: EventFamily;
  tier: OfferTier | null;
  slug: string | null;
  isPublished: boolean;
  partner1Name: string;
  partner2Name: string;
  eventDate: string | null;
  city: string | null;
  theme: string;
  accent: string | null;
  accentColor: string | null;
  secondaryColor: string | null;
  ornamentColor: string | null;
  textColor: string | null;
  palette: string | null;
  backgroundBase: string | null;
  customFontTitle: string | null;
  customFontBody: string | null;
  heroImageUrl: string | null;
  introMessage: string | null;
  coupleStory: string | null;
  storyEnabled: boolean | null;
  storyTitle: string | null;
  galleryEnabled: boolean | null;
  galleryImages: string[];
  dressCodeEnabled: boolean | null;
  dressCodeNote: string | null;
  dressCodeColors: string[];
  hasGuestbook: boolean;
  hasEnvelopeAnimation: boolean;
  hasOpeningEffect: boolean;
  musicEnabled: boolean;
  musicSlug: string | null;
  countdownEnabled: boolean;
  practicalInfoEnabled: boolean;
  practicalParking: string | null;
  practicalAccommodation: string | null;
  rsvpEnabled: boolean;
  rsvpEverEnabled: boolean;
  rsvpQuota: number | null;
  rsvpQuotaBehavior: "message" | "hide";
  rsvpDeadline: string | null;
  whatsappInviteTemplate: string;
  registryEnabled: boolean;
  splashEnabled: boolean;
  pricePaid: number | null;
  settings: JsonValue;
  createdAt: string;
  updatedAt: string;
}

export interface EditorCeremony {
  id: string;
  eventId: string;
  type: string;
  label: string;
  name: string;
  date: string | null;
  timeStart: string | null;
  timeEnd: string | null;
  venue: string | null;
  mapsUrl: string | null;
  dressCode: string | null;
  sortOrder: number;
}

export interface EditorTheme {
  id: string;
  name: string;
  families: string[];
  tier: string;
  moods: string[] | null;
  tokens: JsonValue;
}

/**
 * Catalogue des thèmes (publiés ou non), gardé 5 minutes en mémoire de l'instance : il
 * change rarement et chaque ouverture d'événement le relisait en entier.
 */
type ThemeRow = typeof import("@/db/index.server").schema.themes.$inferSelect;
let themesCache: { at: number; rows: Promise<ThemeRow[]> } | null = null;
async function allThemes(): Promise<ThemeRow[]> {
  if (themesCache && Date.now() - themesCache.at < 5 * 60_000) return themesCache.rows;
  const { db, schema } = await import("@/db/index.server");
  const rows = db.select().from(schema.themes);
  const entry = { at: Date.now(), rows: rows.then((r) => r) };
  themesCache = entry;
  // Une erreur ne doit pas rester en cache.
  entry.rows.catch(() => {
    if (themesCache === entry) themesCache = null;
  });
  return entry.rows;
}

export const getEditorEvent = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");

    // Les trois lectures sont indépendantes : en parallèle, un seul aller-retour.
    // Les cérémonies lues pour un événement d'autrui sont jetées plus bas.
    const [[event], ceremonies, themes] = await Promise.all([
      db
        .select()
        .from(schema.events)
        .where(and(eq(schema.events.id, data.eventId), eq(schema.events.ownerId, context.userId)))
        .limit(1),
      db
        .select()
        .from(schema.ceremonies)
        .where(eq(schema.ceremonies.eventId, data.eventId))
        .orderBy(schema.ceremonies.sortOrder),
      allThemes(),
    ]);

    if (!event) return null;

    const { pickStandardFallback } = await import("@/lib/offers");
    return {
      // De quoi montrer la page comme le serveur la publiera en Standard.
      standardView: {
        premiumThemes: themes.filter((t) => t.tier === "premium").map((t) => t.id),
        fallbackTheme: pickStandardFallback(themes, event.family),
      },
      event: event as unknown as EditorEvent,
      ceremonies: ceremonies as unknown as EditorCeremony[],
      themes: themes.filter((t) => t.status === "published") as unknown as EditorTheme[],
    };
  });

export interface PublicEvent {
  id: string;
  family: EventFamily;
  tier: OfferTier | null;
  slug: string | null;
  isPublished: boolean;
  partner1Name: string;
  partner2Name: string;
  eventDate: string | null;
  city: string | null;
  theme: string;
  accent: string | null;
  accentColor: string | null;
  secondaryColor: string | null;
  ornamentColor: string | null;
  textColor: string | null;
  palette: string | null;
  backgroundBase: string | null;
  customFontTitle: string | null;
  customFontBody: string | null;
  heroImageUrl: string | null;
  introMessage: string | null;
  coupleStory: string | null;
  storyEnabled: boolean | null;
  storyTitle: string | null;
  galleryEnabled: boolean | null;
  galleryImages: string[];
  dressCodeEnabled: boolean | null;
  dressCodeNote: string | null;
  dressCodeColors: string[];
  hasGuestbook: boolean;
  /** Faux : l'organisateur garde les messages du livre d'or pour lui. */
  guestbookPublic: boolean;
  hasEnvelopeAnimation: boolean;
  hasOpeningEffect: boolean;
  musicEnabled: boolean;
  musicSlug: string | null;
  countdownEnabled: boolean;
  practicalInfoEnabled: boolean;
  practicalParking: string | null;
  practicalAccommodation: string | null;
  rsvpEnabled: boolean;
  registryEnabled: boolean;
  splashEnabled: boolean;
}

export interface PublicCeremony {
  id: string;
  type: string;
  label: string;
  name: string;
  date: string | null;
  timeStart: string | null;
  timeEnd: string | null;
  venue: string | null;
  mapsUrl: string | null;
  sortOrder: number;
}

export const getPublicEvent = createServerFn({ method: "GET" })
  .validator((data: { slug: string }) => z.object({ slug: z.string().min(1).max(120) }).parse(data))
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");

    const [event] = await db
      .select({
        id: schema.events.id,
        family: schema.events.family,
        tier: schema.events.tier,
        slug: schema.events.slug,
        isPublished: schema.events.isPublished,
        partner1Name: schema.events.partner1Name,
        partner2Name: schema.events.partner2Name,
        eventDate: schema.events.eventDate,
        city: schema.events.city,
        theme: schema.events.theme,
        accent: schema.events.accent,
        accentColor: schema.events.accentColor,
        secondaryColor: schema.events.secondaryColor,
        ornamentColor: schema.events.ornamentColor,
        textColor: schema.events.textColor,
        palette: schema.events.palette,
        backgroundBase: schema.events.backgroundBase,
        customFontTitle: schema.events.customFontTitle,
        customFontBody: schema.events.customFontBody,
        heroImageUrl: schema.events.heroImageUrl,
        introMessage: schema.events.introMessage,
        coupleStory: schema.events.coupleStory,
        storyEnabled: schema.events.storyEnabled,
        storyTitle: schema.events.storyTitle,
        galleryEnabled: schema.events.galleryEnabled,
        galleryImages: schema.events.galleryImages,
        dressCodeEnabled: schema.events.dressCodeEnabled,
        dressCodeNote: schema.events.dressCodeNote,
        dressCodeColors: schema.events.dressCodeColors,
        hasGuestbook: schema.events.hasGuestbook,
        guestbookPublic: schema.events.guestbookPublic,
        hasEnvelopeAnimation: schema.events.hasEnvelopeAnimation,
        hasOpeningEffect: schema.events.hasOpeningEffect,
        musicEnabled: schema.events.musicEnabled,
        musicSlug: schema.events.musicSlug,
        countdownEnabled: schema.events.countdownEnabled,
        practicalInfoEnabled: schema.events.practicalInfoEnabled,
        practicalParking: schema.events.practicalParking,
        practicalAccommodation: schema.events.practicalAccommodation,
        rsvpEnabled: schema.events.rsvpEnabled,
        registryEnabled: schema.events.registryEnabled,
        splashEnabled: schema.events.splashEnabled,
        // Jamais `settings` : l'organisateur y range son budget et son planning.
      })
      .from(schema.events)
      // Un brouillon (non publié, donc non payé) ne doit pas être visible.
      .where(and(eq(schema.events.slug, data.slug), eq(schema.events.isPublished, true)))
      .limit(1);

    if (!event) return null;

    // Sans Premium, la page en ligne ne montre pas ce que Premium ajoute,
    // même si l'organisateur l'a essayé dans l'aperçu.
    const { stripPremium } = await import("@/lib/offers");
    const srv = event.tier === "premium" ? null : await import("@/lib/offers.server");
    const [premiumThemes, fallback] = srv
      ? await Promise.all([srv.readPremiumThemeIds(), srv.readStandardFallback(event.family)])
      : [null, null];
    const visible = premiumThemes
      ? stripPremium(event, event.tier, (t) => premiumThemes.has(t), fallback)
      : event;

    const { hideDisabledContent } = await import("@/lib/page-visibility");
    const ceremonies = await db
      .select({
        id: schema.ceremonies.id,
        type: schema.ceremonies.type,
        label: schema.ceremonies.label,
        name: schema.ceremonies.name,
        date: schema.ceremonies.date,
        timeStart: schema.ceremonies.timeStart,
        timeEnd: schema.ceremonies.timeEnd,
        venue: schema.ceremonies.venue,
        mapsUrl: schema.ceremonies.mapsUrl,
        sortOrder: schema.ceremonies.sortOrder,
      })
      .from(schema.ceremonies)
      // Une étape en brouillon n'est pas encore annoncée aux invités.
      .where(and(eq(schema.ceremonies.eventId, event.id), eq(schema.ceremonies.status, "publiée")))
      .orderBy(schema.ceremonies.sortOrder);

    return {
      event: hideDisabledContent(visible) as unknown as PublicEvent,
      ceremonies: ceremonies as unknown as PublicCeremony[],
    };
  });

export const updateEvent = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((data: { eventId: string; updates: Record<string, unknown> }) =>
    z.object({ eventId: uuid, updates: z.record(z.string(), z.unknown()) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");

    const refused = Object.keys(data.updates).filter((k) => !EDITABLE_EVENT_FIELDS.has(k));
    if (refused.length > 0) throw new Error("Ce champ ne peut pas être modifié ici.");

    const updated = await db
      .update(schema.events)
      .set({ ...data.updates, updatedAt: new Date().toISOString() })
      .where(and(eq(schema.events.id, data.eventId), eq(schema.events.ownerId, context.userId)))
      .returning({ id: schema.events.id });
    if (updated.length === 0) throw new Error(NOT_FOUND);

    return { ok: true };
  });

/**
 * Réglages de l'invitation (page Invités) : réponses en ligne, limite de places,
 * date limite et message WhatsApp. Valeurs typées et bornées ici, en plus des
 * contraintes de la base.
 */
export const updateInvitationSettings = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator(
    (data: {
      eventId: string;
      rsvpEnabled: boolean;
      rsvpQuota: number | null;
      rsvpQuotaBehavior: "message" | "hide";
      rsvpDeadline: string | null;
      whatsappInviteTemplate: string;
    }) =>
      z
        .object({
          eventId: uuid,
          rsvpEnabled: z.boolean(),
          rsvpQuota: z.number().int().min(1).max(100_000).nullable(),
          rsvpQuotaBehavior: z.enum(["message", "hide"]),
          rsvpDeadline: z
            .string()
            .regex(/^\d{4}-\d{2}-\d{2}$/)
            .nullable(),
          whatsappInviteTemplate: z.string().trim().min(1).max(1000),
        })
        .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");

    const updated = await db
      .update(schema.events)
      .set({
        rsvpEnabled: data.rsvpEnabled,
        ...(data.rsvpEnabled ? { rsvpEverEnabled: true } : {}),
        rsvpQuota: data.rsvpQuota,
        rsvpQuotaBehavior: data.rsvpQuotaBehavior,
        rsvpDeadline: data.rsvpDeadline,
        whatsappInviteTemplate: data.whatsappInviteTemplate,
        updatedAt: new Date().toISOString(),
      })
      .where(and(eq(schema.events.id, data.eventId), eq(schema.events.ownerId, context.userId)))
      .returning({ id: schema.events.id });
    if (updated.length === 0) throw new Error(NOT_FOUND);

    return { ok: true };
  });

// ---------------------------------------------------------------------------
// Guests
// ---------------------------------------------------------------------------

export interface Guest {
  id: string;
  eventId: string;
  name: string;
  phone: string | null;
  email: string | null;
  groupName: string | null;
  guestType: string;
  allowedPlusOnes: number;
  source: string;
  ceremonyIds: string[];
  rsvps: JsonValue;
  message: string | null;
  inviteToken: string;
  createdAt: string;
  tableId: string | null;
  arrivedAt: string | null;
}

export interface SeatingTable {
  id: string;
  eventId: string;
  name: string;
  number: number;
  capacity: number;
  shape: string;
  isLocked: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface SeatingTableWithGuests extends SeatingTable {
  guests: Guest[];
}

export interface RsvpRow {
  id: string;
  eventId: string;
  ceremonyId: string | null;
  guestName: string;
  guestPhone: string | null;
  guestEmail: string | null;
  attending: boolean;
  companions: number;
  message: string | null;
  guestType: string | null;
  dietaryNotes: string | null;
  guestId: string | null;
  createdAt: string;
}

export const getEventGuests = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    // Le contrôle du propriétaire part en même temps que les lectures : s'il
    // échoue, Promise.all rejette et rien n'est renvoyé.
    const [, guests, rsvps] = await Promise.all([
      assertOwnsEvent(data.eventId, context.userId),
      db
        .select()
        .from(schema.guests)
        .where(eq(schema.guests.eventId, data.eventId))
        .orderBy(schema.guests.createdAt),
      db
        .select()
        .from(schema.rsvps)
        .where(eq(schema.rsvps.eventId, data.eventId))
        .orderBy(schema.rsvps.createdAt),
    ]);

    return {
      guests: guests as unknown as Guest[],
      rsvps: rsvps as unknown as RsvpRow[],
    };
  });

const guestFields = {
  name: z.string().trim().min(1).max(160),
  phone: z.string().max(40),
  email: z.string().max(200),
  groupName: z.string().max(80),
  guestType: z.string().max(40),
  allowedPlusOnes: z.number().int().min(0).max(20),
  ceremonyIds: z.array(uuid).max(20),
};

export const createGuest = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator(
    (data: {
      eventId: string;
      name: string;
      phone?: string;
      email?: string;
      groupName?: string;
      guestType?: string;
      allowedPlusOnes?: number;
      ceremonyIds?: string[];
    }) =>
      z
        .object({
          eventId: uuid,
          name: guestFields.name,
          phone: guestFields.phone.optional(),
          email: guestFields.email.optional(),
          groupName: guestFields.groupName.optional(),
          guestType: guestFields.guestType.optional(),
          allowedPlusOnes: guestFields.allowedPlusOnes.optional(),
          ceremonyIds: guestFields.ceremonyIds.optional(),
        })
        .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    await assertOwnsEvent(data.eventId, context.userId);

    const [guest] = await db
      .insert(schema.guests)
      .values({
        eventId: data.eventId,
        name: data.name,
        phone: data.phone || null,
        email: data.email || null,
        groupName: data.groupName || "",
        guestType: data.guestType || "autre",
        allowedPlusOnes: data.allowedPlusOnes ?? 0,
        ceremonyIds: data.ceremonyIds || [],
        source: "manuel",
      })
      .returning();

    return { guest: guest as unknown as Guest };
  });

export const createGuestsBatch = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator(
    (data: {
      eventId: string;
      rows: Array<{
        name: string;
        phone?: string;
        email?: string;
        groupName?: string;
        guestType?: string;
        ceremonyIds?: string[];
      }>;
    }) =>
      z
        .object({
          eventId: uuid,
          rows: z
            .array(
              z.object({
                name: guestFields.name,
                phone: guestFields.phone.optional(),
                email: guestFields.email.optional(),
                groupName: guestFields.groupName.optional(),
                guestType: guestFields.guestType.optional(),
                ceremonyIds: guestFields.ceremonyIds.optional(),
              }),
            )
            .max(2000),
        })
        .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");

    if (data.rows.length === 0) return { count: 0 };
    await assertOwnsEvent(data.eventId, context.userId);

    const values = data.rows.map((r) => ({
      eventId: data.eventId,
      name: r.name,
      phone: r.phone || null,
      email: r.email || null,
      groupName: r.groupName || "",
      guestType: r.guestType || "autre",
      allowedPlusOnes: 0,
      ceremonyIds: r.ceremonyIds || [],
      source: "import" as const,
    }));

    const inserted = await db.insert(schema.guests).values(values).returning();
    return { count: inserted.length };
  });

export const updateGuest = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator(
    (data: {
      guestId: string;
      updates: {
        name?: string;
        phone?: string | null;
        email?: string | null;
        groupName?: string;
        guestType?: string;
        allowedPlusOnes?: number;
        ceremonyIds?: string[];
      };
    }) =>
      // Seuls ces champs passent : ni `eventId`, ni `tableId`, ni `inviteToken`.
      z
        .object({
          guestId: uuid,
          updates: z.object({
            name: guestFields.name.optional(),
            phone: guestFields.phone.nullable().optional(),
            email: guestFields.email.nullable().optional(),
            groupName: guestFields.groupName.optional(),
            guestType: guestFields.guestType.optional(),
            allowedPlusOnes: guestFields.allowedPlusOnes.optional(),
            ceremonyIds: guestFields.ceremonyIds.optional(),
          }),
        })
        .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");
    if (Object.keys(data.updates).length === 0) return { ok: true };

    const updated = await db
      .update(schema.guests)
      .set(data.updates)
      .where(
        and(
          eq(schema.guests.id, data.guestId),
          await inOwnedEvents(schema.guests.eventId, context.userId),
        ),
      )
      .returning({ id: schema.guests.id });
    if (updated.length === 0) throw new Error("Invité introuvable.");

    return { ok: true };
  });

export const deleteGuest = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((data: { guestId: string }) => z.object({ guestId: uuid }).parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");

    const deleted = await db
      .delete(schema.guests)
      .where(
        and(
          eq(schema.guests.id, data.guestId),
          await inOwnedEvents(schema.guests.eventId, context.userId),
        ),
      )
      .returning({ id: schema.guests.id });
    if (deleted.length === 0) throw new Error("Invité introuvable.");
    return { ok: true };
  });

// ---------------------------------------------------------------------------
// Public RSVP
// ---------------------------------------------------------------------------

export const submitRsvp = createServerFn({ method: "POST" })
  .validator(
    (data: {
      eventId: string;
      guestName: string;
      guestPhone?: string;
      guestEmail?: string;
      attending: boolean;
      companions?: number;
      message?: string;
      dietaryNotes?: string;
      ceremonyId?: string;
      guestId?: string;
    }) =>
      z
        .object({
          eventId: uuid,
          guestName: z.string().trim().min(1).max(160),
          guestPhone: z.string().max(40).optional(),
          guestEmail: z.string().max(200).optional(),
          attending: z.boolean(),
          companions: z.number().int().min(0).max(20).optional(),
          message: z.string().max(1000).optional(),
          dietaryNotes: z.string().max(500).optional(),
          ceremonyId: uuid.optional(),
          guestId: uuid.optional(),
        })
        .parse(data),
  )
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.rsvp, data.eventId);
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");

    // Fonction publique : on n'accepte une réponse que pour un événement
    // publié dont le RSVP est ouvert, et on ne rattache invité et cérémonie
    // que s'ils appartiennent bien à cet événement.
    const [[event], guestRows, ceremonyRows] = await Promise.all([
      db
        .select({
          id: schema.events.id,
          rsvpEnabled: schema.events.rsvpEnabled,
          rsvpQuota: schema.events.rsvpQuota,
        })
        .from(schema.events)
        .where(and(eq(schema.events.id, data.eventId), eq(schema.events.isPublished, true)))
        .limit(1),
      data.guestId
        ? db
            .select({ id: schema.guests.id })
            .from(schema.guests)
            .where(and(eq(schema.guests.id, data.guestId), eq(schema.guests.eventId, data.eventId)))
            .limit(1)
        : Promise.resolve([]),
      data.ceremonyId
        ? db
            .select({ id: schema.ceremonies.id })
            .from(schema.ceremonies)
            .where(
              and(
                eq(schema.ceremonies.id, data.ceremonyId),
                eq(schema.ceremonies.eventId, data.eventId),
              ),
            )
            .limit(1)
        : Promise.resolve([]),
    ]);
    if (!event) throw new Error("Cette invitation n'est plus disponible.");
    if (event.rsvpEnabled === false)
      throw new Error("Les réponses sont fermées pour cet événement.");

    // Même règle que les autres réponses publiques : un envoi à la fois par
    // événement, et le quota vérifié ici, pas seulement par l'interface.
    const { lockEventWrites, seatsTaken } = await import("@/lib/public-wedding.server");
    const guestId = guestRows.length > 0 ? data.guestId! : null;
    const companions = data.attending ? (data.companions ?? 0) : 0;
    const rsvp = await db.transaction(async (tx) => {
      await lockEventWrites(tx, "rsvp", data.eventId);
      const quota =
        typeof event.rsvpQuota === "number" && event.rsvpQuota > 0 ? event.rsvpQuota : null;
      if (data.attending && quota !== null) {
        const taken = await seatsTaken(tx, data.eventId, guestId ?? undefined);
        if (taken + 1 + companions > quota) return null;
      }
      const [row] = await tx
        .insert(schema.rsvps)
        .values({
          eventId: data.eventId,
          guestName: data.guestName,
          guestPhone: data.guestPhone || null,
          guestEmail: data.guestEmail || null,
          attending: data.attending,
          companions,
          message: data.message || null,
          dietaryNotes: data.dietaryNotes || null,
          ceremonyId: ceremonyRows.length > 0 ? data.ceremonyId! : null,
          guestId,
        })
        .returning({ id: schema.rsvps.id, attending: schema.rsvps.attending });
      return row;
    });
    if (!rsvp) throw new Error("Désolé, il n'y a plus de place pour cet événement.");

    // Seul l'accusé de réception repart vers la page invitée.
    return { rsvp: rsvp as { id: string; attending: boolean } };
  });

// ---------------------------------------------------------------------------
// Seating Tables
// ---------------------------------------------------------------------------

export const getSeatingTables = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, asc } = await import("drizzle-orm");

    const [, tables, guests] = await Promise.all([
      assertOwnsEvent(data.eventId, context.userId, { premium: true }),
      db
        .select()
        .from(schema.seatingTables)
        .where(eq(schema.seatingTables.eventId, data.eventId))
        .orderBy(asc(schema.seatingTables.sortOrder), asc(schema.seatingTables.number)),
      db
        .select()
        .from(schema.guests)
        .where(eq(schema.guests.eventId, data.eventId))
        .orderBy(schema.guests.name),
    ]);

    const tablesWithGuests: SeatingTableWithGuests[] = tables.map((t) => ({
      ...(t as unknown as SeatingTable),
      guests: guests.filter((g) => g.tableId === t.id) as unknown as Guest[],
    }));

    const unplacedGuests = guests.filter((g) => !g.tableId) as unknown as Guest[];

    return { tables: tablesWithGuests, unplacedGuests };
  });

const tableFields = {
  name: z.string().trim().max(60),
  capacity: z.number().int().min(1).max(500),
  shape: z.string().max(20),
};

export const createSeatingTable = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((data: { eventId: string; name: string; capacity?: number; shape?: string }) =>
    z
      .object({
        eventId: uuid,
        name: tableFields.name,
        capacity: tableFields.capacity.optional(),
        shape: tableFields.shape.optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, sql } = await import("drizzle-orm");
    await assertOwnsEvent(data.eventId, context.userId, { premium: true });

    const [maxRow] = await db
      .select({ maxNum: sql<number>`coalesce(max(${schema.seatingTables.number}), 0)` })
      .from(schema.seatingTables)
      .where(eq(schema.seatingTables.eventId, data.eventId));

    const nextNumber = (maxRow?.maxNum ?? 0) + 1;

    const [table] = await db
      .insert(schema.seatingTables)
      .values({
        eventId: data.eventId,
        name: data.name || `Table ${nextNumber}`,
        number: nextNumber,
        capacity: data.capacity ?? 10,
        shape: data.shape || "ronde",
        sortOrder: nextNumber,
      })
      .returning();

    return { table: table as unknown as SeatingTable };
  });

export const updateSeatingTable = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator(
    (data: {
      tableId: string;
      updates: {
        name?: string;
        capacity?: number;
        shape?: string;
        isLocked?: boolean;
        sortOrder?: number;
      };
    }) =>
      z
        .object({
          tableId: uuid,
          updates: z.object({
            name: tableFields.name.optional(),
            capacity: tableFields.capacity.optional(),
            shape: tableFields.shape.optional(),
            isLocked: z.boolean().optional(),
            sortOrder: z.number().int().min(0).max(10_000).optional(),
          }),
        })
        .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");
    if (Object.keys(data.updates).length === 0) return { ok: true };

    const updated = await db
      .update(schema.seatingTables)
      .set(data.updates)
      .where(
        and(
          eq(schema.seatingTables.id, data.tableId),
          await inOwnedEvents(schema.seatingTables.eventId, context.userId, { premium: true }),
        ),
      )
      .returning({ id: schema.seatingTables.id });
    if (updated.length === 0) throw new Error("Table introuvable.");

    return { ok: true };
  });

export const deleteSeatingTable = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((data: { tableId: string }) => z.object({ tableId: uuid }).parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");
    const table = await ownedTable(data.tableId, context.userId, { premium: true });

    await db
      .update(schema.guests)
      .set({ tableId: null })
      .where(eq(schema.guests.tableId, table.id));

    await db.delete(schema.seatingTables).where(eq(schema.seatingTables.id, table.id));
    return { ok: true };
  });

export const assignGuestToTable = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((data: { guestId: string; tableId: string | null }) =>
    z.object({ guestId: uuid, tableId: uuid.nullable() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    // L'invité et la table doivent appartenir au même événement de l'utilisateur.
    const [guest, table] = await Promise.all([
      ownedGuest(data.guestId, context.userId, { premium: true }),
      data.tableId
        ? ownedTable(data.tableId, context.userId, { premium: true })
        : Promise.resolve(null),
    ]);
    if (table && table.eventId !== guest.eventId) throw new Error("Table introuvable.");

    await db
      .update(schema.guests)
      .set({ tableId: table?.id ?? null })
      .where(eq(schema.guests.id, guest.id));

    return { ok: true };
  });

export const autoDistributeGuests = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator(
    (data: {
      eventId: string;
      keepResponsesTogether: boolean;
      groupByGuestGroup: boolean;
      respectLocked: boolean;
      createIfNeeded: boolean;
      groupPriority: string[];
    }) =>
      z
        .object({
          eventId: uuid,
          keepResponsesTogether: z.boolean(),
          groupByGuestGroup: z.boolean(),
          respectLocked: z.boolean(),
          createIfNeeded: z.boolean(),
          groupPriority: z.array(z.string().max(80)).max(100),
        })
        .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");
    await assertOwnsEvent(data.eventId, context.userId, { premium: true });

    const tables = await db
      .select()
      .from(schema.seatingTables)
      .where(eq(schema.seatingTables.eventId, data.eventId))
      .orderBy(schema.seatingTables.sortOrder);

    const allGuests = await db
      .select()
      .from(schema.guests)
      .where(eq(schema.guests.eventId, data.eventId));

    const unplaced = allGuests.filter((g) => !g.tableId);
    if (unplaced.length === 0) return { placed: 0 };

    const rsvps = await db
      .select()
      .from(schema.rsvps)
      .where(eq(schema.rsvps.eventId, data.eventId));

    const rsvpByName = new Map<string, (typeof rsvps)[0]>();
    for (const r of rsvps) {
      rsvpByName.set(r.guestName.toLowerCase(), r);
    }

    // Sort unplaced by group priority
    const priorityMap = new Map(data.groupPriority.map((g, i) => [g.toLowerCase(), i]));
    const sorted = [...unplaced].sort((a, b) => {
      const pa = priorityMap.get((a.groupName || "").toLowerCase()) ?? 999;
      const pb = priorityMap.get((b.groupName || "").toLowerCase()) ?? 999;
      if (pa !== pb) return pa - pb;
      return (a.name || "").localeCompare(b.name || "");
    });

    // Build table occupancy
    const occupancy = new Map<string, number>();
    for (const t of tables) {
      const seated = allGuests.filter((g) => g.tableId === t.id);
      let count = 0;
      for (const g of seated) {
        const r = rsvpByName.get(g.name.toLowerCase());
        count += 1 + (r?.companions ?? 0);
      }
      occupancy.set(t.id, count);
    }

    const assignments: { guestId: string; tableId: string }[] = [];

    for (const guest of sorted) {
      const r = rsvpByName.get(guest.name.toLowerCase());
      const personCount = 1 + (r?.companions ?? 0);

      let bestTable: (typeof tables)[0] | null = null;
      let bestSpace = Infinity;

      for (const t of tables) {
        if (data.respectLocked && t.isLocked) continue;
        const occ = occupancy.get(t.id) ?? 0;
        const remaining = t.capacity - occ;
        if (remaining >= personCount && remaining < bestSpace) {
          // If grouping, prefer tables that already have same group
          if (data.groupByGuestGroup && guest.groupName) {
            const tableGuests = allGuests.filter((g) => g.tableId === t.id);
            const sameGroup = tableGuests.some(
              (g) => (g.groupName || "").toLowerCase() === (guest.groupName || "").toLowerCase(),
            );
            if (sameGroup) {
              bestTable = t;
              bestSpace = remaining;
              break;
            }
          }
          if (!bestTable || remaining < bestSpace) {
            bestTable = t;
            bestSpace = remaining;
          }
        }
      }

      if (bestTable) {
        assignments.push({ guestId: guest.id, tableId: bestTable.id });
        occupancy.set(bestTable.id, (occupancy.get(bestTable.id) ?? 0) + personCount);
      }
    }

    // Batch update
    for (const a of assignments) {
      await db
        .update(schema.guests)
        .set({ tableId: a.tableId })
        .where(eq(schema.guests.id, a.guestId));
    }

    return { placed: assignments.length };
  });

export const findGuestTable = createServerFn({ method: "GET" })
  .validator((data: { slug: string; query: string }) =>
    z.object({ slug: z.string().min(1).max(120), query: z.string().max(80) }).parse(data),
  )
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.tableSearch, data.slug);
    const { db, schema } = await import("@/db/index.server");
    const { eq, and, ilike, isNotNull } = await import("drizzle-orm");

    const [event] = await db
      .select({
        id: schema.events.id,
        partner1Name: schema.events.partner1Name,
        partner2Name: schema.events.partner2Name,
        eventDate: schema.events.eventDate,
        city: schema.events.city,
        family: schema.events.family,
        theme: schema.events.theme,
        isPublished: schema.events.isPublished,
        tier: schema.events.tier,
        settings: schema.events.settings,
      })
      .from(schema.events)
      .where(eq(schema.events.slug, data.slug))
      .limit(1);

    // Le plan de table public fait partie de Premium.
    if (!event || !event.isPublished || event.tier !== "premium") return null;

    // Ce que la page affiche, et rien d'autre : la ligne lue porte aussi
    // `settings`, où l'organisateur range son budget et son planning.
    const publicEvent = {
      id: event.id,
      partner1Name: event.partner1Name,
      partner2Name: event.partner2Name,
      eventDate: event.eventDate,
      city: event.city,
      family: pageFamily(event),
    };

    const settings = (event.settings ?? {}) as Record<string, unknown>;
    const openAt = settings.seatingOpenAt as string | undefined;
    if (openAt) {
      const openDate = new Date(openAt);
      if (Date.now() < openDate.getTime()) {
        return {
          event: publicEvent,
          notOpenYet: true as const,
          opensAt: openAt,
          results: [] as Array<{
            guestId: string;
            guestName: string;
            personCount: number;
            tableName: string;
            tableNumber: number;
            arrived: boolean;
          }>,
        };
      }
    }

    // Deux lettres au moins : une seule lettre listerait presque toute la liste.
    if (data.query.trim().length < 2) {
      return {
        event: publicEvent,
        results: [] as Array<{
          guestId: string;
          guestName: string;
          personCount: number;
          tableName: string;
          tableNumber: number;
          arrived: boolean;
        }>,
      };
    }

    // `%` et `_` sont des jokers pour ILIKE : échappés, ils sont cherchés tels quels.
    const searchTerm = `%${data.query.trim().replace(/[\\%_]/g, "\\$&")}%`;

    const guests = await db
      .select({
        id: schema.guests.id,
        name: schema.guests.name,
        tableId: schema.guests.tableId,
        arrivedAt: schema.guests.arrivedAt,
      })
      .from(schema.guests)
      .where(
        and(
          eq(schema.guests.eventId, event.id),
          ilike(schema.guests.name, searchTerm),
          isNotNull(schema.guests.tableId),
        ),
      )
      .limit(10);

    const rsvps = await db.select().from(schema.rsvps).where(eq(schema.rsvps.eventId, event.id));

    const rsvpByName = new Map<string, number>();
    for (const r of rsvps) {
      if (r.attending) {
        rsvpByName.set(r.guestName.toLowerCase(), 1 + (r.companions ?? 0));
      }
    }

    const tables = await db
      .select()
      .from(schema.seatingTables)
      .where(eq(schema.seatingTables.eventId, event.id));

    const tableMap = new Map(tables.map((t) => [t.id, t]));

    const allTables = tables
      .sort((a, b) => a.number - b.number)
      .map((t) => ({ number: t.number, name: t.name }));

    const results = guests
      .map((g) => {
        const t = tableMap.get(g.tableId!);
        if (!t) return null;
        return {
          guestId: g.id,
          arrived: !!g.arrivedAt,
          guestName: g.name,
          personCount: rsvpByName.get(g.name.toLowerCase()) ?? 1,
          tableName: t.name,
          tableNumber: t.number,
        };
      })
      .filter(Boolean) as Array<{
      guestId: string;
      guestName: string;
      personCount: number;
      tableName: string;
      tableNumber: number;
      arrived: boolean;
    }>;

    return {
      event: publicEvent,
      results,
      allTables,
    };
  });

// ---------------------------------------------------------------------------
// Seating open time (L9 time guard)
// ---------------------------------------------------------------------------

export const getSeatingOpenAt = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");
    const [event] = await db
      .select({ settings: schema.events.settings, tier: schema.events.tier })
      .from(schema.events)
      .where(and(eq(schema.events.id, data.eventId), eq(schema.events.ownerId, context.userId)))
      .limit(1);
    if (!event) throw new Error(NOT_FOUND);
    if (event.tier !== "premium") throw new Error(PREMIUM_ONLY);
    const settings = (event.settings ?? {}) as Record<string, unknown>;
    return { seatingOpenAt: (settings.seatingOpenAt as string) ?? null };
  });

export const updateSeatingOpenAt = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((data: { eventId: string; seatingOpenAt: string | null }) =>
    z
      .object({
        eventId: uuid,
        seatingOpenAt: z
          .string()
          .max(40)
          .refine((v) => !Number.isNaN(Date.parse(v)), "Date invalide.")
          .nullable(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq, sql } = await import("drizzle-orm");
    const mine = and(
      eq(schema.events.id, data.eventId),
      eq(schema.events.ownerId, context.userId),
      eq(schema.events.tier, "premium"),
    );
    const updated = await db
      .update(schema.events)
      .set({
        settings: data.seatingOpenAt
          ? sql`coalesce(${schema.events.settings}, '{}'::jsonb) || ${JSON.stringify({ seatingOpenAt: data.seatingOpenAt })}::jsonb`
          : sql`coalesce(${schema.events.settings}, '{}'::jsonb) - 'seatingOpenAt'`,
      })
      .where(mine)
      .returning({ id: schema.events.id });
    if (updated.length === 0) throw new Error(NOT_FOUND);
    return { ok: true };
  });

// ---------------------------------------------------------------------------
// Check-in / Mode accueil (H5)
// ---------------------------------------------------------------------------

/**
 * Arrivée d'un invité, signalée depuis la page publique « Trouver ma table » :
 * il se reconnaît dans la liste (`guestId`). Même règle d'accès que la recherche : page publiée, Premium,
 * plan de table ouvert. L'heure d'arrivée est celle de la première fois.
 */
export const registerArrival = createServerFn({ method: "POST" })
  .validator((data: { slug: string; guestId: string }) =>
    z
      .object({
        slug: z.string().min(1).max(120),
        guestId: z.string().uuid(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.arrival, data.slug);
    const { db, schema } = await import("@/db/index.server");
    const { eq, and, isNull } = await import("drizzle-orm");

    const [event] = await db
      .select({
        id: schema.events.id,
        isPublished: schema.events.isPublished,
        tier: schema.events.tier,
        settings: schema.events.settings,
      })
      .from(schema.events)
      .where(eq(schema.events.slug, data.slug))
      .limit(1);
    if (!event || !event.isPublished || event.tier !== "premium") {
      return { status: "not_found" as const };
    }
    const openAt = ((event.settings ?? {}) as Record<string, unknown>).seatingOpenAt as
      string | undefined;
    if (openAt && Date.now() < new Date(openAt).getTime()) {
      return { status: "not_open" as const };
    }

    const [guest] = await db
      .select({
        id: schema.guests.id,
        name: schema.guests.name,
        tableId: schema.guests.tableId,
        arrivedAt: schema.guests.arrivedAt,
      })
      .from(schema.guests)
      .where(and(eq(schema.guests.eventId, event.id), eq(schema.guests.id, data.guestId)))
      .limit(1);
    if (!guest) return { status: "not_found" as const };

    const alreadyArrived = !!guest.arrivedAt;
    if (!alreadyArrived) {
      await db
        .update(schema.guests)
        .set({ arrivedAt: new Date().toISOString() })
        .where(and(eq(schema.guests.id, guest.id), isNull(schema.guests.arrivedAt)));
    }

    const [table] = guest.tableId
      ? await db
          .select({ number: schema.seatingTables.number, name: schema.seatingTables.name })
          .from(schema.seatingTables)
          .where(eq(schema.seatingTables.id, guest.tableId))
          .limit(1)
      : [];
    const rsvps = await db.select().from(schema.rsvps).where(eq(schema.rsvps.eventId, event.id));
    const mine = rsvps.find(
      (r) => r.attending && r.guestName.toLowerCase() === guest.name.toLowerCase(),
    );

    return {
      status: "ok" as const,
      guestName: guest.name,
      personCount: mine ? 1 + (mine.companions ?? 0) : 1,
      tableNumber: table?.number ?? null,
      tableName: table?.name ?? null,
      alreadyArrived,
    };
  });

export const getAccueilData = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    const [, guests, tables, rsvps] = await Promise.all([
      assertOwnsEvent(data.eventId, context.userId, { premium: true }),
      db
        .select()
        .from(schema.guests)
        .where(eq(schema.guests.eventId, data.eventId))
        .orderBy(schema.guests.name),
      db
        .select()
        .from(schema.seatingTables)
        .where(eq(schema.seatingTables.eventId, data.eventId))
        .orderBy(schema.seatingTables.number),
      db.select().from(schema.rsvps).where(eq(schema.rsvps.eventId, data.eventId)),
    ]);

    const rsvpByName = new Map<string, { attending: boolean; companions: number }>();
    for (const r of rsvps) {
      rsvpByName.set(r.guestName.toLowerCase(), {
        attending: r.attending,
        companions: r.companions,
      });
    }

    const tableMap = new Map(tables.map((t) => [t.id, t]));

    const guestRows = guests.map((g) => {
      const t = g.tableId ? tableMap.get(g.tableId) : null;
      const r = rsvpByName.get(g.name.toLowerCase());
      return {
        id: g.id,
        name: g.name,
        tableNumber: t?.number ?? null,
        tableName: t?.name ?? null,
        personCount: r ? 1 + r.companions : 1,
        arrived: !!g.arrivedAt,
        arrivedAt: g.arrivedAt,
      };
    });

    const totalExpected = guests.length;
    const totalArrived = guests.filter((g) => g.arrivedAt).length;

    return { guests: guestRows, totalExpected, totalArrived };
  });

export const checkInGuest = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((data: { guestId: string; arrived: boolean }) =>
    z.object({ guestId: uuid, arrived: z.boolean() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");

    const updated = await db
      .update(schema.guests)
      .set({ arrivedAt: data.arrived ? new Date().toISOString() : null })
      .where(
        and(
          eq(schema.guests.id, data.guestId),
          await inOwnedEvents(schema.guests.eventId, context.userId, { premium: true }),
        ),
      )
      .returning({ id: schema.guests.id });
    if (updated.length === 0) throw new Error("Invité introuvable.");

    return { ok: true };
  });

// ---------------------------------------------------------------------------
// Impressions data (G5)
// ---------------------------------------------------------------------------

export const getSeatingPrintData = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");

    const [[event], tables, guests, rsvps] = await Promise.all([
      db
        .select({
          id: schema.events.id,
          partner1Name: schema.events.partner1Name,
          partner2Name: schema.events.partner2Name,
          eventDate: schema.events.eventDate,
          city: schema.events.city,
          family: schema.events.family,
          theme: schema.events.theme,
          slug: schema.events.slug,
          tier: schema.events.tier,
        })
        .from(schema.events)
        .where(and(eq(schema.events.id, data.eventId), eq(schema.events.ownerId, context.userId)))
        .limit(1),
      db
        .select()
        .from(schema.seatingTables)
        .where(eq(schema.seatingTables.eventId, data.eventId))
        .orderBy(schema.seatingTables.number),
      db
        .select()
        .from(schema.guests)
        .where(eq(schema.guests.eventId, data.eventId))
        .orderBy(schema.guests.name),
      db.select().from(schema.rsvps).where(eq(schema.rsvps.eventId, data.eventId)),
    ]);

    if (!event) return null;
    if (event.tier !== "premium") throw new Error(PREMIUM_ONLY);

    const rsvpByName = new Map<string, number>();
    for (const r of rsvps) {
      if (r.attending) {
        rsvpByName.set(r.guestName.toLowerCase(), 1 + (r.companions ?? 0));
      }
    }

    const tableMap = new Map(tables.map((t) => [t.id, t]));

    const alphabetical = guests
      .filter((g) => g.tableId)
      .map((g) => {
        const t = tableMap.get(g.tableId!);
        return {
          name: g.name,
          personCount: rsvpByName.get(g.name.toLowerCase()) ?? 1,
          tableNumber: t?.number ?? 0,
          tableName: t?.name ?? "",
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, "fr"));

    const tablesList = tables.map((t) => ({
      number: t.number,
      name: t.name,
      capacity: t.capacity,
      shape: t.shape,
      guests: guests
        .filter((g) => g.tableId === t.id)
        .map((g) => ({
          name: g.name,
          personCount: rsvpByName.get(g.name.toLowerCase()) ?? 1,
        })),
    }));

    const p1 = event.partner1Name || "";
    const p2 = event.partner2Name || "";
    const family = pageFamily(event);
    const title = eventName(family, p1, p2) || "Événement";

    return {
      title,
      eventDate: event.eventDate,
      city: event.city,
      family,
      slug: event.slug,
      alphabetical,
      tables: tablesList,
    };
  });

// ---------------------------------------------------------------------------
// Dashboard stats (C1)
// ---------------------------------------------------------------------------

export interface DashboardData {
  guestCount: number;
  guestCap: number | null;
  responseCount: number;
  confirmedCount: number;
  confirmedHeads: number;
  declinedCount: number;
  pendingCount: number;
  pageViews: number;
  premiumFeatures: string[];
  /** Faits pour « Votre préparation » (voir lib/preparation.ts). */
  prep: {
    budgetPlanned: number;
    planningTaskCount: number;
    tableCount: number;
    confirmedUnplaced: number;
  };
}

export const getDashboardData = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq, sql } = await import("drizzle-orm");

    // Cinq lectures indépendantes : en parallèle plutôt qu'en file. Le filtre
    // propriétaire porte sur l'événement ; sans lui, tout le reste est jeté.
    const [[event], guests, rsvps, ceremonies, [pvRow], [tableRow]] = await Promise.all([
      db
        .select()
        .from(schema.events)
        .where(and(eq(schema.events.id, data.eventId), eq(schema.events.ownerId, context.userId)))
        .limit(1),
      db.select().from(schema.guests).where(eq(schema.guests.eventId, data.eventId)),
      db.select().from(schema.rsvps).where(eq(schema.rsvps.eventId, data.eventId)),
      db.select().from(schema.ceremonies).where(eq(schema.ceremonies.eventId, data.eventId)),
      db
        .select({ count: sql<number>`count(*)` })
        .from(schema.pageViews)
        .where(eq(schema.pageViews.eventId, data.eventId)),
      db
        .select({ count: sql<number>`count(*)` })
        .from(schema.seatingTables)
        .where(eq(schema.seatingTables.eventId, data.eventId)),
    ]);
    if (!event) return null;

    const rsvpByGuest = new Map<string, { attending: boolean; companions: number }>();
    for (const r of rsvps) {
      if (!rsvpByGuest.has(r.guestName.toLowerCase()) || r.attending) {
        rsvpByGuest.set(r.guestName.toLowerCase(), {
          attending: r.attending,
          companions: r.companions,
        });
      }
    }

    let confirmedCount = 0;
    let confirmedHeads = 0;
    let declinedCount = 0;
    let pendingCount = 0;
    let confirmedUnplaced = 0;
    for (const g of guests) {
      const r = rsvpByGuest.get(g.name.toLowerCase());
      if (!r) {
        pendingCount++;
        continue;
      }
      if (r.attending) {
        confirmedCount++;
        confirmedHeads += 1 + r.companions;
        if (!g.tableId) confirmedUnplaced++;
      } else declinedCount++;
    }

    const tier = event.tier || "standard";
    const guestCap = tier === "standard" ? 100 : null;

    const premiumFeatures: string[] = [];
    if (event.hasGuestbook) premiumFeatures.push("Livre d'or");
    if (event.storyEnabled) premiumFeatures.push("Notre histoire");
    if (event.galleryEnabled) premiumFeatures.push("Galerie");

    // Budget et planning vivent dans `settings` ; on ne lit que les deux
    // chiffres utiles, et seulement en Premium (ailleurs, l'étape n'existe pas).
    const settings = (event.settings ?? {}) as {
      budget?: { categories?: Array<{ planned?: unknown }> };
      planning?: { tasks?: unknown[] };
    };
    const premium = event.tier === "premium";
    const budgetPlanned = premium
      ? (settings.budget?.categories ?? []).reduce(
          (sum, c) => sum + (typeof c?.planned === "number" && c.planned > 0 ? c.planned : 0),
          0,
        )
      : 0;
    const planningTaskCount =
      premium && Array.isArray(settings.planning?.tasks) ? settings.planning.tasks.length : 0;

    return {
      guestCount: guests.length,
      guestCap,
      responseCount: rsvps.length,
      confirmedCount,
      confirmedHeads,
      declinedCount,
      pendingCount,
      pageViews: Number(pvRow?.count ?? 0),
      premiumFeatures,
      prep: {
        budgetPlanned,
        planningTaskCount,
        tableCount: Number(tableRow?.count ?? 0),
        confirmedUnplaced,
      },
    } as DashboardData;
  });

// ---------------------------------------------------------------------------
// Statistics (C7)
// ---------------------------------------------------------------------------

export interface StatsData {
  totalGuests: number;
  confirmedCount: number;
  confirmedHeads: number;
  declinedCount: number;
  pendingCount: number;
  pendingRelanced: number;
  pageViews: number;
  firstViewDate: string | null;
  byGroup: Array<{ group: string; confirmed: number; total: number }>;
  responseCurve: Array<{ date: string; cumul: number }>;
}

export const getStatsData = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, sql, asc } = await import("drizzle-orm");

    const [, guests, rsvps, [pvRow]] = await Promise.all([
      assertOwnsEvent(data.eventId, context.userId),
      db.select().from(schema.guests).where(eq(schema.guests.eventId, data.eventId)),
      db
        .select()
        .from(schema.rsvps)
        .where(eq(schema.rsvps.eventId, data.eventId))
        .orderBy(asc(schema.rsvps.createdAt)),
      db
        .select({ count: sql<number>`count(*)`, firstDate: sql<string>`min(created_at)` })
        .from(schema.pageViews)
        .where(eq(schema.pageViews.eventId, data.eventId)),
    ]);

    const rsvpByGuest = new Map<string, { attending: boolean; companions: number }>();
    for (const r of rsvps) {
      if (!rsvpByGuest.has(r.guestName.toLowerCase()) || r.attending) {
        rsvpByGuest.set(r.guestName.toLowerCase(), {
          attending: r.attending,
          companions: r.companions,
        });
      }
    }

    let confirmedCount = 0;
    let confirmedHeads = 0;
    let declinedCount = 0;
    let pendingCount = 0;
    const groupMap = new Map<string, { confirmed: number; total: number }>();

    for (const g of guests) {
      const group = g.groupName || "Autres";
      if (!groupMap.has(group)) groupMap.set(group, { confirmed: 0, total: 0 });
      const gm = groupMap.get(group)!;
      gm.total++;

      const r = rsvpByGuest.get(g.name.toLowerCase());
      if (!r) {
        pendingCount++;
        continue;
      }
      if (r.attending) {
        confirmedCount++;
        confirmedHeads += 1 + r.companions;
        gm.confirmed++;
      } else declinedCount++;
    }

    const byGroup = Array.from(groupMap.entries())
      .map(([group, v]) => ({ group, ...v }))
      .sort((a, b) => b.total - a.total);

    const responseCurve: Array<{ date: string; cumul: number }> = [];
    let cumul = 0;
    for (const r of rsvps) {
      cumul++;
      const d = r.createdAt.slice(0, 10);
      if (responseCurve.length > 0 && responseCurve[responseCurve.length - 1].date === d) {
        responseCurve[responseCurve.length - 1].cumul = cumul;
      } else {
        responseCurve.push({ date: d, cumul });
      }
    }

    return {
      totalGuests: guests.length,
      confirmedCount,
      confirmedHeads,
      declinedCount,
      pendingCount,
      pendingRelanced: 0,
      pageViews: Number(pvRow?.count ?? 0),
      firstViewDate: pvRow?.firstDate ?? null,
      byGroup,
      responseCurve,
    } as StatsData;
  });

// ---------------------------------------------------------------------------
// Guestbook (C9, D6)
// ---------------------------------------------------------------------------

export interface GuestbookMessage {
  id: string;
  authorName: string;
  authorRelation: string | null;
  message: string;
  isApproved: boolean;
  isFavorite: boolean;
  isPrivate: boolean;
  likes: number;
  createdAt: string;
}

export const getGuestbookMessages = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, desc } = await import("drizzle-orm");

    const [, messages] = await Promise.all([
      assertOwnsEvent(data.eventId, context.userId, { premium: true }),
      db
        .select()
        .from(schema.guestbookMessages)
        .where(eq(schema.guestbookMessages.eventId, data.eventId))
        .orderBy(desc(schema.guestbookMessages.createdAt)),
    ]);

    return { messages: messages as unknown as GuestbookMessage[] };
  });

export const toggleGuestbookApproval = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((data: { messageId: string; isApproved: boolean }) =>
    z.object({ messageId: uuid, isApproved: z.boolean() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");

    const updated = await db
      .update(schema.guestbookMessages)
      .set({ isApproved: data.isApproved })
      .where(
        and(
          eq(schema.guestbookMessages.id, data.messageId),
          await inOwnedEvents(schema.guestbookMessages.eventId, context.userId, { premium: true }),
        ),
      )
      .returning({ id: schema.guestbookMessages.id });
    if (updated.length === 0) throw new Error("Message introuvable.");

    return { ok: true };
  });

export interface GuestbookSettings {
  guestbookPublic: boolean;
  guestbookModeration: boolean;
  guestbookNotifyEmail: boolean;
}

export const getGuestbookSettings = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }): Promise<GuestbookSettings> => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");
    await assertOwnsEvent(data.eventId, context.userId, { premium: true });
    const [row] = await db
      .select({
        guestbookPublic: schema.events.guestbookPublic,
        guestbookModeration: schema.events.guestbookModeration,
        guestbookNotifyEmail: schema.events.guestbookNotifyEmail,
      })
      .from(schema.events)
      .where(and(eq(schema.events.id, data.eventId), eq(schema.events.ownerId, context.userId)))
      .limit(1);
    if (!row) throw new Error("Événement introuvable.");
    return row;
  });

export const saveGuestbookSettings = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((data: { eventId: string } & Partial<GuestbookSettings>) =>
    z
      .object({
        eventId: uuid,
        guestbookPublic: z.boolean().optional(),
        guestbookModeration: z.boolean().optional(),
        guestbookNotifyEmail: z.boolean().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");
    await assertOwnsEvent(data.eventId, context.userId, { premium: true });
    const { eventId, ...patch } = data;
    if (Object.keys(patch).length === 0) return { ok: true };
    await db
      .update(schema.events)
      .set(patch)
      .where(and(eq(schema.events.id, eventId), eq(schema.events.ownerId, context.userId)));
    return { ok: true };
  });

// L'envoi public d'un mot dans le livre d'or vit dans `guestbook.functions.ts`
// (`submitGuestbookMessage`) : il vérifie que l'événement est publié et que le
// livre d'or est ouvert, et prévient l'organisateur.

// ---------------------------------------------------------------------------
// Sharing data (C8)
// ---------------------------------------------------------------------------

export const getSharingData = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data: { eventId: string }) => eventIdInput.parse(data))
  .handler(async ({ data, context }) => {
    const { db, schema } = await import("@/db/index.server");
    const { and, eq } = await import("drizzle-orm");

    const [event] = await db
      .select({
        id: schema.events.id,
        slug: schema.events.slug,
        partner1Name: schema.events.partner1Name,
        partner2Name: schema.events.partner2Name,
        eventDate: schema.events.eventDate,
        city: schema.events.city,
        family: schema.events.family,
        tier: schema.events.tier,
        isPublished: schema.events.isPublished,
        theme: schema.events.theme,
      })
      .from(schema.events)
      .where(and(eq(schema.events.id, data.eventId), eq(schema.events.ownerId, context.userId)))
      .limit(1);

    if (!event) return null;

    const p1 = event.partner1Name || "";
    const p2 = event.partner2Name || "";
    const family = pageFamily(event);
    const title = eventName(family, p1, p2) || "Événement";

    const dateStr = event.eventDate
      ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "";

    return {
      slug: event.slug,
      title,
      eventDate: dateStr,
      city: event.city,
      family,
      tier: event.tier,
      isPublished: event.isPublished,
    };
  });
