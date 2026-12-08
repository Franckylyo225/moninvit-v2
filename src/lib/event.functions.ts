import { createServerFn } from "@tanstack/react-start";
import type { EventFamily, OfferTier } from "@/server/types";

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

export const getEditorEvent = createServerFn({ method: "GET" })
  .validator((data: { eventId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    const [event] = await db
      .select()
      .from(schema.events)
      .where(eq(schema.events.id, data.eventId))
      .limit(1);

    if (!event) return null;

    const ceremonies = await db
      .select()
      .from(schema.ceremonies)
      .where(eq(schema.ceremonies.eventId, data.eventId))
      .orderBy(schema.ceremonies.sortOrder);

    const themes = await db
      .select()
      .from(schema.themes)
      .where(eq(schema.themes.status, "published"));

    return {
      event: event as unknown as EditorEvent,
      ceremonies: ceremonies as unknown as EditorCeremony[],
      themes: themes as unknown as EditorTheme[],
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
  settings: JsonValue;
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
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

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
        settings: schema.events.settings,
      })
      .from(schema.events)
      .where(eq(schema.events.slug, data.slug))
      .limit(1);

    if (!event) return null;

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
      .where(eq(schema.ceremonies.eventId, event.id))
      .orderBy(schema.ceremonies.sortOrder);

    return {
      event: event as unknown as PublicEvent,
      ceremonies: ceremonies as unknown as PublicCeremony[],
    };
  });

export const updateEvent = createServerFn({ method: "POST" })
  .validator((data: { eventId: string; updates: Record<string, unknown> }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    await db
      .update(schema.events)
      .set({ ...data.updates, updatedAt: new Date().toISOString() })
      .where(eq(schema.events.id, data.eventId));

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
  .validator((data: { eventId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    const guests = await db
      .select()
      .from(schema.guests)
      .where(eq(schema.guests.eventId, data.eventId))
      .orderBy(schema.guests.createdAt);

    const rsvps = await db
      .select()
      .from(schema.rsvps)
      .where(eq(schema.rsvps.eventId, data.eventId))
      .orderBy(schema.rsvps.createdAt);

    return {
      guests: guests as unknown as Guest[],
      rsvps: rsvps as unknown as RsvpRow[],
    };
  });

export const createGuest = createServerFn({ method: "POST" })
  .validator((data: {
    eventId: string;
    name: string;
    phone?: string;
    email?: string;
    groupName?: string;
    guestType?: string;
    allowedPlusOnes?: number;
    ceremonyIds?: string[];
  }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");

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
  .validator((data: {
    eventId: string;
    rows: Array<{
      name: string;
      phone?: string;
      email?: string;
      groupName?: string;
      guestType?: string;
      ceremonyIds?: string[];
    }>;
  }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");

    if (data.rows.length === 0) return { count: 0 };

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
  .validator((data: {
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
  }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    await db
      .update(schema.guests)
      .set(data.updates)
      .where(eq(schema.guests.id, data.guestId));

    return { ok: true };
  });

export const deleteGuest = createServerFn({ method: "POST" })
  .validator((data: { guestId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    await db.delete(schema.guests).where(eq(schema.guests.id, data.guestId));
    return { ok: true };
  });

// ---------------------------------------------------------------------------
// Public RSVP
// ---------------------------------------------------------------------------

export const submitRsvp = createServerFn({ method: "POST" })
  .validator((data: {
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
  }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");

    const [rsvp] = await db
      .insert(schema.rsvps)
      .values({
        eventId: data.eventId,
        guestName: data.guestName,
        guestPhone: data.guestPhone || null,
        guestEmail: data.guestEmail || null,
        attending: data.attending,
        companions: data.companions ?? 0,
        message: data.message || null,
        dietaryNotes: data.dietaryNotes || null,
        ceremonyId: data.ceremonyId || null,
        guestId: data.guestId || null,
      })
      .returning();

    return { rsvp: rsvp as unknown as RsvpRow };
  });

// ---------------------------------------------------------------------------
// Seating Tables
// ---------------------------------------------------------------------------

export const getSeatingTables = createServerFn({ method: "GET" })
  .validator((data: { eventId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, asc } = await import("drizzle-orm");

    const tables = await db
      .select()
      .from(schema.seatingTables)
      .where(eq(schema.seatingTables.eventId, data.eventId))
      .orderBy(asc(schema.seatingTables.sortOrder), asc(schema.seatingTables.number));

    const guests = await db
      .select()
      .from(schema.guests)
      .where(eq(schema.guests.eventId, data.eventId))
      .orderBy(schema.guests.name);

    const tablesWithGuests: SeatingTableWithGuests[] = tables.map((t) => ({
      ...(t as unknown as SeatingTable),
      guests: guests.filter((g) => g.tableId === t.id) as unknown as Guest[],
    }));

    const unplacedGuests = guests.filter((g) => !g.tableId) as unknown as Guest[];

    return { tables: tablesWithGuests, unplacedGuests };
  });

export const createSeatingTable = createServerFn({ method: "POST" })
  .validator((data: { eventId: string; name: string; capacity?: number; shape?: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, sql } = await import("drizzle-orm");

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
  .validator((data: {
    tableId: string;
    updates: {
      name?: string;
      capacity?: number;
      shape?: string;
      isLocked?: boolean;
      sortOrder?: number;
    };
  }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    await db
      .update(schema.seatingTables)
      .set(data.updates)
      .where(eq(schema.seatingTables.id, data.tableId));

    return { ok: true };
  });

export const deleteSeatingTable = createServerFn({ method: "POST" })
  .validator((data: { tableId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    await db
      .update(schema.guests)
      .set({ tableId: null })
      .where(eq(schema.guests.tableId, data.tableId));

    await db.delete(schema.seatingTables).where(eq(schema.seatingTables.id, data.tableId));
    return { ok: true };
  });

export const assignGuestToTable = createServerFn({ method: "POST" })
  .validator((data: { guestId: string; tableId: string | null }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    await db
      .update(schema.guests)
      .set({ tableId: data.tableId })
      .where(eq(schema.guests.id, data.guestId));

    return { ok: true };
  });

export const autoDistributeGuests = createServerFn({ method: "POST" })
  .validator((data: {
    eventId: string;
    keepResponsesTogether: boolean;
    groupByGuestGroup: boolean;
    respectLocked: boolean;
    createIfNeeded: boolean;
    groupPriority: string[];
  }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, isNull, and } = await import("drizzle-orm");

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

    const rsvpByName = new Map<string, typeof rsvps[0]>();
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

      let bestTable: typeof tables[0] | null = null;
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
              (g) => (g.groupName || "").toLowerCase() === (guest.groupName || "").toLowerCase()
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
  .validator((data: { slug: string; query: string }) => data)
  .handler(async ({ data }) => {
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
        isPublished: schema.events.isPublished,
        settings: schema.events.settings,
      })
      .from(schema.events)
      .where(eq(schema.events.slug, data.slug))
      .limit(1);

    if (!event || !event.isPublished) return null;

    const settings = (event.settings ?? {}) as Record<string, unknown>;
    const openAt = settings.seatingOpenAt as string | undefined;
    if (openAt) {
      const openDate = new Date(openAt);
      if (Date.now() < openDate.getTime()) {
        return {
          event: event as unknown as { id: string; partner1Name: string; partner2Name: string; eventDate: string | null; city: string | null; family: string },
          notOpenYet: true as const,
          opensAt: openAt,
          results: [] as Array<{ guestName: string; personCount: number; tableName: string; tableNumber: number }>,
        };
      }
    }

    if (!data.query.trim()) {
      return {
        event: event as unknown as { id: string; partner1Name: string; partner2Name: string; eventDate: string | null; city: string | null; family: string },
        results: [] as Array<{ guestName: string; personCount: number; tableName: string; tableNumber: number }>,
      };
    }

    const searchTerm = `%${data.query.trim()}%`;

    const guests = await db
      .select({
        id: schema.guests.id,
        name: schema.guests.name,
        tableId: schema.guests.tableId,
      })
      .from(schema.guests)
      .where(
        and(
          eq(schema.guests.eventId, event.id),
          ilike(schema.guests.name, searchTerm),
          isNotNull(schema.guests.tableId),
        )
      )
      .limit(10);

    const rsvps = await db
      .select()
      .from(schema.rsvps)
      .where(eq(schema.rsvps.eventId, event.id));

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
          guestName: g.name,
          personCount: rsvpByName.get(g.name.toLowerCase()) ?? 1,
          tableName: t.name,
          tableNumber: t.number,
        };
      })
      .filter(Boolean) as Array<{ guestName: string; personCount: number; tableName: string; tableNumber: number }>;

    return {
      event: event as unknown as { id: string; partner1Name: string; partner2Name: string; eventDate: string | null; city: string | null; family: string },
      results,
      allTables,
    };
  });

// ---------------------------------------------------------------------------
// Seating open time (L9 time guard)
// ---------------------------------------------------------------------------

export const getSeatingOpenAt = createServerFn({ method: "GET" })
  .validator((data: { eventId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");
    const [event] = await db
      .select({ settings: schema.events.settings })
      .from(schema.events)
      .where(eq(schema.events.id, data.eventId))
      .limit(1);
    if (!event) return { seatingOpenAt: null };
    const settings = (event.settings ?? {}) as Record<string, unknown>;
    return { seatingOpenAt: (settings.seatingOpenAt as string) ?? null };
  });

export const updateSeatingOpenAt = createServerFn({ method: "POST" })
  .validator((data: { eventId: string; seatingOpenAt: string | null }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, sql } = await import("drizzle-orm");
    if (data.seatingOpenAt) {
      await db
        .update(schema.events)
        .set({
          settings: sql`coalesce(${schema.events.settings}, '{}'::jsonb) || ${JSON.stringify({ seatingOpenAt: data.seatingOpenAt })}::jsonb`,
        })
        .where(eq(schema.events.id, data.eventId));
    } else {
      await db
        .update(schema.events)
        .set({
          settings: sql`coalesce(${schema.events.settings}, '{}'::jsonb) - 'seatingOpenAt'`,
        })
        .where(eq(schema.events.id, data.eventId));
    }
    return { ok: true };
  });

// ---------------------------------------------------------------------------
// Check-in / Mode accueil (H5)
// ---------------------------------------------------------------------------

export const getAccueilData = createServerFn({ method: "GET" })
  .validator((data: { eventId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    const guests = await db
      .select()
      .from(schema.guests)
      .where(eq(schema.guests.eventId, data.eventId))
      .orderBy(schema.guests.name);

    const tables = await db
      .select()
      .from(schema.seatingTables)
      .where(eq(schema.seatingTables.eventId, data.eventId))
      .orderBy(schema.seatingTables.number);

    const rsvps = await db
      .select()
      .from(schema.rsvps)
      .where(eq(schema.rsvps.eventId, data.eventId));

    const rsvpByName = new Map<string, { attending: boolean; companions: number }>();
    for (const r of rsvps) {
      rsvpByName.set(r.guestName.toLowerCase(), { attending: r.attending, companions: r.companions });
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
      };
    });

    const totalExpected = guests.length;
    const totalArrived = guests.filter((g) => g.arrivedAt).length;

    return { guests: guestRows, totalExpected, totalArrived };
  });

export const checkInGuest = createServerFn({ method: "POST" })
  .validator((data: { guestId: string; arrived: boolean }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    await db
      .update(schema.guests)
      .set({ arrivedAt: data.arrived ? new Date().toISOString() : null })
      .where(eq(schema.guests.id, data.guestId));

    return { ok: true };
  });

// ---------------------------------------------------------------------------
// Impressions data (G5)
// ---------------------------------------------------------------------------

export const getSeatingPrintData = createServerFn({ method: "GET" })
  .validator((data: { eventId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    const [event] = await db
      .select({
        id: schema.events.id,
        partner1Name: schema.events.partner1Name,
        partner2Name: schema.events.partner2Name,
        eventDate: schema.events.eventDate,
        city: schema.events.city,
        family: schema.events.family,
        slug: schema.events.slug,
      })
      .from(schema.events)
      .where(eq(schema.events.id, data.eventId))
      .limit(1);

    if (!event) return null;

    const tables = await db
      .select()
      .from(schema.seatingTables)
      .where(eq(schema.seatingTables.eventId, data.eventId))
      .orderBy(schema.seatingTables.number);

    const guests = await db
      .select()
      .from(schema.guests)
      .where(eq(schema.guests.eventId, data.eventId))
      .orderBy(schema.guests.name);

    const rsvps = await db
      .select()
      .from(schema.rsvps)
      .where(eq(schema.rsvps.eventId, data.eventId));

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
    const title = p1 && p2 ? `${p1} & ${p2}` : p1 || "Événement";

    return {
      title,
      eventDate: event.eventDate,
      city: event.city,
      family: event.family,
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
  checklistSteps: Array<{ key: string; label: string; done: boolean }>;
}

export const getDashboardData = createServerFn({ method: "GET" })
  .validator((data: { eventId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, sql } = await import("drizzle-orm");

    const [event] = await db
      .select()
      .from(schema.events)
      .where(eq(schema.events.id, data.eventId))
      .limit(1);
    if (!event) return null;

    const guests = await db
      .select()
      .from(schema.guests)
      .where(eq(schema.guests.eventId, data.eventId));

    const rsvps = await db
      .select()
      .from(schema.rsvps)
      .where(eq(schema.rsvps.eventId, data.eventId));

    const ceremonies = await db
      .select()
      .from(schema.ceremonies)
      .where(eq(schema.ceremonies.eventId, data.eventId));

    const [pvRow] = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.pageViews)
      .where(eq(schema.pageViews.eventId, data.eventId));

    const rsvpByGuest = new Map<string, { attending: boolean; companions: number }>();
    for (const r of rsvps) {
      if (!rsvpByGuest.has(r.guestName.toLowerCase()) || r.attending) {
        rsvpByGuest.set(r.guestName.toLowerCase(), { attending: r.attending, companions: r.companions });
      }
    }

    let confirmedCount = 0;
    let confirmedHeads = 0;
    let declinedCount = 0;
    let pendingCount = 0;
    for (const g of guests) {
      const r = rsvpByGuest.get(g.name.toLowerCase());
      if (!r) { pendingCount++; continue; }
      if (r.attending) { confirmedCount++; confirmedHeads += 1 + r.companions; }
      else declinedCount++;
    }

    const tier = event.tier || "standard";
    const guestCap = tier === "standard" ? 100 : null;

    const premiumFeatures: string[] = [];
    if (event.hasGuestbook) premiumFeatures.push("Livre d'or");
    if (event.storyEnabled) premiumFeatures.push("Notre histoire");
    if (event.galleryEnabled) premiumFeatures.push("Galerie");

    const checklistSteps = [
      { key: "ceremonies", label: `Programme : ${ceremonies.length} étape${ceremonies.length > 1 ? "s" : ""}`, done: ceremonies.length > 0 },
      { key: "guests", label: `${guests.length} invité${guests.length > 1 ? "s" : ""} ajouté${guests.length > 1 ? "s" : ""}`, done: guests.length > 0 },
      { key: "publish", label: "Publier et partager le lien", done: event.isPublished },
    ];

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
      checklistSteps,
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
  .validator((data: { eventId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, sql, asc } = await import("drizzle-orm");

    const guests = await db
      .select()
      .from(schema.guests)
      .where(eq(schema.guests.eventId, data.eventId));

    const rsvps = await db
      .select()
      .from(schema.rsvps)
      .where(eq(schema.rsvps.eventId, data.eventId))
      .orderBy(asc(schema.rsvps.createdAt));

    const [pvRow] = await db
      .select({ count: sql<number>`count(*)`, firstDate: sql<string>`min(created_at)` })
      .from(schema.pageViews)
      .where(eq(schema.pageViews.eventId, data.eventId));

    const rsvpByGuest = new Map<string, { attending: boolean; companions: number }>();
    for (const r of rsvps) {
      if (!rsvpByGuest.has(r.guestName.toLowerCase()) || r.attending) {
        rsvpByGuest.set(r.guestName.toLowerCase(), { attending: r.attending, companions: r.companions });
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
      if (!r) { pendingCount++; continue; }
      if (r.attending) { confirmedCount++; confirmedHeads += 1 + r.companions; gm.confirmed++; }
      else declinedCount++;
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
  createdAt: string;
}

export const getGuestbookMessages = createServerFn({ method: "GET" })
  .validator((data: { eventId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq, desc } = await import("drizzle-orm");

    const messages = await db
      .select()
      .from(schema.guestbookMessages)
      .where(eq(schema.guestbookMessages.eventId, data.eventId))
      .orderBy(desc(schema.guestbookMessages.createdAt));

    return { messages: messages as unknown as GuestbookMessage[] };
  });

export const toggleGuestbookApproval = createServerFn({ method: "POST" })
  .validator((data: { messageId: string; isApproved: boolean }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

    await db
      .update(schema.guestbookMessages)
      .set({ isApproved: data.isApproved })
      .where(eq(schema.guestbookMessages.id, data.messageId));

    return { ok: true };
  });

export const submitGuestbookMessage = createServerFn({ method: "POST" })
  .validator((data: {
    eventId: string;
    authorName: string;
    authorRelation?: string;
    message: string;
  }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");

    const [msg] = await db
      .insert(schema.guestbookMessages)
      .values({
        eventId: data.eventId,
        authorName: data.authorName,
        authorRelation: data.authorRelation || null,
        message: data.message,
        isApproved: true,
      })
      .returning();

    return { message: msg as unknown as GuestbookMessage };
  });

// ---------------------------------------------------------------------------
// Sharing data (C8)
// ---------------------------------------------------------------------------

export const getSharingData = createServerFn({ method: "GET" })
  .validator((data: { eventId: string }) => data)
  .handler(async ({ data }) => {
    const { db, schema } = await import("@/db/index.server");
    const { eq } = await import("drizzle-orm");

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
      .where(eq(schema.events.id, data.eventId))
      .limit(1);

    if (!event) return null;

    const p1 = event.partner1Name || "";
    const p2 = event.partner2Name || "";
    const title = p1 && p2 ? `${p1} & ${p2}` : p1 || "Événement";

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
      family: event.family,
      tier: event.tier,
      isPublished: event.isPublished,
    };
  });
