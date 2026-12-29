/**
 * Suppression complète d'un compte, déclenchée par un administrateur.
 *
 * La base n'a pas de lien entre un compte de connexion et ses données : effacer
 * le compte seul laisserait les invitations et les invités. Tout part donc ici,
 * dans un ordre qui permet de recommencer après une panne : les photos, la
 * connexion, puis les données d'un seul bloc. Le profil, et donc la demande
 * affichée dans l'admin, disparaît en dernier.
 *
 * Restent les paiements (obligation comptable) et la liste des adresses qui ne
 * veulent plus d'e-mails.
 */
import { and, eq, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";

const { creationDrafts, events, notifications, profiles, supportTickets, userRoles } = schema;
const BUCKET = "wedding-photos";
const PAGE = 100;

async function serviceClient() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.SUPABASE_URL) {
    throw new Error(
      "Suppression indisponible : la clé de service Supabase manque sur le serveur. Rien n'a été effacé.",
    );
  }
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

/** Les photos sont rangées sous l'identifiant du compte. */
async function deletePhotos(admin: Awaited<ReturnType<typeof serviceClient>>, userId: string) {
  const bucket = admin.storage.from(BUCKET);
  const files: string[] = [];
  const folders = [userId];
  while (folders.length) {
    const folder = folders.pop()!;
    for (let offset = 0; ; offset += PAGE) {
      const { data, error } = await bucket.list(folder, { limit: PAGE, offset });
      if (error) throw new Error("Photos inaccessibles : rien n'a été effacé.");
      // Un dossier n'a pas d'identifiant, un fichier en a un.
      for (const o of data) (o.id ? files : folders).push(`${folder}/${o.name}`);
      if (data.length < PAGE) break;
    }
  }
  for (let i = 0; i < files.length; i += PAGE) {
    const { error } = await bucket.remove(files.slice(i, i + PAGE));
    if (error) throw new Error("Certaines photos n'ont pas pu être effacées. Réessayez.");
  }
  return files.length;
}

export async function deleteAccount(userId: string) {
  const [team] = await db
    .select({ id: userRoles.id })
    .from(userRoles)
    .where(and(eq(userRoles.userId, userId), ne(userRoles.role, "user")))
    .limit(1);
  if (team) throw new Error("Ce compte a un rôle dans l'équipe. Retirez-le d'abord.");

  const admin = await serviceClient();
  const photos = await deletePhotos(admin, userId);

  const { data: found } = await admin.auth.admin.getUserById(userId);
  const { error } = await admin.auth.admin.deleteUser(userId);
  // Déjà effacé lors d'un essai précédent : on termine le travail.
  if (error && error.status !== 404) {
    throw new Error("Le compte de connexion n'a pas pu être effacé. Réessayez.");
  }

  const removed = await db.transaction(async (tx) => {
    const [profile] = await tx
      .select({ email: profiles.email })
      .from(profiles)
      .where(eq(profiles.id, userId))
      .limit(1);
    const emails = [...new Set([profile?.email, found?.user?.email])]
      .filter((e): e is string => !!e?.trim())
      .map((e) => e.trim().toLowerCase());

    // Une facture doit garder son client une fois le profil parti.
    if (emails[0]) {
      await tx.execute(sql`
        update payments set payer_contact = coalesce(nullif(payer_contact, ''), ${emails[0]})
         where user_id = ${userId} and status = 'success'`);
    }
    // Invités, réponses, programme, livre d'or et visites suivent l'événement.
    const gone = await tx
      .delete(events)
      .where(eq(events.ownerId, userId))
      .returning({ id: events.id });
    await tx.delete(supportTickets).where(eq(supportTickets.userId, userId));
    await tx.delete(notifications).where(eq(notifications.userId, userId));
    await tx.delete(creationDrafts).where(eq(creationDrafts.claimedBy, userId));
    await tx.execute(sql`delete from email_automation_log where user_id = ${userId}`);
    await tx.execute(
      sql`update promo_code_redemptions set user_id = null where user_id = ${userId}`,
    );
    for (const email of emails) {
      await tx.execute(sql`delete from email_send_log where lower(recipient_email) = ${email}`);
      await tx.execute(sql`delete from email_unsubscribe_tokens where lower(email) = ${email}`);
    }
    await tx.delete(userRoles).where(eq(userRoles.userId, userId));
    await tx.delete(profiles).where(eq(profiles.id, userId));
    return gone.length;
  });
  return { events: removed, photos };
}

/** La personne a changé d'avis : la demande est retirée, rien n'est effacé. */
export async function cancelDeletionRequest(userId: string) {
  const rows = await db
    .update(profiles)
    .set({ deletionRequestedAt: null })
    .where(eq(profiles.id, userId))
    .returning({ id: profiles.id });
  if (!rows.length) throw new Error("Ce compte n'existe plus.");
}
