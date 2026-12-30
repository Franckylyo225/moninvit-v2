// Création d'une invitation avant l'inscription.
//
// Server-only. Un visiteur sans compte n'écrit jamais dans `events` : son
// invitation vit dans son navigateur et, au moment de s'inscrire, dans une
// copie temporaire que seul son jeton secret ouvre. L'événement n'est créé
// qu'ici, pour l'utilisateur que le jeton d'authentification désigne.

import { createHash, timingSafeEqual } from "node:crypto";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";
import { themeFamiliesFor } from "@/lib/event-family";
import {
  creationFieldsSchema,
  FIRST_MESSAGE,
  FIRST_STEP_NAME,
  firstRsvpDeadline,
  type CreationFields,
  type CreationKey,
} from "@/lib/creation-fields";

const {
  appFlags,
  ceremonies,
  creationDrafts,
  events,
  guestbookMessages,
  guests,
  payments,
  profiles,
  seatingTables,
  storySteps,
  themes,
} = schema;
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const DRAFT_DAYS = 7;
/** Une demande de rattachement répétée reste reconnue pendant ce temps. */
const CLAIMED_DAYS = 90;

export type CreationMode = "off" | "test" | "on";
const isMode = (v: unknown): v is CreationMode => v === "off" || v === "test" || v === "on";

/**
 * L'interrupteur du parcours. Dans le doute (table absente, base muette), il
 * est fermé : l'ancien parcours reste en service.
 */
export async function readCreationMode(): Promise<CreationMode> {
  // La variable d'environnement peut seulement fermer : la base garde le dernier mot.
  if (process.env.CREATION_SANS_COMPTE === "off") return "off";
  try {
    const [row] = await db
      .select({ value: appFlags.value })
      .from(appFlags)
      .where(eq(appFlags.key, "creation_sans_compte"))
      .limit(1);
    return isMode(row?.value) ? row.value : "off";
  } catch (error) {
    console.error("[creation] interrupteur illisible", error);
    return "off";
  }
}

const hash = (token: string) => createHash("sha256").update(token, "utf8").digest("hex");
function sameHash(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
/** Le jeton y entre : sans lui, l'empreinte ne permet pas de deviner le contenu. */
const fingerprint = (key: CreationKey, fields: CreationFields) =>
  hash(JSON.stringify([key.token, creationFieldsSchema.parse(fields)]));
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();

/** Garde une copie du brouillon, le temps de l'inscription. */
export async function parkDraft(key: CreationKey, fields: CreationFields): Promise<boolean> {
  const tokenHash = hash(key.token);
  const rows = await db
    .insert(creationDrafts)
    .values({ id: key.id, tokenHash, payload: fields, expiresAt: inDays(DRAFT_DAYS) })
    .onConflictDoUpdate({
      target: creationDrafts.id,
      set: { payload: fields, expiresAt: inDays(DRAFT_DAYS) },
      // Un brouillon déjà rattaché, ou d'un autre jeton, ne se réécrit pas.
      setWhere: and(eq(creationDrafts.tokenHash, tokenHash), isNull(creationDrafts.claimedAt)),
    })
    .returning({ id: creationDrafts.id });
  // Ménage : les copies expirées partent, sans attendre une tâche planifiée.
  if (Math.random() < 0.05) {
    void db
      .delete(creationDrafts)
      .where(sql`${creationDrafts.expiresAt} < now()`)
      .catch(() => undefined);
  }
  return rows.length > 0;
}

/** Le contenu d'un brouillon, pour qui présente son jeton. */
export async function openDraft(key: CreationKey): Promise<CreationFields | null> {
  const [row] = await db
    .select()
    .from(creationDrafts)
    .where(and(eq(creationDrafts.id, key.id), sql`${creationDrafts.expiresAt} > now()`))
    .limit(1);
  if (!row || row.claimedAt || !sameHash(row.tokenHash, hash(key.token))) return null;
  const parsed = creationFieldsSchema.safeParse(row.payload);
  return parsed.success ? parsed.data : null;
}

export type ClaimResult =
  /** `same` : l'événement contient bien les champs envoyés, et pas une version d'avant. */
  /** `themeReplaced` : le thème choisi n'est plus en ligne, un autre l'a remplacé. */
  | {
      status: "ok";
      eventId: string;
      created: boolean;
      same: boolean;
      themeReplaced?: boolean;
      /** Le type de l'événement créé, pour le comptage. */
      family?: string;
    }
  /** Rattaché à un autre compte, jeton faux, expiré ou introuvable. */
  | { status: "unavailable" }
  /** Déjà rattaché, puis l'événement a été supprimé. */
  | { status: "deleted"; same: boolean };

/**
 * L'événement vide créé d'office pour un compte neuf, si c'est bien le seul et
 * que personne n'y a touché. Tout autre événement est laissé tel quel.
 */
async function blankFirstEvent(tx: Tx, userId: string): Promise<string | null> {
  // Verrouillé avant d'être lu : une saisie en cours dans un autre onglet passe
  // avant (l'événement n'est alors plus vierge) ou après, jamais pendant.
  // « no key » : un verrou plein bloquerait aussi les clés étrangères, et
  // s'interbloquait avec l'écriture du profil faite au même moment.
  const own = await tx
    .select()
    .from(events)
    .where(eq(events.ownerId, userId))
    .limit(2)
    .for("no key update");
  const e = own[0];
  if (own.length !== 1 || !e) return null;
  const untouched =
    // Toute écriture change `updated_at`, quel que soit le champ (ville, thème, galerie…).
    e.updatedAt === e.createdAt &&
    e.onboardingStep === 0 &&
    !e.partner1Name.trim() &&
    !e.partner2Name.trim() &&
    !e.eventDate &&
    !e.heroImageUrl &&
    !e.introMessage?.trim() &&
    !e.isPublished &&
    !e.publishedAt &&
    !e.tier &&
    !e.slug &&
    // Noté sans changer `updated_at`.
    !e.paywallReachedAt;
  if (!untouched) return null;
  // Tout ce qui se rattache à un événement sans toucher à sa ligne. Un paiement
  // commencé, surtout : confirmé plus tard, il publierait la nouvelle invitation.
  for (const t of [ceremonies, guests, payments, storySteps, seatingTables, guestbookMessages]) {
    const [one] = await tx.select({ id: t.id }).from(t).where(eq(t.eventId, e.id)).limit(1);
    if (one) return null;
  }
  return e.id;
}

/** Le thème demandé s'il est publié et convient ; sinon le premier qui convient. */
async function usableTheme(tx: Tx, fields: CreationFields): Promise<string | null> {
  const rows = await tx
    .select({ id: themes.id, tier: themes.tier, families: themes.families })
    .from(themes)
    .where(eq(themes.status, "published"))
    // Toujours le même remplaçant : le premier du catalogue.
    .orderBy(themes.position, themes.id);
  const fams = themeFamiliesFor(fields.family);
  const fits = rows.filter((t) => (t.families ?? []).some((f) => fams.includes(f)));
  // Un thème Premium se garde sans rien donner : l'offre est exigée à la publication.
  if (fits.some((t) => t.id === fields.theme)) return fields.theme;
  return (fits.find((t) => t.tier === "standard") ?? fits[0])?.id ?? null;
}

/**
 * Transforme un brouillon en événement de `userId`, une seule fois.
 *
 * `fields` vient du navigateur quand il a encore le brouillon ; sinon la copie
 * du serveur est utilisée. L'identifiant du brouillon rend l'opération
 * répétable : deux envois, deux onglets ou une réponse perdue rendent le même
 * événement.
 */
export async function claimDraft(
  userId: string,
  key: CreationKey,
  fields: CreationFields | null,
): Promise<ClaimResult> {
  const tokenHash = hash(key.token);
  return db.transaction(async (tx) => {
    // Le même verrou que la création d'office du premier événement : les deux
    // ne peuvent pas se croiser.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"first-event:" + userId}))`);
    if (fields) {
      await tx
        .insert(creationDrafts)
        .values({ id: key.id, tokenHash, payload: null, expiresAt: inDays(CLAIMED_DAYS) })
        .onConflictDoNothing();
    }
    const [row] = await tx
      .select()
      .from(creationDrafts)
      .where(eq(creationDrafts.id, key.id))
      .for("update")
      .limit(1);
    if (!row || !sameHash(row.tokenHash, tokenHash)) return { status: "unavailable" };

    if (row.claimedAt) {
      if (row.claimedBy !== userId || !row.claimedEventId) return { status: "unavailable" };
      const [still] = await tx
        .select({ id: events.id })
        .from(events)
        .where(and(eq(events.id, row.claimedEventId), eq(events.ownerId, userId)))
        .limit(1);
      const same = !fields || row.claimedHash === fingerprint(key, fields);
      return still
        ? { status: "ok", eventId: still.id, created: false, same }
        : { status: "deleted", same };
    }

    let data = fields;
    if (!data) {
      if (Date.parse(row.expiresAt) < Date.now()) return { status: "unavailable" };
      const parsed = creationFieldsSchema.safeParse(row.payload);
      if (!parsed.success) return { status: "unavailable" };
      data = parsed.data;
    }

    const today = new Date().toISOString().slice(0, 10);
    // Sans aucun thème en ligne pour ce type, celui du visiteur reste : le thème
    // par défaut de la base est un thème de mariage.
    const theme = (await usableTheme(tx, data)) ?? (data.theme || null);
    // Retrouvée après le jour prévu : la date redevient « à fixer ». Un jour de
    // marge : à l'ouest de Greenwich, « aujourd'hui » finit plus tard qu'ici.
    if (data.date && data.date < inDays(-1).slice(0, 10)) data = { ...data, date: "" };
    const values = {
      family: data.family,
      partner1Name: data.first,
      partner2Name: data.second,
      eventDate: data.date || null,
      rsvpDeadline: firstRsvpDeadline(data.date, today) || null,
      // Vide aussi : sans cela la base écrirait « Abidjan ».
      city: data.city,
      ...(theme ? { theme } : {}),
      introMessage: FIRST_MESSAGE[data.family],
      // Une invitation neuve reçoit les réponses : on les ferme, on ne les ouvre pas.
      rsvpEnabled: true,
      rsvpEverEnabled: true,
      // Le parcours est fait : l'éditeur s'ouvre, l'ancien wizard ne revient pas.
      onboardingStep: 4,
    };
    const blank = await blankFirstEvent(tx, userId);
    const [event] = blank
      ? await tx
          .update(events)
          .set({ ...values, updatedAt: sql`now()` } as never)
          .where(and(eq(events.id, blank), eq(events.ownerId, userId)))
          .returning({ id: events.id })
      : await tx
          .insert(events)
          .values({ ...values, ownerId: userId } as never)
          .returning({ id: events.id });

    if (data.date || data.time || data.venue) {
      const name = FIRST_STEP_NAME[data.family];
      await tx.insert(ceremonies).values({
        eventId: event.id,
        type: "autre",
        label: name,
        name,
        date: data.date || null,
        timeStart: data.time || null,
        venue: data.venue || null,
        color: "#4a6741",
        status: "publiée",
      } as never);
    }
    await tx
      .insert(profiles)
      .values({ id: userId, activeEventId: event.id } as never)
      .onConflictDoUpdate({ target: profiles.id, set: { activeEventId: event.id } });
    await tx
      .update(creationDrafts)
      .set({
        payload: null,
        claimedBy: userId,
        claimedEventId: event.id,
        claimedAt: sql`now()`,
        claimedHash: fingerprint(key, data),
        expiresAt: inDays(CLAIMED_DAYS),
      })
      .where(eq(creationDrafts.id, key.id));
    return {
      status: "ok",
      eventId: event.id,
      created: true,
      same: true,
      themeReplaced: !!data.theme && theme !== data.theme,
      family: data.family,
    };
  });
}
