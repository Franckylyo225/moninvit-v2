import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { getOwnWeddings } from "@/lib/dashboard.functions";
import { FIRST_ONBOARDING_STEP, onboardingResumePath } from "@/lib/onboarding-steps";

/**
 * Destination juste après la connexion (e-mail ou Google), partagée par /login
 * et /auth/callback :
 *   - aucun événement → le wizard de création ;
 *   - un seul → l'étape du wizard où il s'est arrêté, sinon son accueil ;
 *   - plusieurs → la liste « Mes événements ».
 */
export function usePostAuthNavigate() {
  const navigate = useNavigate();
  return useCallback(async () => {
    let events: Awaited<ReturnType<typeof getOwnWeddings>>["events"] = [];
    try {
      events = (await getOwnWeddings()).events;
    } catch {
      // La liste se recharge elle-même et propose de réessayer.
      await navigate({ to: "/app", replace: true });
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
    const resume = onboardingResumePath(row.onboarding_step as number | null, {
      hasNames: Boolean(
        String(row.partner1_name ?? "").trim() && String(row.partner2_name ?? "").trim(),
      ),
    });
    if (resume) {
      await navigate({ to: resume, replace: true });
      return;
    }
    await navigate({ to: "/app/e/$id/accueil", params: { id: String(row.id) }, replace: true });
  }, [navigate]);
}
