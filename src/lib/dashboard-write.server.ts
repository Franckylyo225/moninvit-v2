// Écritures de l'espace connecté, sur Neon via Drizzle.
//
// Server-only : lit DATABASE_URL par le client partagé.
//
// ------------------------------------------------------------------
// AUTORISATION — ce qui remplace les policies RLS de Supabase
//
// Une écriture est plus dangereuse qu'une lecture : une lecture mal bornée
// montre les données d'autrui, une écriture mal bornée les détruit. Toutes les
// fonctions de ce fichier suivent donc la même discipline.
//
// 1. `userId` vient du middleware d'authentification. Jamais d'un paramètre.
//
// 2. Tout identifiant venu du navigateur — mariage, cérémonie, invité, étape,
//    message — est considéré comme arbitraire. Aucune écriture ne se contente
//    de `where id = $1` : la clause porte toujours, en plus, l'appartenance,
//    sous la forme `event_id in (select id from events where owner_id =
//    $userId)`. Une seule instruction, donc aucun intervalle entre la
//    vérification et l'écriture.
//
// 3. Chaque écriture rend ce qu'elle a réellement touché (`returning`). Une
//    mise à jour qui ne touche rien n'est pas un succès silencieux : l'appelant
//    sait distinguer « fait » de « pas à vous ».
//
// 4. Les colonnes modifiables sont filtrées contre le schéma. Un patch venu du
//    navigateur ne peut pas réécrire `owner_id` ni `id` — sans quoi il
//    suffirait d'un patch bien choisi pour s'attribuer le mariage d'un autre.
// ------------------------------------------------------------------

import { and, eq, inArray, isNull, sql, getTableColumns } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { db, schema } from "@/db/index.server";
import type { Json, Row } from "@/lib/dashboard.server";
import { pageFamily, themeFamiliesFor } from "@/lib/event-family";
import { followedRsvpDeadline } from "@/lib/creation-fields";

const {
  events,
  ceremonies,
  guests,
  storySteps,
  guestbookMessages,
  rsvps,
  notifications,
  profiles,
  themes,
} = schema;

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** "AAAA-MM-JJ", ou null pour une date vide. */
const day = (v: unknown): string | null =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null;

/**
 * La date principale de la page a changé : les étapes prévues ce jour-là la
 * suivent (une dot la veille garde sa date). Sans aucune date avant, la seule
 * étape du programme, si elle n'a pas de date, prend la nouvelle. Même règle
 * que `followMainDateInList` (aperçu de l'éditeur).
 *
 * Rend la date que la page affichait avant.
 */
async function followMainDate(
  tx: Tx,
  eventId: string,
  saved: string | null,
  after: string | null,
): Promise<string | null> {
  // Sans date enregistrée, la page affiche celle de la première étape datée
  // (voir `mainDate`) : c'est elle qui change.
  let before = saved;
  if (!before) {
    const [first] = await tx
      .select({ date: ceremonies.date })
      .from(ceremonies)
      .where(
        and(
          eq(ceremonies.eventId, eventId),
          eq(ceremonies.status, "publiée"),
          sql`${ceremonies.date} is not null`,
        ),
      )
      .orderBy(ceremonies.date)
      .limit(1);
    before = day(first?.date);
  }
  if (before === after) return before;
  if (before) {
    await tx
      .update(ceremonies)
      .set({ date: after } as never)
      .where(and(eq(ceremonies.eventId, eventId), eq(ceremonies.date, before)));
    return before;
  }
  if (!after) return before;
  const rows = await tx
    .select({ id: ceremonies.id, date: ceremonies.date })
    .from(ceremonies)
    .where(eq(ceremonies.eventId, eventId))
    .limit(2);
  if (rows.length === 1 && !rows[0].date) {
    await tx
      .update(ceremonies)
      .set({ date: after } as never)
      .where(and(eq(ceremonies.id, rows[0].id), eq(ceremonies.eventId, eventId)));
  }
  return before;
}

const todayUtc = () => new Date().toISOString().slice(0, 10);

/** Les dates des étapes annoncées aux invités (jamais un brouillon). */
async function publishedDates(tx: Tx, eventId: string) {
  const rows = await tx
    .select({ id: ceremonies.id, date: ceremonies.date })
    .from(ceremonies)
    .where(and(eq(ceremonies.eventId, eventId), eq(ceremonies.status, "publiée")));
  return new Map(rows.map((r) => [r.id, day(r.date)]));
}

/**
 * Une étape a été créée ou modifiée. Seules les étapes publiées comptent :
 * - la page a une date : elle suit l'étape si c'était la seule de ce jour-là ;
 * - la page n'en a pas : la toute première date annoncée devient la sienne.
 * Une date effacée ne vide jamais la date de la page.
 *
 * Rend la date de la page après ce calcul et, quand elle a bougé, la date limite
 * de réponse qui la suit.
 */
async function mainDateFollowsStep(
  tx: Tx,
  eventId: string,
  stepId: string,
  eventDate: string | null,
  before: Map<string, string | null>,
): Promise<{ eventDate: string | null; rsvpDeadline?: string | null }> {
  const after = (await publishedDates(tx, eventId)).get(stepId);
  if (!after) return { eventDate };
  const others = [...before].filter(([id, d]) => id !== stepId && d);
  const old = before.get(stepId) ?? null;
  const follows = eventDate
    ? old === eventDate && old !== after && !others.some(([, d]) => d === eventDate)
    : !old && others.length === 0;
  if (!follows) return { eventDate };
  const [cur] = await tx
    .select({ deadline: events.rsvpDeadline })
    .from(events)
    .where(eq(events.id, eventId))
    .limit(1);
  const rsvpDeadline =
    followedRsvpDeadline(
      { deadline: day(cur?.deadline), saved: eventDate, shown: eventDate },
      after,
      todayUtc(),
    ) || null;
  await tx
    .update(events)
    .set({ eventDate: after, rsvpDeadline } as never)
    .where(eq(events.id, eventId));
  return { eventDate: after, rsvpDeadline };
}

/** Les mariages de l'utilisateur, comme sous-requête réutilisable. */
const ownedWeddings = (userId: string) =>
  db.select({ id: events.id }).from(events).where(eq(events.ownerId, userId));

/**
 * Traduit un patch nommé comme en base vers les propriétés du schéma Drizzle,
 * en n'y gardant que des colonnes réelles et modifiables.
 *
 * Les colonnes interdites sont celles qui disent *à qui* appartient la ligne et
 * *quelle* ligne c'est. Les laisser passer donnerait à un patch le pouvoir de
 * réattribuer un mariage.
 */
function sanitizePatch(
  table: PgTable,
  patch: Record<string, Json>,
  interdites: string[] = ["id", "owner_id", "created_at", "updated_at"],
): Record<string, unknown> {
  const colonnes = getTableColumns(table) as Record<string, { name: string }>;
  // Index par nom de colonne en base → nom de propriété Drizzle.
  const parNomBase = new Map<string, string>();
  for (const [prop, col] of Object.entries(colonnes)) parNomBase.set(col.name, prop);

  const out: Record<string, unknown> = {};
  for (const [cle, valeur] of Object.entries(patch)) {
    if (interdites.includes(cle)) continue;
    const prop = parNomBase.get(cle);
    if (!prop) continue; // colonne inconnue : ignorée, pas une erreur
    out[prop] = valeur;
  }
  return out;
}

/** Ce que rend une écriture : ce qu'elle a touché, et rien d'inventé. */
export interface WriteResult {
  ok: boolean;
  /** Nombre de lignes réellement écrites. 0 veut dire « pas à vous », ou « plus là ». */
  affected: number;
}

const resultat = (n: number): WriteResult => ({ ok: n > 0, affected: n });
/** Rien à écrire (champs inconnus ou protégés) : ce n'est pas un échec. */
const rienAEcrire = (): WriteResult => ({ ok: true, affected: 0 });

/* ================================================================ mariages === */

/**
 * Modifie un mariage de l'utilisateur.
 *
 * Sert à tout ce que l'éditeur enregistre : l'autosave des champs du couple,
 * l'étape d'onboarding, la dépublication. La publication n'y passe plus : elle
 * dépend de l'offre, voir `offers.server.ts`. Le patch est filtré
 * contre le schéma, donc une colonne inventée est ignorée plutôt que de faire
 * échouer tout l'enregistrement.
 */
/**
 * Colonnes qu'aucun patch venu du navigateur ne peut écrire, en plus de
 * l'identité de la ligne.
 *
 * Ce sont les droits achetés et l'état de publication. Ils ne bougent que par
 * le serveur : la confirmation d'un paiement, un code d'accès, ou
 * `publishEventNow`, qui vérifie l'offre avant de mettre en ligne. Les laisser
 * passer ici rendrait le paiement facultatif.
 *
 * Elles sont ignorées, pas refusées : l'autosave de l'éditeur renvoie l'état
 * complet de l'événement, publication comprise, et ne doit pas échouer pour
 * autant.
 */
/** Propriétés Drizzle des sections réservées à Premium (entreprise). */
const SECTIONS_ENTREPRISE = ["speakers", "perks", "partners"] as const;

const COLONNES_SERVEUR = [
  "id",
  "owner_id",
  "created_at",
  "updated_at",
  "tier",
  "price_paid",
  "price_grid_snapshot",
  "online_until",
  "is_published",
  "published_at",
  "is_locked",
  "paywall_reached_at",
  "slug",
];

export async function updateOwnWedding(
  userId: string,
  eventId: string,
  patch: Record<string, Json>,
) {
  const values = sanitizePatch(events, patch, COLONNES_SERVEUR);
  // Rien d'inscriptible : un succès seulement si l'événement est bien à lui.
  const rienSiAVous = async () => {
    const [own] = await db
      .select({ id: events.id })
      .from(events)
      .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
      .limit(1);
    return own ? rienAEcrire() : resultat(0);
  };
  // Seule exception : retirer sa page de la ligne. Les droits achetés restent
  // sur l'événement, la remise en ligne repasse par le serveur.
  if (patch.is_published === false) values.isPublished = false;
  if (!Object.keys(values).length) return rienSiAVous();
  // La famille fixe la grille de prix. Une fois une offre acquise, en changer
  // reviendrait à payer le prix d'une famille et publier dans une autre.
  if ("family" in values) {
    const [row] = await db
      .select({ tier: events.tier, family: events.family })
      .from(events)
      .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
      .limit(1);
    if (row?.tier) {
      // Rien n'est écrit : le reste du patch (noms vidés, étape) va avec le type.
      if (values.family !== row.family) return resultat(0);
      delete values.family;
    }
    if (!Object.keys(values).length) return rienSiAVous();
  }
  // Intervenants, avantages et partenaires : réservés aux événements
  // d'entreprise Premium. Le refus est ici, pas seulement dans l'interface.
  const touchesEntreprise = SECTIONS_ENTREPRISE.some((k) => k in values);
  if (touchesEntreprise) {
    const [row] = await db
      .select({ tier: events.tier, family: events.family })
      .from(events)
      .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
      .limit(1);
    if (!row) return resultat(0);
    if (row.family !== "entreprise" || row.tier !== "premium") {
      throw new Error(
        "Les intervenants, avantages et partenaires sont inclus dans l'offre Premium des événements d'entreprise.",
      );
    }
  }
  if (!(await wizardStepHolds(userId, eventId, values))) return resultat(0);
  // `updated_at` était entretenu par un déclencheur sur Supabase ; il n'existe
  // pas sur Neon, donc on le pose ici.
  values.updatedAt = sql`now()`;
  const own = and(
    eq(events.id, eventId),
    eq(events.ownerId, userId),
    // Un wizard resté ouvert dans un autre onglet ne réécrit pas une page en ligne.
    "onboardingStep" in values ? eq(events.isPublished, false) : undefined,
    // Ni un type changé pendant qu'une offre s'active.
    "family" in values ? isNull(events.tier) : undefined,
  );
  // La date principale change : les étapes de ce jour-là et la date limite de
  // réponse la suivent, dans la même transaction.
  if ("eventDate" in values) {
    return db.transaction(async (tx) => {
      const [cur] = await tx
        .select({ d: events.eventDate, deadline: events.rsvpDeadline })
        .from(events)
        .where(own)
        .for("update")
        .limit(1);
      if (!cur) return resultat(0);
      const saved = day(cur.d);
      const after = day(values.eventDate);
      const shown = await followMainDate(tx, eventId, saved, after);
      // Une date limite envoyée avec la date est celle que l'organisateur a choisie.
      if (!("rsvpDeadline" in values)) {
        values.rsvpDeadline =
          followedRsvpDeadline(
            { deadline: day(cur.deadline), saved, shown },
            after ?? "",
            todayUtc(),
          ) || null;
      }
      const rows = await tx
        .update(events)
        .set(values as never)
        .where(own)
        .returning({ id: events.id });
      return resultat(rows.length);
    });
  }
  const rows = await db
    .update(events)
    .set(values as never)
    .where(own)
    .returning({ id: events.id });
  return resultat(rows.length);
}

/**
 * Une réponse du wizard envoyée d'un onglet resté en arrière : le type a pu
 * changer et les noms s'effacer entre-temps, ou le thème quitter le catalogue.
 */
async function wizardStepHolds(
  userId: string,
  eventId: string,
  values: Record<string, unknown>,
): Promise<boolean> {
  const step = Number(values.onboardingStep ?? 0);
  if (step < 2) return true;
  const [e] = await db
    .select({ family: events.family, p1: events.partner1Name, p2: events.partner2Name })
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
    .limit(1);
  if (!e) return false;
  if (!("partner1Name" in values) && !e.p1.trim()) return false;
  if (typeof values.theme !== "string") return true;
  const [t] = await db
    .select({ families: themes.families })
    .from(themes)
    .where(and(eq(themes.id, values.theme), eq(themes.status, "published")))
    .limit(1);
  if (!t) return false;
  const family = pageFamily({
    family: String(values.family ?? e.family),
    theme: values.theme,
    partner1Name: String(values.partner1Name ?? e.p1),
    partner2Name: String(values.partner2Name ?? e.p2),
  });
  const fits: string[] = themeFamiliesFor(family);
  return !t.families?.length || t.families.some((f) => fits.includes(f));
}

/** Ce que l'écran « Quand et où ? » a le droit d'écrire, et rien d'autre. */
const DATE_FIELDS = ["event_date", "rsvp_deadline", "city", "onboarding_step"];
const DATE_STEP_FIELDS = [
  "type",
  "label",
  "name",
  "public_slug",
  "date",
  "time_start",
  "venue",
  "color",
  "status",
];
const only = (patch: Record<string, Json>, keys: string[]) =>
  Object.fromEntries(Object.entries(patch).filter(([k]) => keys.includes(k)));

/**
 * L'écran « Quand et où ? » du wizard : la date de la page, sa première étape et
 * l'avancement, ensemble ou pas du tout. Un essai interrompu ne laisse donc ni
 * étape en double, ni date limite d'une ancienne date.
 */
export async function saveOwnDateStep(
  userId: string,
  eventId: string,
  patch: Record<string, Json>,
  // `alone` : l'écran ne connaissait encore aucune étape.
  step: { id: string; alone: boolean; row: Record<string, Json> } | null,
) {
  const values = sanitizePatch(events, only(patch, DATE_FIELDS), COLONNES_SERVEUR);
  return db.transaction(async (tx) => {
    const [cur] = await tx
      .select({ d: events.eventDate, published: events.isPublished, p1: events.partner1Name })
      .from(events)
      .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
      .for("update")
      .limit(1);
    // Sans nom, le type vient de changer dans un autre onglet.
    if (!cur || cur.published || !cur.p1.trim()) return { ok: false, ceremonies: [] as Row[] };
    // Les autres étapes du même jour suivent la date de la page.
    const after = day(values.eventDate);
    if (day(cur.d) !== after) await followMainDate(tx, eventId, day(cur.d), after);
    if (step) {
      const row = sanitizePatch(ceremonies, only(step.row, DATE_STEP_FIELDS));
      const list = await tx
        .select({ id: ceremonies.id })
        .from(ceremonies)
        .where(eq(ceremonies.eventId, eventId));
      // Un autre onglet vient de créer la première étape : on complète la sienne.
      const twin = step.alone && list.length === 1 && list[0].id !== step.id ? list[0].id : null;
      if (twin || list.some((c) => c.id === step.id))
        await tx
          .update(ceremonies)
          .set(
            (twin ? { date: row.date, timeStart: row.timeStart, venue: row.venue } : row) as never,
          )
          .where(and(eq(ceremonies.id, twin ?? step.id), eq(ceremonies.eventId, eventId)));
      else
        await tx
          .insert(ceremonies)
          .values({ ...row, id: step.id, eventId, sortOrder: list.length } as never);
    }
    await tx
      .update(events)
      .set({ ...values, updatedAt: sql`now()` } as never)
      .where(eq(events.id, eventId));
    const list = await tx.select().from(ceremonies).where(eq(ceremonies.eventId, eventId));
    return { ok: true, ceremonies: list.map((c) => toSnake(c)) };
  });
}

/**
 * Les valeurs qu'un événement neuf peut recevoir du navigateur : jamais son
 * propriétaire, son offre, son lien ni sa publication.
 */
export function newEventValues(defaults: Record<string, Json>): Record<string, unknown> {
  const values = sanitizePatch(events, defaults, COLONNES_SERVEUR);
  // Un événement neuf n'a aucune offre : rien de Premium à l'écriture.
  for (const k of SECTIONS_ENTREPRISE) delete values[k];
  // Les invités peuvent répondre dès la mise en ligne, sauf si l'organisateur
  // ferme les réponses ensuite.
  return { ...values, rsvpEnabled: true, rsvpEverEnabled: true };
}

/** Crée un mariage vide pour l'utilisateur, et le rend actif. */
export async function createOwnWedding(userId: string, defaults: Record<string, Json>) {
  const values = newEventValues(defaults);
  const [created] = await db
    .insert(events)
    .values({ ...values, ownerId: userId } as never)
    .returning();
  await setActiveWedding(userId, created.id);
  return { wedding: toSnake(created) };
}

/**
 * Supprime un mariage de l'utilisateur.
 *
 * Un mariage publié n'est pas supprimable : la règle existait côté interface,
 * elle est reposée ici, parce qu'une règle qui ne vit que dans le navigateur
 * n'en est pas une.
 */
export async function deleteOwnWedding(userId: string, eventId: string) {
  const rows = await db
    .delete(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId), eq(events.isPublished, false)))
    .returning({ id: events.id });
  return resultat(rows.length);
}

/** Désigne le mariage actif de l'utilisateur. */
export async function setActiveWedding(userId: string, eventId: string | null) {
  // Un mariage actif qui n'est pas le sien n'a pas de sens : on l'écarte avant
  // de l'écrire plutôt que d'écrire une incohérence que la lecture corrigera.
  let cible = eventId;
  if (cible) {
    const [owned] = await db
      .select({ id: events.id })
      .from(events)
      .where(and(eq(events.id, cible), eq(events.ownerId, userId)))
      .limit(1);
    if (!owned) cible = null;
  }
  await db
    .insert(profiles)
    .values({ id: userId, activeEventId: cible } as never)
    .onConflictDoUpdate({ target: profiles.id, set: { activeEventId: cible } });
  return { activeEventId: cible };
}

/** Les colonnes qu'une copie d'événement ne doit pas reprendre. */
const NON_COPIABLES = [
  "id",
  "created_at",
  "updated_at",
  "slug",
  "is_published",
  "published_at",
  "is_locked",
  "paywall_reached_at",
  "event_date",
  // Sans date, la date limite de l'original n'a plus de sens.
  "rsvp_deadline",
  // Les droits se paient par événement : une copie repart sans offre.
  "tier",
  "price_paid",
  "price_grid_snapshot",
  "online_until",
];

/**
 * Duplique un événement de l'utilisateur, avec ses cérémonies et sa frise.
 *
 * Tout se passe dans une transaction : une copie à moitié faite — le mariage
 * sans ses cérémonies — serait pire que pas de copie du tout.
 */
export async function duplicateOwnWedding(userId: string, eventId: string) {
  return db.transaction(async (tx) => {
    const [source] = await tx
      .select()
      .from(events)
      .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
      .limit(1);
    if (!source) return { wedding: null };

    const copie: Record<string, unknown> = { ...source };
    for (const nom of NON_COPIABLES) {
      delete copie[nom.replace(/_([a-z0-9])/g, (_m, c: string) => c.toUpperCase())];
    }
    copie.ownerId = userId;
    copie.isPublished = false;
    copie.isLocked = false;
    copie.eventDate = null;
    copie.onboardingStep = 4;

    const [created] = await tx
      .insert(events)
      .values(copie as never)
      .returning();

    const srcCeremonies = await tx
      .select()
      .from(ceremonies)
      .where(eq(ceremonies.eventId, eventId))
      .orderBy(ceremonies.sortOrder);
    if (srcCeremonies.length) {
      await tx.insert(ceremonies).values(
        srcCeremonies.map((c) => {
          const r: Record<string, unknown> = { ...c };
          delete r.id;
          delete r.createdAt;
          delete r.publicSlug;
          r.eventId = created.id;
          r.date = null;
          return r;
        }) as never,
      );
    }

    const srcStory = await tx
      .select()
      .from(storySteps)
      .where(eq(storySteps.eventId, eventId))
      .orderBy(storySteps.sortOrder);
    if (srcStory.length) {
      await tx.insert(storySteps).values(
        srcStory.map((s) => {
          const r: Record<string, unknown> = { ...s };
          delete r.id;
          delete r.createdAt;
          delete r.updatedAt;
          r.eventId = created.id;
          return r;
        }) as never,
      );
    }

    return { wedding: toSnake(created) };
  });
}

/* ============================================================== cérémonies === */

export async function createOwnCeremony(
  userId: string,
  eventId: string,
  row: Record<string, Json>,
) {
  const values = sanitizePatch(ceremonies, row, ["created_at"]);
  return db.transaction(async (tx) => {
    const [owned] = await tx
      .select({ id: events.id, eventDate: events.eventDate })
      .from(events)
      .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
      .for("update")
      .limit(1);
    if (!owned) return { ceremony: null };
    const before = await publishedDates(tx, eventId);
    const [created] = await tx
      .insert(ceremonies)
      .values({ ...values, eventId } as never)
      .returning();
    const moved = await mainDateFollowsStep(tx, eventId, created.id, day(owned.eventDate), before);
    return { ceremony: toSnake(created), ...moved };
  });
}

export async function updateOwnCeremony(
  userId: string,
  ceremonyId: string,
  patch: Record<string, Json>,
): Promise<WriteResult & { eventDate?: string | null; rsvpDeadline?: string | null }> {
  const values = sanitizePatch(ceremonies, patch, ["id", "event_id", "created_at"]);
  if (!Object.keys(values).length) return resultat(0);
  if ("date" in values || "status" in values) {
    return db.transaction(async (tx) => {
      const [step] = await tx
        .select({ eventId: ceremonies.eventId })
        .from(ceremonies)
        .where(eq(ceremonies.id, ceremonyId))
        .limit(1);
      if (!step) return resultat(0);
      // L'événement d'abord, puis ses étapes : le même ordre de verrous que
      // le changement de date de la page, pour que deux écritures simultanées
      // s'attendent au lieu de se bloquer.
      const [owned] = await tx
        .select({ eventDate: events.eventDate })
        .from(events)
        .where(and(eq(events.id, step.eventId), eq(events.ownerId, userId)))
        .for("update")
        .limit(1);
      if (!owned) return resultat(0);
      const before = await publishedDates(tx, step.eventId);
      const rows = await tx
        .update(ceremonies)
        .set(values as never)
        .where(and(eq(ceremonies.id, ceremonyId), eq(ceremonies.eventId, step.eventId)))
        .returning({ id: ceremonies.id });
      const moved = await mainDateFollowsStep(
        tx,
        step.eventId,
        ceremonyId,
        day(owned.eventDate),
        before,
      );
      return { ...resultat(rows.length), ...moved };
    });
  }
  const rows = await db
    .update(ceremonies)
    .set(values as never)
    .where(and(eq(ceremonies.id, ceremonyId), inArray(ceremonies.eventId, ownedWeddings(userId))))
    .returning({ id: ceremonies.id });
  return resultat(rows.length);
}

/**
 * Supprime une cérémonie et la retire des fiches invités.
 *
 * `guests.ceremony_ids` et `guests.rsvps` dupliquent l'information : sans ce
 * nettoyage, une cérémonie supprimée réapparaît au rechargement. L'ancien code
 * le faisait depuis le navigateur, invité par invité ; ici c'est une
 * transaction, et le travail est fait en base.
 */
export async function deleteOwnCeremony(userId: string, ceremonyId: string) {
  return db.transaction(async (tx) => {
    const [cer] = await tx
      .select({ id: ceremonies.id, eventId: ceremonies.eventId })
      .from(ceremonies)
      .innerJoin(events, eq(events.id, ceremonies.eventId))
      .where(and(eq(ceremonies.id, ceremonyId), eq(events.ownerId, userId)))
      .limit(1);
    if (!cer) return resultat(0);

    await tx.delete(ceremonies).where(eq(ceremonies.id, ceremonyId));

    await tx
      .update(guests)
      .set({
        ceremonyIds: sql`array_remove(${guests.ceremonyIds}, ${ceremonyId}::uuid)`,
        rsvps: sql`coalesce((
          select jsonb_agg(entree)
            from jsonb_array_elements(${guests.rsvps}) as entree
           where entree->>'ceremonyId' <> ${ceremonyId}
        ), '[]'::jsonb)`,
      })
      .where(eq(guests.eventId, cer.eventId));

    return resultat(1);
  });
}

/* ================================================================= invités === */

/**
 * Ajoute des invités à un mariage de l'utilisateur.
 *
 * Rend les identifiants et les jetons d'invitation créés : le jeton est produit
 * par le défaut de la colonne, donc seul le serveur le connaît, et l'interface
 * en a besoin pour proposer le lien personnel.
 */
export async function createOwnGuests(
  userId: string,
  eventId: string,
  rows: Record<string, Json>[],
) {
  if (!rows.length) return { guests: [] as Row[] };
  const [owned] = await db
    .select({ id: events.id })
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
    .limit(1);
  if (!owned) return { guests: [] as Row[] };

  const values = rows.map((r) => ({
    ...sanitizePatch(guests, r, ["created_at", "invite_token"]),
    eventId,
  }));
  const created = await db
    .insert(guests)
    .values(values as never)
    .returning();
  return { guests: created.map(toSnake) };
}

export async function updateOwnGuest(userId: string, guestId: string, patch: Record<string, Json>) {
  const values = sanitizePatch(guests, patch, ["id", "event_id", "created_at", "invite_token"]);
  if (!Object.keys(values).length) return resultat(0);
  const rows = await db
    .update(guests)
    .set(values as never)
    .where(and(eq(guests.id, guestId), inArray(guests.eventId, ownedWeddings(userId))))
    .returning({ id: guests.id });
  return resultat(rows.length);
}

export async function deleteOwnGuest(userId: string, guestId: string) {
  const rows = await db
    .delete(guests)
    .where(and(eq(guests.id, guestId), inArray(guests.eventId, ownedWeddings(userId))))
    .returning({ id: guests.id });
  return resultat(rows.length);
}

/* ========================================================== frise (histoire) === */

export async function createOwnStoryStep(userId: string, eventId: string, sortOrder: number) {
  const [owned] = await db
    .select({ id: events.id })
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, userId)))
    .limit(1);
  if (!owned) return { step: null };
  // Le rang suit le dernier existant : après une suppression, le nombre
  // d'étapes ne donne plus un rang libre.
  void sortOrder;
  const [created] = await db
    .insert(storySteps)
    .values({
      eventId,
      title: "",
      sortOrder: sql`(select coalesce(max(${storySteps.sortOrder}), -1) + 1 from ${storySteps} where ${storySteps.eventId} = ${eventId})`,
    } as never)
    .returning({ id: storySteps.id });
  return { step: { id: created.id } };
}

export async function updateOwnStoryStep(
  userId: string,
  stepId: string,
  patch: Record<string, Json>,
) {
  const values = sanitizePatch(storySteps, patch, ["id", "event_id", "created_at"]);
  if (!Object.keys(values).length) {
    const [own] = await db
      .select({ id: storySteps.id })
      .from(storySteps)
      .where(and(eq(storySteps.id, stepId), inArray(storySteps.eventId, ownedWeddings(userId))))
      .limit(1);
    return own ? rienAEcrire() : resultat(0);
  }
  const rows = await db
    .update(storySteps)
    .set(values as never)
    .where(and(eq(storySteps.id, stepId), inArray(storySteps.eventId, ownedWeddings(userId))))
    .returning({ id: storySteps.id });
  return resultat(rows.length);
}

export async function deleteOwnStoryStep(userId: string, stepId: string) {
  const rows = await db
    .delete(storySteps)
    .where(and(eq(storySteps.id, stepId), inArray(storySteps.eventId, ownedWeddings(userId))))
    .returning({ id: storySteps.id });
  return resultat(rows.length);
}

/**
 * Réordonne la frise d'un mariage.
 *
 * L'ordre arrive comme une liste d'identifiants ; la position de chacun dans la
 * liste devient son `sort_order`. En une transaction, pour qu'un échec à
 * mi-parcours ne laisse pas deux étapes au même rang.
 */
export async function reorderOwnStorySteps(userId: string, stepIds: string[]) {
  if (!stepIds.length) return resultat(0);
  if (new Set(stepIds).size !== stepIds.length) {
    throw new Error("La frise a changé entre-temps. Rechargez la page.");
  }
  return db.transaction(async (tx) => {
    // La liste doit être exactement la frise d'un seul événement à lui : ni
    // une partie, ni des étapes d'un autre.
    const [first] = await tx
      .select({ eventId: storySteps.eventId })
      .from(storySteps)
      .where(and(eq(storySteps.id, stepIds[0]), inArray(storySteps.eventId, ownedWeddings(userId))))
      .limit(1);
    if (!first) throw new Error("La frise a changé entre-temps. Rechargez la page.");
    const all = await tx
      .select({ id: storySteps.id })
      .from(storySteps)
      .where(eq(storySteps.eventId, first.eventId));
    const wanted = new Set(stepIds);
    if (all.length !== wanted.size || all.some((r) => !wanted.has(r.id))) {
      throw new Error("La frise a changé entre-temps. Rechargez la page.");
    }
    let n = 0;
    for (const [index, id] of stepIds.entries()) {
      const rows = await tx
        .update(storySteps)
        .set({ sortOrder: index })
        .where(and(eq(storySteps.id, id), inArray(storySteps.eventId, ownedWeddings(userId))))
        .returning({ id: storySteps.id });
      n += rows.length;
    }
    // Une étape absente ou d'un autre compte : tout est annulé, l'ordre reste
    // celui d'avant plutôt qu'un ordre à moitié appliqué.
    if (n !== stepIds.length) throw new Error("La frise a changé entre-temps. Rechargez la page.");
    return resultat(n);
  });
}

/* ====================================================== modération livre d'or === */

async function updateOwnGuestbook(
  userId: string,
  messageId: string,
  values: Record<string, unknown>,
) {
  const rows = await db
    .update(guestbookMessages)
    .set(values as never)
    .where(
      and(
        eq(guestbookMessages.id, messageId),
        inArray(guestbookMessages.eventId, ownedWeddings(userId)),
      ),
    )
    .returning({ id: guestbookMessages.id });
  return resultat(rows.length);
}

export const setOwnGuestbookFavorite = (userId: string, messageId: string, isFavorite: boolean) =>
  updateOwnGuestbook(userId, messageId, { isFavorite });

/**
 * Approuve ou désapprouve un message.
 *
 * La colonne `is_approved` existe depuis l'origine et la lecture publique la
 * respecte, mais rien dans l'application ne permettait d'y toucher. La voici
 * utilisable côté serveur ; il reste à l'exposer dans l'interface.
 */
export const setOwnGuestbookApproved = (userId: string, messageId: string, isApproved: boolean) =>
  updateOwnGuestbook(userId, messageId, { isApproved });

export async function deleteOwnGuestbookMessage(userId: string, messageId: string) {
  const rows = await db
    .delete(guestbookMessages)
    .where(
      and(
        eq(guestbookMessages.id, messageId),
        inArray(guestbookMessages.eventId, ownedWeddings(userId)),
      ),
    )
    .returning({ id: guestbookMessages.id });
  return resultat(rows.length);
}

/* ================================================================ réponses === */

/**
 * Supprime des réponses reçues par un mariage de l'utilisateur.
 *
 * Sans `rsvpIds`, toutes celles du mariage. Le `event_id` est posé dans les
 * deux cas : une liste d'identifiants venue du navigateur ne doit pas pouvoir
 * désigner les réponses d'un autre couple.
 */
export async function deleteOwnRsvps(userId: string, eventId: string, rsvpIds?: string[]) {
  const appartenance = and(
    eq(rsvps.eventId, eventId),
    inArray(rsvps.eventId, ownedWeddings(userId)),
  );
  const where = rsvpIds?.length ? and(appartenance, inArray(rsvps.id, rsvpIds)) : appartenance;
  const rows = await db.delete(rsvps).where(where).returning({ id: rsvps.id });
  return resultat(rows.length);
}

/* =========================================================== notifications === */

/**
 * Marque des notifications de l'utilisateur comme lues.
 *
 * Sans `ids`, toutes ses non lues ; avec `type`, seulement celles de ce type.
 * Le filtre sur `user_id` est présent dans tous les cas — l'ancien code
 * marquait par identifiant seul, et s'en remettait à la RLS.
 */
export async function markOwnNotificationsRead(
  userId: string,
  options: { ids?: string[]; type?: string } = {},
) {
  const clauses = [eq(notifications.userId, userId), isNull(notifications.readAt)];
  if (options.ids?.length) clauses.push(inArray(notifications.id, options.ids));
  if (options.type) clauses.push(eq(notifications.type, options.type));
  const rows = await db
    .update(notifications)
    .set({ readAt: sql`now()` })
    .where(and(...clauses))
    .returning({ id: notifications.id });
  return resultat(rows.length);
}

/* ================================================================== profil === */

export async function updateOwnProfile(userId: string, patch: Record<string, Json>) {
  const values = sanitizePatch(profiles, patch, ["id", "created_at", "updated_at"]);
  if (!Object.keys(values).length) return resultat(0);
  const rows = await db
    .update(profiles)
    .set(values as never)
    .where(eq(profiles.id, userId))
    .returning({ id: profiles.id });
  return resultat(rows.length);
}

/* ---------------------------------------------------------------- utilitaire --- */

function toSnake(row: Record<string, unknown>): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    out[k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase())] = v as Json;
  }
  return out;
}
