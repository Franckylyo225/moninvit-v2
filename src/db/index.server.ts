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
 * Deux réglages comptent, et pour la même raison — on passe par le pooler de
 * Neon, en mode transaction :
 *
 * - `DATABASE_URL`, la variante *pooled*. Les migrations et les chargements de
 *   masse veulent la connexion directe, mais une application web veut
 *   l'inverse : le pooler encaisse les ouvertures et fermetures rapides que
 *   provoque une fonction serveur.
 * - `prepare: false`. En mode transaction, deux requêtes successives ne
 *   tombent pas forcément sur la même connexion côté serveur, donc une requête
 *   préparée sur l'une est introuvable depuis l'autre.
 *
 * Singleton volontaire : en développement, le rechargement à chaud réévalue ce
 * module, et sans cache on accumulerait un pool de connexions par rechargement
 * jusqu'à épuiser le quota de Neon.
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

const globalForDb = globalThis as unknown as {
  __moninvitSql?: ReturnType<typeof postgres>;
};

function client() {
  if (!globalForDb.__moninvitSql) {
    globalForDb.__moninvitSql = postgres(connectionString(), {
      prepare: false,
      // Une fonction serveur vit le temps d'une requête : mieux vaut peu de
      // connexions gardées peu longtemps qu'un pool large et dormant.
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
    });
  }
  return globalForDb.__moninvitSql;
}

export const db = drizzle(client(), { schema: { ...schema, ...relations } });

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
