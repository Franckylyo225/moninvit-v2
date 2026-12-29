import { trackEvent } from "@/lib/analytics";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useWedding, type ThemeId } from "@/lib/wedding-store";
import {
  onboardingStepAfter,
  onboardingStepNumber,
  onboardingStepTitle,
  ONBOARDING_STEPS,
} from "@/lib/onboarding-steps";
import { wizardQuery, type WizardFamily } from "@/components/onboarding/wizard-ui";
import { useOnScreen, useWizardFamily } from "@/components/onboarding/wizard-family";
import { FIRST_MESSAGE, nextRsvpDeadline } from "@/lib/creation-fields";
import { todayIso } from "@/lib/organisation";
import { clearSiteChoice, readSiteChoice } from "@/lib/site-choice";
import { ThemeStep } from "@/components/onboarding/steps/theme-step";

const STEP = "/onboarding/theme";

export const Route = createFileRoute("/onboarding/theme")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Choisissez votre thème") }] }),
  component: StepTheme,
});

function StepTheme() {
  const { eventId, account, couple, ceremonies, saveWizardStep } = useWedding();
  const navigate = useNavigate();
  const wizard = useQuery({ ...wizardQuery(eventId ?? ""), enabled: !!eventId });
  const family = useWizardFamily();
  // Le modèle cliqué sur le site avant l'inscription.
  const [wanted] = useState(() => readSiteChoice()?.theme ?? null);
  const themes = useMemo(() => wizard.data?.themes ?? [], [wizard.data?.themes]);
  const [saving, setSaving] = useState(false);
  const onScreen = useOnScreen();
  const queryClient = useQueryClient();

  const confirm = async (theme: ThemeId) => {
    if (saving) return;
    setSaving(true);
    const today = todayIso();
    try {
      await saveWizardStep(
        {
          theme,
          // Création commencée avant que le mot d'accueil soit posé dès le type.
          ...((account.onboardingStep ?? 0) < 4 && !couple.introMessage?.trim()
            ? { introMessage: FIRST_MESSAGE[family] }
            : {}),
          // Création reprise des semaines plus tard : la date limite a pu passer.
          ...(couple.rsvpDeadline && couple.rsvpDeadline < today
            ? {
                rsvpDeadline: nextRsvpDeadline(
                  couple.rsvpDeadline,
                  couple.eventDate,
                  couple.eventDate ?? "",
                  today,
                ),
              }
            : {}),
        },
        onboardingStepAfter(STEP),
      );
      clearSiteChoice();
      const premium = themes.find((t) => t.id === theme)?.tier === "premium";
      trackEvent("theme_selected", {
        flow_version: "account_first",
        event_type: family,
        step: "theme",
        theme_tier: premium ? "premium" : "standard",
      });
      if (!onScreen.current) return;
      navigate({ to: "/onboarding/pret" });
    } catch {
      // Le thème a pu quitter le catalogue : la liste se relit.
      void queryClient.invalidateQueries({ queryKey: wizardQuery(eventId ?? "").queryKey });
      if (!onScreen.current) return;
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
      loading={wizard.isPending || (wizard.isRefetching && themes.length === 0)}
      onRetry={() => void wizard.refetch()}
      couple={couple}
      ceremonies={ceremonies}
      // Un événement neuf porte le thème par défaut de la base : on ne s'y place
      // que si le thème a déjà été choisi dans ce wizard.
      startAt={((account.onboardingStep ?? 0) >= 4 ? couple.theme : wanted) as ThemeId | null}
      busy={saving}
      onSubmit={(t) => void confirm(t)}
    />
  );
}
