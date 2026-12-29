import { useEffect, useRef } from "react";
import type { WizardFamily } from "@/components/onboarding/wizard-ui";
import { creationFamily } from "@/lib/creation-fields";
import { pageFamily } from "@/lib/event-family";
import { useWedding } from "@/lib/wedding-store";

/**
 * Le type de l'événement en cours, tel que le wizard doit le lire. Il vient de
 * l'événement déjà chargé : aucun écran ne passe par « mariage » en attendant.
 * Un ancien mariage coutumier, rangé sous « autres », garde les questions d'un
 * mariage.
 */
export function useWizardFamily(): WizardFamily {
  const { couple } = useWedding();
  return creationFamily(pageFamily({ ...couple, family: couple.eventType })) ?? "mariage";
}

/** Faux une fois l'écran quitté : une réponse tardive ne ramène plus dans les questions. */
export function useOnScreen() {
  const on = useRef(true);
  useEffect(() => {
    on.current = true;
    return () => {
      on.current = false;
    };
  }, []);
  return on;
}

export function WizardLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="grid flex-1 place-items-center" role="alert">
      <div className="text-center">
        <b className="block text-[18px]">Les types d'événement ne se chargent pas</b>
        <p className="mt-1.5 text-[14.5px] text-v3-muted">
          Vérifiez votre connexion, puis réessayez.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex h-11 items-center rounded-pilule bg-v3-ink px-5 text-[14px] font-bold text-white"
        >
          Réessayer
        </button>
      </div>
    </div>
  );
}
