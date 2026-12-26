import { trackEvent } from "@/lib/analytics";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useWedding } from "@/lib/wedding-store";
import { saveOwnWedding } from "@/lib/dashboard.functions";
import {
  onboardingNextDestination,
  onboardingStepAfter,
  onboardingStepNumber,
  onboardingStepTitle,
} from "@/lib/onboarding-steps";
import {
  eventTypeForFamily,
  isWizardFamily,
  wizardQuery,
  type WizardFamily,
} from "@/components/onboarding/wizard-ui";
import { EventTypeStep } from "@/components/onboarding/steps/event-type-step";

const STEP = "/onboarding/evenement";

export const Route = createFileRoute("/onboarding/evenement")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Que célébrez-vous ?") }] }),
  component: StepEvenement,
});

function StepEvenement() {
  const { eventId, updateCouple, setOnboardingStep } = useWedding();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const wizard = useQuery({ ...wizardQuery(eventId ?? ""), enabled: !!eventId });
  const [saving, setSaving] = useState(false);
  const family = wizard.data?.family;

  useEffect(() => {
    if (eventId)
      trackEvent("invitation_creation_started", { flow_version: "account_first" }, eventId);
  }, [eventId]);

  const submit = async (selected: WizardFamily) => {
    if (saving || !eventId) return;
    setSaving(true);
    try {
      await saveOwnWedding({ data: { eventId, patch: { family: selected } } });
      await updateCouple({ eventType: eventTypeForFamily(selected) });
      await setOnboardingStep(onboardingStepAfter(STEP));
      await queryClient.invalidateQueries({ queryKey: wizardQuery(eventId).queryKey });
      trackEvent("event_type_selected", {
        flow_version: "account_first",
        event_type: selected,
        step: "type",
      });
      navigate({ to: onboardingNextDestination(STEP) });
    } catch {
      setSaving(false);
      toast.error("Votre choix n'a pas pu être enregistré. Réessayez dans un instant.");
    }
  };

  return (
    <EventTypeStep
      place={{ step: onboardingStepNumber(STEP), back: "/app" }}
      prices={wizard.data?.prices ?? {}}
      initial={isWizardFamily(family) ? family : null}
      busy={saving}
      disabled={!eventId}
      onSubmit={(f) => void submit(f)}
    />
  );
}
