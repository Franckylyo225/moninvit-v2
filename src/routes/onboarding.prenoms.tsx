import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useWedding } from "@/lib/wedding-store";
import {
  onboardingNextDestination,
  onboardingStepAfter,
  onboardingStepNumber,
  onboardingStepTitle,
  ONBOARDING_STEPS,
} from "@/lib/onboarding-steps";
import { isWizardFamily, wizardQuery, type WizardFamily } from "@/components/onboarding/wizard-ui";
import { NamesStep } from "@/components/onboarding/steps/names-step";

const STEP = "/onboarding/prenoms";

export const Route = createFileRoute("/onboarding/prenoms")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Les noms") }] }),
  component: StepPrenoms,
});

function StepPrenoms() {
  const { eventId, couple, updateCouple, setOnboardingStep } = useWedding();
  const navigate = useNavigate();
  const wizard = useQuery({ ...wizardQuery(eventId ?? ""), enabled: !!eventId });
  const family: WizardFamily = isWizardFamily(wizard.data?.family) ? wizard.data.family : "mariage";
  const [saving, setSaving] = useState(false);

  const submit = async (partner1Name: string, partner2Name: string) => {
    if (saving) return;
    setSaving(true);
    try {
      await updateCouple({ partner1Name, partner2Name });
      await setOnboardingStep(onboardingStepAfter(STEP));
      navigate({ to: onboardingNextDestination(STEP) });
    } catch {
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
