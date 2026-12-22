import { createFileRoute, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useWedding } from "@/lib/wedding-store";
import { FIRST_ONBOARDING_STEP } from "@/lib/onboarding-steps";
import { WizardShell } from "@/components/onboarding/wizard-ui";

export const Route = createFileRoute("/onboarding")({
  beforeLoad: ({ location }) => {
    // `/onboarding` nu n'a pas d'écran : sans cela il rend l'en-tête du wizard
    // au-dessus d'un Outlet vide.
    if (location.pathname.replace(/\/$/, "") === "/onboarding") {
      throw redirect({ to: FIRST_ONBOARDING_STEP, replace: true });
    }
  },
  component: OnboardingLayout,
});

function OnboardingLayout() {
  const { account, loading } = useWedding();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !account.isAuthenticated) {
      navigate({ to: "/login", replace: true });
    }
  }, [loading, account.isAuthenticated, navigate]);

  if (loading || !account.isAuthenticated) {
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
