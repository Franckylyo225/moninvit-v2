// Server-only. Réglages des pages d'ouverture : lecture pour les pages, et
// écriture par l'administration (droits vérifiés par `requireAdminMiddleware`).

import { inArray, like, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";
import {
  dcEntry,
  dcFamiliesOf,
  dcModelsFor,
  OPENING_FAMILIES,
} from "@/components/public/opening/dc/families";
import {
  buildOpeningRules,
  formatOpeningSetting,
  isOpeningKey,
  parseOpeningSetting,
  START_OPENING_RULES,
  startSetting,
  themeOfKey,
  type OpeningRules,
  type OpeningSetting,
} from "@/lib/opening-rules";
import { THEMED_OPENING_ID, THEMED_OPENING_THEMES } from "@/components/public/opening/themed";

const { appFlags, events, priceHistory, themes } = schema;
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Db = typeof db | Tx;

/** Une ligne par ouverture changée : deux administrateurs ne s'écrasent pas. */
const PREFIX = "opening:";

async function readSaved(conn: Db = db): Promise<Map<string, OpeningSetting>> {
  const rows = await conn
    .select({ key: appFlags.key, value: appFlags.value })
    .from(appFlags)
    .where(like(appFlags.key, `${PREFIX}%`));
  const out = new Map<string, OpeningSetting>();
  for (const r of rows) {
    const s = parseOpeningSetting(r.value);
    if (s) out.set(r.key.slice(PREFIX.length), s);
  }
  return out;
}

// Lu à chaque visite d'une invitation : gardé une minute en mémoire.
const TTL = 60_000;
let cache: { at: number; rules: Promise<OpeningRules> } | null = null;

let lastGood: OpeningRules | null = null;

/**
 * Ne lève jamais. Base muette : les derniers réglages lus restent en place, à
 * défaut ceux de départ, et la visite suivante réessaie.
 */
export function readOpeningRules(): Promise<OpeningRules> {
  if (cache && Date.now() - cache.at < TTL) return cache.rules;
  const entry = {
    at: Date.now(),
    rules: readSaved()
      .then((saved) => (lastGood = buildOpeningRules(saved)))
      .catch((error) => {
        console.error("[ouvertures] réglages illisibles", error);
        if (cache === entry) cache = null;
        return lastGood ?? START_OPENING_RULES;
      }),
  };
  cache = entry;
  return entry.rules;
}

/** Tout ce que la page d'administration affiche. */
export async function readOpeningsAdmin() {
  const [saved, usage, themeRows] = await Promise.all([
    readSaved(),
    db
      .select({
        model: events.openingPageModel,
        // Une ouverture assortie se compte par thème.
        theme: sql<
          string | null
        >`case when ${events.openingPageModel} = ${THEMED_OPENING_ID} then ${events.theme} end`.as(
          "opening_theme",
        ),
        chosen: sql<number>`count(*)::int`,
        published: sql<number>`(count(*) filter (where ${events.isPublished}))::int`,
      })
      .from(events)
      .where(like(events.openingPageModel, "o__"))
      .groupBy(events.openingPageModel, sql`opening_theme`),
    db
      .select({ id: themes.id, name: themes.name, tier: themes.tier, status: themes.status })
      .from(themes)
      .where(inArray(themes.id, THEMED_OPENING_THEMES)),
  ]);
  return {
    rules: buildOpeningRules(saved),
    usage: usage.map((u) => ({
      key: u.theme != null ? `theme:${u.theme}` : (u.model ?? ""),
      chosen: u.chosen,
      published: u.published,
    })),
    themes: themeRows,
  };
}

export async function updateOpeningAdmin(
  userId: string,
  key: string,
  patch: Partial<OpeningSetting>,
) {
  if (!isOpeningKey(key)) throw new Error("Ouverture introuvable.");
  await db.transaction(async (tx) => {
    // Une modification à la fois : la règle « au moins une » lit l'ensemble.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('opening-rules'))`);
    const saved = await readSaved(tx);
    const before = saved.get(key) ?? startSetting(key);
    const next = { ...before, ...patch };
    if (next.on === before.on && next.tier === before.tier) return;

    if (before.on && !next.on && themeOfKey(key) == null) {
      const on = (id: string) => (saved.get(id) ?? startSetting(id)).on;
      const alone = dcFamiliesOf(key).find(
        (f) => !dcModelsFor(f).some((m) => m.id !== key && on(m.id)),
      );
      if (alone) {
        throw new Error(
          `C'est la dernière ouverture proposée pour « ${OPENING_FAMILIES[alone] ?? alone} ». Activez-en une autre d'abord.`,
        );
      }
    }

    const value = formatOpeningSetting(next);
    await tx
      .insert(appFlags)
      .values({ key: PREFIX + key, value })
      .onConflictDoUpdate({ target: appFlags.key, set: { value, updatedAt: sql`now()` } });
    if (next.tier !== before.tier) {
      const theme = themeOfKey(key);
      const name = theme ? `assortie au thème ${theme}` : (dcEntry(key)?.label ?? key);
      await tx.insert(priceHistory).values({
        changedBy: userId,
        summary: `Ouverture « ${name} » : offre ${before.tier} → ${next.tier}`,
      });
    }
  });
  cache = null;
  return { ok: true };
}
