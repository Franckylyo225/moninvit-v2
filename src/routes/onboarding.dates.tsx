import { trackEvent } from "@/lib/analytics";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { mainCeremony } from "@/lib/page-model";
import { slugify, useWedding } from "@/lib/wedding-store";
import { randomId } from "@/lib/utils";
import { ceremonyMeta } from "@/lib/ceremony-meta";
import { FIRST_STEP_NAME, isFirstStepName, nextRsvpDeadline } from "@/lib/creation-fields";
import {
  furthest,
  onboardingNextDestination,
  onboardingStepAfter,
  onboardingStepNumber,
  onboardingStepTitle,
  ONBOARDING_STEPS,
} from "@/lib/onboarding-steps";
import { useOnScreen, useWizardFamily } from "@/components/onboarding/wizard-family";
import { DateStep, iso, type DateFields } from "@/components/onboarding/steps/date-step";

const STEP = "/onboarding/dates";

export const Route = createFileRoute("/onboarding/dates")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Quand et où ?") }] }),
  component: StepDates,
});

function StepDates() {
  const { account, couple, ceremonies, saveDateStep } = useWedding();
  const navigate = useNavigate();
  const family = useWizardFamily();
  // Le même identifiant d'un essai à l'autre : jamais deux étapes pour une saisie.
  const newStep = useRef(randomId());
  // L'étape du jour principal : une dot la veille garde sa date.
  const first = mainCeremony(couple, ceremonies);
  const [saving, setSaving] = useState(false);
  const onScreen = useOnScreen();

  const save = async ({ date: d, time, venue: v, city }: DateFields) => {
    if (saving) return;
    // Même règle que dans l'éditeur : on n'efface pas d'un geste tout un programme.
    if (!d && couple.eventDate && ceremonies.filter((c) => c.date).length > 1) {
      toast.error(
        "Plusieurs étapes ont déjà une date. Pour retirer la date, videz-les dans le programme.",
      );
      return;
    }
    setSaving(true);
    try {
      const name = FIRST_STEP_NAME[family];
      const step = first
        ? {
            id: first.id,
            alone: false,
            patch: {
              // Toujours pas de date de page : celles du programme restent.
              ...(d || couple.eventDate ? { date: d } : {}),
              timeStart: time,
              venue: v,
              // Type changé en route : l'étape créée d'office suit (« Cérémonie » → « La fête »).
              ...((account.onboardingStep ?? 0) < 4 &&
              ceremonies.length === 1 &&
              isFirstStepName(first.name) &&
              first.name !== name
                ? { name, label: name }
                : {}),
            },
          }
        : time || v || (d && ceremonies.length === 0)
          ? {
              id: newStep.current,
              alone: ceremonies.length === 0,
              patch: {
                type: "autre" as const,
                label: name,
                name,
                publicSlug: slugify(name),
                date: d,
                timeStart: time,
                venue: v,
                color: ceremonyMeta.autre.color,
                status: "publiée" as const,
              },
            }
          : null;
      await saveDateStep(
        {
          eventDate: d,
          rsvpDeadline: nextRsvpDeadline(couple.rsvpDeadline, couple.eventDate, d, iso(new Date())),
          city: city ?? "",
        },
        furthest(onboardingStepAfter(STEP), account.onboardingStep),
        step,
      );
      trackEvent("event_details_completed", {
        flow_version: "account_first",
        event_type: family,
        step: "details",
      });
      if (!onScreen.current) return;
      navigate({ to: onboardingNextDestination(STEP) });
    } catch {
      if (!onScreen.current) return;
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
        city: couple.city ?? "",
      }}
      busy={saving}
      onSubmit={(f) => void save(f)}
    />
  );
}
