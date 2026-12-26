// Server-only. Interrupteur de la création sans compte, côté administration.
// Les droits sont vérifiés par `requireAdminMiddleware`, posé sur les fonctions.

import { and, count, eq, gt, isNotNull, isNull, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";
import { readCreationMode, type CreationMode } from "@/lib/creation.server";

const { appFlags, creationDrafts } = schema;
const FLAG = "creation_sans_compte";

export async function readCreationSwitch() {
  // La variable d'environnement ferme le parcours quoi que dise la base.
  const forcedOff = process.env.CREATION_SANS_COMPTE === "off";
  const mode = await readCreationMode();
  try {
    const [[flag], [saved], [waiting]] = await Promise.all([
      db.select({ at: appFlags.updatedAt }).from(appFlags).where(eq(appFlags.key, FLAG)).limit(1),
      db
        .select({ n: count() })
        .from(creationDrafts)
        .where(
          and(
            isNotNull(creationDrafts.claimedAt),
            gt(creationDrafts.claimedAt, sql`now() - interval '7 days'`),
          ),
        ),
      db
        .select({ n: count() })
        .from(creationDrafts)
        .where(and(isNull(creationDrafts.claimedBy), gt(creationDrafts.expiresAt, sql`now()`))),
    ]);
    return {
      ready: true,
      forcedOff,
      mode,
      changedAt: flag?.at ?? null,
      saved: saved.n,
      waiting: waiting.n,
    };
  } catch (error) {
    // Tables absentes tant que la migration 0012 n'est pas appliquée.
    console.error("[creation] réglage illisible", error);
    return { ready: false, forcedOff, mode, changedAt: null, saved: 0, waiting: 0 };
  }
}

export async function writeCreationSwitch(mode: CreationMode) {
  await db
    .insert(appFlags)
    .values({ key: FLAG, value: mode })
    .onConflictDoUpdate({ target: appFlags.key, set: { value: mode, updatedAt: sql`now()` } });
  return { ok: true, mode };
}
