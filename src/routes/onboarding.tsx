import {
  createFileRoute,
  Outlet,
  redirect,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { useWedding } from "@/lib/wedding-store";
import {
  FIRST_ONBOARDING_STEP,
  ONBOARDING_STEPS,
  type OnboardingStepPath,
} from "@/lib/onboarding-steps";
import { todayIso } from "@/lib/organisation";
import { WizardShell } from "@/components/onboarding/wizard-ui";

export const Route = createFileRoute("/onboarding")({
  beforeLoad: ({ location }) => {
    // `/onboarding` nu n'a pas d'écran : sans cela il rend l'en-tête du wizard
    // au-dessus d'un Outlet vide.
    if (location.pathname.replace(/\/$/, "").toLowerCase() === "/onboarding") {
      throw redirect({ to: FIRST_ONBOARDING_STEP, replace: true });
    }
  },
  component: OnboardingLayout,
});

function OnboardingLayout() {
  const { account, loading, eventId, activeEventId, couple, refreshActiveWedding } = useWedding();
  const navigate = useNavigate();
  // Le routeur ignore les majuscules dans une adresse : les garde-fous aussi.
  const pathname = useRouterState({ select: (s) => s.location.pathname })
    .replace(/\/$/, "")
    .toLowerCase();
  // L'événement affiché n'est pas encore celui qu'on vient de créer ou d'ouvrir.
  const settling = loading || (!!activeEventId && eventId !== activeEventId);

  const done = account.onboardingStep ?? 0;
  // Retour sur un événement déjà terminé : il a pu être publié depuis (autre
  // onglet, page des offres). On le relit avant d'ouvrir les questions.
  const entered = useRef(false);
  useEffect(() => {
    if (settling || !account.isAuthenticated || entered.current) return;
    entered.current = true;
    if (done >= ONBOARDING_STEPS.length) refreshActiveWedding();
  }, [settling, account.isAuthenticated, done, refreshActiveWedding]);

  // Nombre d'étapes à avoir franchies pour cet écran ; en quittant le wizard,
  // l'adresse n'est déjà plus la sienne et rien ne doit être redirigé.
  const at = ONBOARDING_STEPS.indexOf(pathname as OnboardingStepPath);
  const needs = at >= 0 ? at : pathname === "/onboarding/pret" ? ONBOARDING_STEPS.length : 0;
  const here = pathname.startsWith("/onboarding/");
  // Une page en ligne se modifie dans l'éditeur, pas en refaisant les questions.
  const published = here && !settling && account.isAuthenticated && !!eventId && couple.isPublished;
  // Un écran ouvert avant d'avoir répondu aux précédents (« prêt » vient après tous).
  const early: OnboardingStepPath | null =
    !here || settling || !account.isAuthenticated
      ? null
      : needs > done
        ? (ONBOARDING_STEPS as readonly OnboardingStepPath[])[done]
        : // Création reprise après le jour prévu.
          needs === 3 && done === 3 && !!couple.eventDate && couple.eventDate < todayIso()
          ? "/onboarding/dates"
          : null;

  useEffect(() => {
    if (published && eventId)
      void navigate({ to: "/app/e/$id/accueil", params: { id: eventId }, replace: true });
    else if (early) void navigate({ to: early, replace: true });
  }, [published, early, eventId, navigate]);

  useEffect(() => {
    if (!loading && !account.isAuthenticated) {
      navigate({ to: "/login", replace: true });
    }
  }, [loading, account.isAuthenticated, navigate]);

  if (settling || !account.isAuthenticated || published || early) {
    return (
      <WizardShell>
        <div className="grid flex-1 place-items-center" aria-busy="true">
          <Loader2 className="size-6 animate-spin text-v3-muted" aria-label="Chargement" />
        </div>
      </WizardShell>
    );
  }

  // Chaque écran porte sa barre du haut : l'écran final n'a pas de progression.
  return (
    <WizardShell>
      <Outlet />
    </WizardShell>
  );
}
