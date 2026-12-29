import { unpackKey } from "@/lib/creation-fields";
import { trackCreation } from "@/lib/creation-analytics";
import { savedCount } from "@/lib/creation-count";
import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { getOwnWeddings } from "@/lib/dashboard.functions";
import { claimAccountDraft, claimCreationDraft } from "@/lib/creation.functions";
import {
  awaitsAccount,
  bindAwait,
  cancelAwait,
  hasStarted,
  pendingCreationPath,
  readCreation,
  creationFields,
  settleCreation,
} from "@/lib/creation-draft";
import { supabase } from "@/integrations/supabase/client";
import { markCreationSaved } from "@/lib/creation-saved";
import { FIRST_ONBOARDING_STEP, unfinishedStep } from "@/lib/onboarding-steps";
import { signupDraftOf } from "@/lib/pending-email";

/** La copie temporaire d'une invitation vit 7 jours : au-delà, inutile de la chercher. */
const PARKED_MS = 7 * 24 * 3600 * 1000;

/**
 * L'invitation rangée au moment de l'inscription. Réessaie en cas de coupure :
 * si rien n'aboutit, la prochaine connexion la cherchera encore.
 */
async function claimParked(): Promise<{ eventId: string; themeReplaced?: boolean } | null> {
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  const key = unpackKey(user?.user_metadata?.creation_draft);
  if (!user || !key) return null;
  if (Date.now() - Date.parse(user.created_at) > PARKED_MS) return null;
  for (const wait of [0, 800, 2000]) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    try {
      // Encore sur cet appareil : sa version est au moins aussi récente que la copie.
      const here = readCreation();
      const fields = here?.id === key.id ? creationFields(here) : null;
      if (!fields) {
        const { eventId, themeReplaced } = await claimAccountDraft({
          data: { counted: savedCount(here?.id === key.id ? here : null) },
        });
        // Reprise pendant une retouche inachevée : celle-ci devient une autre invitation.
        settleCreation(key, null);
        return eventId ? { eventId, themeReplaced } : null;
      }
      const res = await claimCreationDraft({
        data: {
          key,
          fields,
          userId: user.id,
          counted: savedCount(here?.id === key.id ? here : null),
        },
      });
      if (res.status !== "ok") return null;
      settleCreation(key, res.same ? fields : null);
      return { eventId: res.eventId, themeReplaced: res.themeReplaced };
    } catch (e) {
      console.error("[creation] reprise depuis le compte", e);
    }
  }
  trackCreation("draft_recovery_failed", { step: "account", error_code: "request_failed" });
  return null;
}

/**
 * Destination juste après la connexion (e-mail ou Google), partagée par /login
 * et /auth/callback :
 *   - une invitation créée avant la connexion → on l'enregistre ;
 *   - une invitation commencée sur l'appareil, sans lien avec cette connexion →
 *     elle est proposée ;
 *   - aucun événement → le wizard de création ;
 *   - un seul → l'étape du wizard où il s'est arrêté, sinon son accueil ;
 *   - plusieurs → la liste « Mes événements ».
 */
export function usePostAuthNavigate() {
  const navigate = useNavigate();
  // `userId` : la personne qui vient de se connecter dans cet onglet. Absent, la
  // session vient d'ailleurs, et l'invitation en attente sera proposée.
  return useCallback(
    async (userId?: string, opts: { confirmed?: string } = {}) => {
      // Adresse confirmée ici : l'invitation de ce navigateur ne va dans ce compte
      // que si l'inscription à cette adresse l'a demandé. Sinon elle est seulement
      // proposée.
      if (opts.confirmed) {
        const { data } = await supabase.auth.getSession();
        const own = unpackKey(data.session?.user.user_metadata?.creation_draft);
        const here = readCreation();
        // La clé du compte fait foi ; sans elle (copie impossible), la note de l'onglet.
        const asked = own?.id ?? signupDraftOf(opts.confirmed);
        if (awaitsAccount(here) && here.id !== asked) cancelAwait();
      }
      if (userId) bindAwait(userId);
      // Une invitation créée avant la connexion attend d'être enregistrée.
      const pending = pendingCreationPath();
      if (pending) {
        await navigate({ to: pending, replace: true });
        return;
      }
      // Compte neuf confirmé dans un autre navigateur : son invitation est rangée
      // côté serveur, et le compte en a la clé.
      const parked = await claimParked();
      if (parked) {
        trackCreation("draft_recovered", { step: "account" });
        markCreationSaved(parked.themeReplaced);
        window.location.replace(`/app/e/${parked.eventId}/page?edit=true`);
        return;
      }
      let events: Awaited<ReturnType<typeof getOwnWeddings>>["events"] = [];
      try {
        events = (await getOwnWeddings()).events;
      } catch {
        // La liste se recharge elle-même et propose de réessayer.
        await navigate({ to: "/app", replace: true });
        return;
      }
      // Une invitation traîne sur cet appareil, sans qu'on l'ait envoyée d'ici :
      // elle est proposée, jamais prise d'office (l'appareil peut être partagé).
      if (hasStarted(readCreation())) {
        const blank = events.length === 0 || (events.length === 1 && !events[0].onboarding_step);
        await navigate({ to: blank ? "/creer" : "/app", replace: true });
        return;
      }
      if (events.length === 0) {
        await navigate({ to: FIRST_ONBOARDING_STEP, replace: true });
        return;
      }
      if (events.length >= 2) {
        await navigate({ to: "/app", replace: true });
        return;
      }
      const row = events[0];
      // La même règle que dans « Mes événements ».
      const resume = unfinishedStep({
        onboardingStep: row.onboarding_step as number | null,
        isPublished: !!row.is_published,
        partner1Name: String(row.partner1_name ?? ""),
      });
      if (resume) {
        await navigate({ to: resume, replace: true });
        return;
      }
      await navigate({ to: "/app/e/$id/accueil", params: { id: String(row.id) }, replace: true });
    },
    [navigate],
  );
}
