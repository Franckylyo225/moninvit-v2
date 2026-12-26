import { trackEvent } from "@/lib/analytics";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useWedding, type ThemeId } from "@/lib/wedding-store";
import {
  onboardingStepAfter,
  onboardingStepNumber,
  onboardingStepTitle,
  ONBOARDING_STEPS,
} from "@/lib/onboarding-steps";
import { isWizardFamily, wizardQuery, type WizardFamily } from "@/components/onboarding/wizard-ui";
import { ThemeStep } from "@/components/onboarding/steps/theme-step";

const STEP = "/onboarding/theme";

export const Route = createFileRoute("/onboarding/theme")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Choisissez votre thème") }] }),
  component: StepTheme,
});

function StepTheme() {
  const { eventId, account, couple, ceremonies, updateCouple, setOnboardingStep } = useWedding();
  const navigate = useNavigate();
  const wizard = useQuery({ ...wizardQuery(eventId ?? ""), enabled: !!eventId });
  const family: WizardFamily = isWizardFamily(wizard.data?.family) ? wizard.data.family : "mariage";
  const themes = useMemo(() => wizard.data?.themes ?? [], [wizard.data?.themes]);
  const [saving, setSaving] = useState(false);

  const confirm = async (theme: ThemeId) => {
    if (saving) return;
    setSaving(true);
    try {
      await updateCouple({ theme });
      await setOnboardingStep(onboardingStepAfter(STEP));
      const premium = themes.find((t) => t.id === theme)?.tier === "premium";
      trackEvent("theme_selected", {
        flow_version: "account_first",
        event_type: family,
        step: "theme",
        theme_tier: premium ? "premium" : "standard",
      });
      navigate({ to: "/onboarding/pret" });
    } catch {
      setSaving(false);
      toast.error("Le thème n'a pas pu être enregistré. Réessayez dans un instant.");
    }
  };

  return (
    <ThemeStep
      place={{
        step: onboardingStepNumber(STEP),
        back: ONBOARDING_STEPS[ONBOARDING_STEPS.indexOf(STEP) - 1] ?? null,
      }}
      family={family}
      themes={themes}
      loading={wizard.isPending}
      couple={couple}
      ceremonies={ceremonies}
      // Un événement neuf porte le thème par défaut de la base : on ne s'y place
      // que si le thème a déjà été choisi dans ce wizard.
      startAt={(account.onboardingStep ?? 0) >= 4 ? (couple.theme as ThemeId) : null}
      busy={saving}
      onSubmit={(t) => void confirm(t)}
    />
  );
}
