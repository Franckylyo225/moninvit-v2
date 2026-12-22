import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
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
  InkButton,
  WIZARD_FAMILIES,
  WizardDock,
  WizardTitle,
  WizardTop,
  eventTypeForFamily,
  formatPrice,
  isWizardFamily,
  wizardQuery,
  type WizardFamily,
} from "@/components/onboarding/wizard-ui";
import { cn } from "@/lib/utils";

const STEP = "/onboarding/evenement";

export const Route = createFileRoute("/onboarding/evenement")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Que célébrez-vous ?") }] }),
  component: StepEvenement,
});

/** Choix du type d'événement (maquette V3.02). Il fixe thèmes, sections et prix. */
function StepEvenement() {
  const { eventId, updateCouple, setOnboardingStep } = useWedding();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const wizard = useQuery({ ...wizardQuery(eventId ?? ""), enabled: !!eventId });
  const [selected, setSelected] = useState<WizardFamily>("mariage");
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  // La famille déjà enregistrée reprend la main tant que rien n'a été touché.
  useEffect(() => {
    const f = wizard.data?.family;
    if (!touched && isWizardFamily(f)) setSelected(f);
  }, [wizard.data?.family, touched]);

  const prices = wizard.data?.prices ?? {};
  const label = WIZARD_FAMILIES.find((f) => f.family === selected)?.label ?? "Mariage";

  const submit = async () => {
    if (saving || !eventId) return;
    setSaving(true);
    try {
      await saveOwnWedding({ data: { eventId, patch: { family: selected } } });
      await updateCouple({ eventType: eventTypeForFamily(selected) });
      await setOnboardingStep(onboardingStepAfter(STEP));
      await queryClient.invalidateQueries({ queryKey: wizardQuery(eventId).queryKey });
      navigate({ to: onboardingNextDestination(STEP) });
    } catch {
      setSaving(false);
      toast.error("Votre choix n'a pas pu être enregistré. Réessayez dans un instant.");
    }
  };

  return (
    <>
      <WizardTop step={onboardingStepNumber(STEP)} back="/app" />
      <WizardTitle
        title="Que célébrez-vous ?"
        lead="On adapte les modèles, les sections et le prix à votre événement."
      />

      <div
        className="mt-5 grid grid-cols-2 gap-2.5 pb-4"
        role="radiogroup"
        aria-label="Type d'événement"
      >
        {WIZARD_FAMILIES.map((f) => {
          const on = selected === f.family;
          const price = prices[f.family];
          return (
            <button
              key={f.family}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                setTouched(true);
                setSelected(f.family);
              }}
              className={cn(
                "relative overflow-hidden rounded-[22px] bg-v3-ink bg-cover bg-no-repeat text-left text-white transition-shadow",
                "wide" in f && f.wide ? "col-span-2" : "",
                f.family === "mariage"
                  ? "h-[168px]"
                  : f.family === "hommage"
                    ? "h-[124px]"
                    : "h-[176px]",
              )}
              style={{
                backgroundImage: `url(${f.image})`,
                backgroundPosition: f.position,
                boxShadow: on ? "0 0 0 3px #F6F3EF, 0 0 0 5px #E82050" : "none",
              }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_35%,rgba(0,0,0,.72)_100%)]"
              />
              {price ? (
                <span className="absolute top-3 left-3 flex h-6 items-center rounded-pilule bg-white/92 px-2.5 text-[11px] font-bold text-v3-ink">
                  dès {formatPrice(price)}
                </span>
              ) : null}
              {on ? (
                <span className="absolute top-2.5 right-2.5 grid size-[30px] place-items-center rounded-full bg-framboise-500 text-white">
                  <Check size={16} strokeWidth={3} aria-hidden="true" />
                </span>
              ) : null}
              <span className="absolute right-3.5 bottom-3 left-3.5 flex flex-col gap-px">
                <b className="text-[17px] font-bold tracking-[-0.01em]">{f.label}</b>
                <span className="text-[12px] opacity-85">{f.sub}</span>
              </span>
            </button>
          );
        })}
      </div>

      <WizardDock>
        <InkButton onClick={() => void submit()} busy={saving} disabled={!eventId}>
          Continuer · {label}
        </InkButton>
      </WizardDock>
    </>
  );
}
