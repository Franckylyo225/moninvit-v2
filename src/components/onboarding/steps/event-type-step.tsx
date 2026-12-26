import { useState } from "react";
import { Check } from "lucide-react";
import {
  InkButton,
  WIZARD_FAMILIES,
  WizardDock,
  WizardTitle,
  WizardTop,
  formatPrice,
  type WizardFamily,
  type WizardPlace,
} from "@/components/onboarding/wizard-ui";
import { cn } from "@/lib/utils";

/** Choix du type d'événement (maquette V3.02). Il fixe thèmes, sections et prix. */
export function EventTypeStep({
  place,
  prices,
  initial,
  busy,
  disabled,
  onPick,
  onSubmit,
}: {
  place: WizardPlace;
  prices: Record<string, number>;
  /** Le type déjà enregistré : il s'affiche tant que rien n'a été touché. */
  initial: WizardFamily | null;
  busy?: boolean;
  disabled?: boolean;
  /** Au toucher d'une carte, avant de continuer. */
  onPick?: (family: WizardFamily) => void;
  onSubmit: (family: WizardFamily) => void;
}) {
  const [picked, setPicked] = useState<WizardFamily | null>(null);
  const chosen = picked ?? initial ?? "mariage";
  const label = WIZARD_FAMILIES.find((f) => f.family === chosen)?.label ?? "Mariage";

  return (
    <>
      <WizardTop {...place} />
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
          const on = chosen === f.family;
          const price = prices[f.family];
          return (
            <button
              key={f.family}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                setPicked(f.family);
                onPick?.(f.family);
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
        <InkButton onClick={() => onSubmit(chosen)} busy={busy} disabled={disabled}>
          Continuer · {label}
        </InkButton>
      </WizardDock>
    </>
  );
}
