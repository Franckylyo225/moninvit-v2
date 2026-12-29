import { trackEvent } from "@/lib/analytics";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useWedding, type ThemeId } from "@/lib/wedding-store";
import {
  furthest,
  onboardingNextDestination,
  onboardingStepAfter,
  onboardingStepNumber,
  onboardingStepTitle,
} from "@/lib/onboarding-steps";
import { wizardQuery, type WizardFamily } from "@/components/onboarding/wizard-ui";
import { EventTypeStep } from "@/components/onboarding/steps/event-type-step";
import { themesForFamily } from "@/components/onboarding/steps/theme-step";
import {
  useOnScreen,
  useWizardFamily,
  WizardLoadError,
} from "@/components/onboarding/wizard-family";
import { creationFamily, FIRST_MESSAGE, isFirstMessage } from "@/lib/creation-fields";
import { readSiteChoice } from "@/lib/site-choice";

const STEP = "/onboarding/evenement";

export const Route = createFileRoute("/onboarding/evenement")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Que célébrez-vous ?") }] }),
  component: StepEvenement,
});

function StepEvenement() {
  const { eventId, account, couple, saveWizardStep } = useWedding();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const wizard = useQuery({ ...wizardQuery(eventId ?? ""), enabled: !!eventId });
  const [saving, setSaving] = useState(false);
  const onScreen = useOnScreen();
  // Un envoi sans réponse a pu être enregistré : le suivant redit tout.
  const unsure = useRef(false);
  const family = useWizardFamily();
  const done = account.onboardingStep ?? 0;

  // Rien de choisi encore : le type cliqué sur le site, ou celui du modèle.
  const themes = wizard.data?.themes;
  const fromSite = useMemo(() => {
    if (done > 0) return null;
    const choice = readSiteChoice();
    if (!choice) return null;
    const own = themes?.find((t) => t.id === choice.theme)?.families.map(creationFamily);
    if (choice.family) return choice.family;
    return own?.find((f) => f !== null) ?? null;
  }, [done, themes]);

  useEffect(() => {
    if (eventId)
      trackEvent("invitation_creation_started", { flow_version: "account_first" }, eventId);
  }, [eventId]);

  const submit = async (selected: WizardFamily) => {
    if (saving || !eventId || !wizard.data) return;
    if (wizard.data.tier && selected !== family) {
      toast.error("Le type d'événement ne change plus une fois l'offre choisie.");
      return;
    }
    setSaving(true);
    try {
      const after = onboardingStepAfter(STEP);
      // Un autre type après avoir répondu : une mariée n'est pas un nom
      // d'entreprise, les noms et le thème se redemandent.
      const changed = family !== selected;
      const list = themesForFamily(wizard.data.themes, selected).list;
      await saveWizardStep(
        {
          ...(unsure.current
            ? {
                partner1Name: couple.partner1Name,
                partner2Name: couple.partner2Name,
                theme: couple.theme,
              }
            : {}),
          ...(family === selected ? {} : { eventType: selected }),
          ...(isFirstMessage(couple.introMessage) ? { introMessage: FIRST_MESSAGE[selected] } : {}),
          ...(changed && (couple.partner1Name || couple.partner2Name)
            ? { partner1Name: "", partner2Name: "" }
            : {}),
          // Un premier thème de ce type, en attendant le choix : le thème par
          // défaut de la base est un thème de mariage.
          ...(list.length > 0 && !list.includes(couple.theme as ThemeId) && (changed || done === 0)
            ? { theme: list[0] }
            : {}),
        },
        changed ? after : furthest(after, done),
        // Une inauguration reste une inauguration sous la carte « Entreprise ».
        family !== selected
          ? { family: selected }
          : unsure.current
            ? { family: couple.eventType }
            : {},
      );
      unsure.current = false;
      await queryClient.invalidateQueries({ queryKey: wizardQuery(eventId).queryKey });
      trackEvent("event_type_selected", {
        flow_version: "account_first",
        event_type: selected,
        step: "type",
      });
      if (!onScreen.current) return;
      navigate({ to: onboardingNextDestination(STEP) });
    } catch {
      unsure.current = true;
      void queryClient.invalidateQueries({ queryKey: wizardQuery(eventId).queryKey });
      if (!onScreen.current) return;
      setSaving(false);
      toast.error("Votre choix n'a pas pu être enregistré. Réessayez dans un instant.");
    }
  };

  // Sans les thèmes ni les prix, le choix ne pourrait pas être enregistré juste.
  if (wizard.isError && !wizard.data)
    return <WizardLoadError onRetry={() => void wizard.refetch()} />;

  return (
    <EventTypeStep
      place={{ step: onboardingStepNumber(STEP), back: "/app" }}
      prices={wizard.data?.prices ?? {}}
      initial={fromSite ?? family}
      busy={saving}
      disabled={!eventId || !wizard.data}
      onSubmit={(f) => void submit(f)}
    />
  );
}
