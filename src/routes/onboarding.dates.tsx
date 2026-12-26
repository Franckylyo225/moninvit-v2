import { trackEvent } from "@/lib/analytics";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { mainCeremony } from "@/lib/page-model";
import { useWedding } from "@/lib/wedding-store";
import { ceremonyMeta } from "@/lib/ceremony-meta";
import { FIRST_STEP_NAME } from "@/lib/creation-fields";
import {
  onboardingNextDestination,
  onboardingStepAfter,
  onboardingStepNumber,
  onboardingStepTitle,
  ONBOARDING_STEPS,
} from "@/lib/onboarding-steps";
import { isWizardFamily, wizardQuery, type WizardFamily } from "@/components/onboarding/wizard-ui";
import { DateStep, addDays, type DateFields } from "@/components/onboarding/steps/date-step";

const STEP = "/onboarding/dates";

export const Route = createFileRoute("/onboarding/dates")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Quand et où ?") }] }),
  component: StepDates,
});

function StepDates() {
  const {
    eventId,
    couple,
    ceremonies,
    updateCouple,
    addCeremony,
    updateCeremony,
    setOnboardingStep,
  } = useWedding();
  const navigate = useNavigate();
  const wizard = useQuery({ ...wizardQuery(eventId ?? ""), enabled: !!eventId });
  const family: WizardFamily = isWizardFamily(wizard.data?.family) ? wizard.data.family : "mariage";
  // L'étape du jour principal : une dot la veille garde sa date.
  const first = mainCeremony(couple, ceremonies);
  const [saving, setSaving] = useState(false);

  const save = async ({ date: d, time, venue: v }: DateFields) => {
    if (saving) return;
    setSaving(true);
    try {
      await updateCouple({
        eventDate: d,
        rsvpDeadline: d ? couple.rsvpDeadline || addDays(d, -30) : couple.rsvpDeadline,
      });
      if (first) {
        await updateCeremony(first.id, { date: d, timeStart: time, venue: v });
      } else if (time || v || (d && ceremonies.length === 0)) {
        await addCeremony({
          type: "autre",
          label: FIRST_STEP_NAME[family],
          name: FIRST_STEP_NAME[family],
          date: d,
          timeStart: time,
          venue: v,
          color: ceremonyMeta.autre.color,
          status: "publiée",
        });
      }
      await setOnboardingStep(onboardingStepAfter(STEP));
      trackEvent("event_details_completed", {
        flow_version: "account_first",
        event_type: family,
        step: "details",
      });
      navigate({ to: onboardingNextDestination(STEP) });
    } catch {
      setSaving(false);
      toast.error("La date n'a pas pu être enregistrée. Réessayez dans un instant.");
    }
  };

  return (
    <DateStep
      place={{
        step: onboardingStepNumber(STEP),
        back: ONBOARDING_STEPS[ONBOARDING_STEPS.indexOf(STEP) - 1] ?? null,
      }}
      family={family}
      initial={{
        date: couple.eventDate ?? "",
        time: first?.timeStart ?? "",
        venue: first?.venue ?? "",
      }}
      busy={saving}
      onSubmit={(f) => void save(f)}
    />
  );
}
