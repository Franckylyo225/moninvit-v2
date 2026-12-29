import { randomId } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

/**
 * Chemin d'une photo dans le bucket `wedding-photos`.
 *
 * Le premier dossier est l'identifiant de l'utilisateur connecté : la règle
 * d'accès du stockage n'autorise l'écriture que dans son propre dossier.
 * L'appartenance de l'événement ne peut pas être vérifiée côté stockage : les
 * événements vivent sur Neon, pas dans la base Supabase. Personne ne peut donc
 * écrire ni effacer dans le dossier d'un autre ; et seul le propriétaire d'un
 * événement peut y enregistrer l'adresse d'une photo (contrôle sur Neon).
 */
export async function photoPath(eventId: string, folder: string, ext = "jpg"): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) throw new Error("Votre session a expiré. Reconnectez-vous pour envoyer une photo.");
  return `${userId}/${eventId}/${folder}/${randomId()}.${ext}`;
}
