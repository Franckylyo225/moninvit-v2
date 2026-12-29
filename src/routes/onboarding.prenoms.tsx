import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useWedding } from "@/lib/wedding-store";
import {
  furthest,
  onboardingNextDestination,
  onboardingStepAfter,
  onboardingStepNumber,
  onboardingStepTitle,
  ONBOARDING_STEPS,
} from "@/lib/onboarding-steps";
import { useOnScreen, useWizardFamily } from "@/components/onboarding/wizard-family";
import { NamesStep } from "@/components/onboarding/steps/names-step";

const STEP = "/onboarding/prenoms";

export const Route = createFileRoute("/onboarding/prenoms")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Les noms") }] }),
  component: StepPrenoms,
});

function StepPrenoms() {
  const { account, couple, saveWizardStep } = useWedding();
  const navigate = useNavigate();
  const family = useWizardFamily();
  const [saving, setSaving] = useState(false);
  const onScreen = useOnScreen();

  const submit = async (partner1Name: string, partner2Name: string) => {
    if (saving) return;
    setSaving(true);
    try {
      await saveWizardStep(
        { partner1Name, partner2Name },
        furthest(onboardingStepAfter(STEP), account.onboardingStep),
      );
      if (!onScreen.current) return;
      navigate({ to: onboardingNextDestination(STEP) });
    } catch {
      if (!onScreen.current) return;
      setSaving(false);
      toast.error("Les noms n'ont pas pu être enregistrés. Réessayez dans un instant.");
    }
  };

  return (
    <NamesStep
      place={{
        step: onboardingStepNumber(STEP),
        back: ONBOARDING_STEPS[ONBOARDING_STEPS.indexOf(STEP) - 1] ?? null,
      }}
      family={family}
      initial={{ first: couple.partner1Name ?? "", second: couple.partner2Name ?? "" }}
      busy={saving}
      onSubmit={(a, b) => void submit(a, b)}
    />
  );
}
