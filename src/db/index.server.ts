import { drizzle } from "drizzle-orm/postgres-js";
import { getTableName, sql, type AnyColumn } from "drizzle-orm";
import postgres from "postgres";
import * as schema from "../../drizzle/schema";
import * as relations from "../../drizzle/relations";

/**
 * Client Drizzle partagé, côté serveur uniquement.
 *
 * Suffixé `.server` comme les autres modules serveur du projet, et importé en
 * `await import()` depuis les handlers : c'est ce qui garantit que le pilote
 * `postgres` et la chaîne de connexion ne soient jamais tirés dans le bundle
 * client. Un import statique depuis un module que le client charge aussi
 * suffirait à les y faire entrer.
 *
 * On passe par le pooler de Supabase, en mode transaction (port 6543) :
 *
 * - `prepare: false`. Deux requêtes successives ne tombent pas forcément sur la
 *   même connexion côté serveur, donc une requête préparée sur l'une est
 *   introuvable depuis l'autre.
 * - `max_pipeline: 0`. Quand toutes les connexions sont prises, postgres.js
 *   envoie sinon les requêtes suivantes sur une connexion encore occupée. Le
 *   pooler en perd les réponses : la page attend sans fin, puis toutes celles
 *   du même serveur. À zéro, une requête attend qu'une connexion se libère.
 * - Les transactions ont leur propre groupe de connexions : `max_pipeline: 0`
 *   empêche postgres.js de leur réserver la leur. Leurs requêtes peuvent se
 *   suivre sans risque, le pooler leur garde une seule connexion jusqu'au bout.
 *
 * Singleton volontaire : en développement, le rechargement à chaud réévalue ce
 * module, et sans cache on accumulerait un groupe de connexions par rechargement.
 */
function connectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL manquant : la base de données est inaccessible. " +
        "Renseigner l’adresse du pooler (Supabase : mode transaction, port 6543).",
    );
  }
  return url;
}

type Client = ReturnType<typeof postgres>;
const globalForDb = globalThis as unknown as {
  __moninvitSql?: Client;
  __moninvitTxSql?: Client;
};

// Une fonction serveur vit le temps d'une requête : mieux vaut peu de
// connexions gardées peu longtemps qu'un groupe large et dormant.
const OPTIONS = { prepare: false, idle_timeout: 20, connect_timeout: 10 };

const client = (globalForDb.__moninvitSql ??= postgres(connectionString(), {
  ...OPTIONS,
  max: 5,
  // Lue par le pilote, absente de ses types.
  ...({ max_pipeline: 0 } as object),
}));
const txClient = (globalForDb.__moninvitTxSql ??= postgres(connectionString(), {
  ...OPTIONS,
  max: 3,
}));

const config = { schema: { ...schema, ...relations } };
const txDb = drizzle(txClient, config);

export const db = drizzle(client, config);
db.transaction = txDb.transaction.bind(txDb);

export { schema };

/**
 * Référence pleinement qualifiée d'une colonne : `"table"."colonne"`.
 *
 * À utiliser pour toute colonne de la requête **englobante** citée dans une
 * sous-requête écrite en `sql`…``. Drizzle rend les colonnes sans
 * qualification dans ces modèles : `${profiles.id}` devient `"id"`, et à
 * l'intérieur d'un `select … from events` ce `"id"` désigne alors
 * `events.id`, pas `profiles.id`. La condition compare deux colonnes de la
 * table interne et ne correspond jamais — silencieusement, en rendant zéro.
 *
 * Toutes les tables de ce schéma ont une colonne `id`, donc le piège se
 * referme à chaque fois.
 */
export function qualified(col: AnyColumn) {
  return sql.raw(`"${getTableName(col.table)}"."${col.name}"`);
}
