// Les secrets partagés de l'application, sur Neon.
//
// Server-only.
//
// La table `app_secrets` ne stocke que des empreintes SHA-256 : un jeton
// présenté par un appelant est comparé à son empreinte, et le jeton lui-même
// n'existe nulle part en base. C'est ce qui permettait aux planifications et
// aux webhooks d'autoriser une opération privilégiée sans qu'une clé
// d'administration circule.

import { createHash, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db/index.server";

const { appSecrets } = schema;

/** L'empreinte enregistrée pour cette clé, ou `null`. */
export async function readSecretHash(cle: string): Promise<string | null> {
  const [row] = await db
    .select({ hash: appSecrets.valueHash })
    .from(appSecrets)
    .where(eq(appSecrets.key, cle))
    .limit(1);
  return row?.hash ?? null;
}

/**
 * Vrai si le jeton présenté correspond à l'empreinte enregistrée.
 *
 * Comparaison à durée constante : deux empreintes de même longueur mettent le
 * même temps à être comparées, qu'elles diffèrent au premier ou au dernier
 * caractère. Un jeton trop court est refusé sans même consulter la base.
 */
export async function verifySecret(token: string | undefined, cle: string): Promise<boolean> {
  if (!token || token.length < 16) return false;
  const attendu = await readSecretHash(cle);
  if (!attendu) return false;
  const a = Buffer.from(attendu);
  const b = Buffer.from(createHash("sha256").update(token, "utf8").digest("hex"));
  return a.length === b.length && timingSafeEqual(a, b);
}
