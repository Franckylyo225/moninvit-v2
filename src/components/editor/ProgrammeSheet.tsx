import { useCallback, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ProgrammeList } from "@/components/app/ProgrammeList";
import { StepSheet, stepWord, type StepChange } from "@/components/app/StepSheet";
import { useAutosaveContext } from "@/lib/autosave-context";
import { mainDate } from "@/lib/page-model";
import { compareCeremonies, useWedding, type Ceremony } from "@/lib/wedding-store";
import type { EventFamily } from "@/server/types";
import { useMainDateIdle } from "./MainDateSheet";

/**
 * Le programme, sans quitter l'éditeur : la liste des étapes, puis la même
 * fenêtre d'étape que la page « Programme ». L'aperçu suit chaque écriture.
 */
export function ProgrammeSheet({
  open,
  onOpenChange,
  family,
  isPublished,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  family: EventFamily;
  isPublished: boolean;
}) {
  const { couple, ceremonies, eventId, previewCouple, previewCeremonies, refreshActiveWedding } =
    useWedding();
  const { isShown } = useAutosaveContext();
  const mainDateIdle = useMainDateIdle();
  // L'étape ouverte, ou « new » pour un ajout. La liste s'efface le temps de
  // la modifier, puis revient.
  const [step, setStep] = useState<Ceremony | "new" | null>(null);
  const word = stepWord(family);
  const steps = [...ceremonies].sort(compareCeremonies);

  const apply = useCallback(
    (change: StepChange) => {
      // L'éditeur a été quitté pendant l'envoi : l'événement en mémoire est relu.
      if (!isShown()) {
        refreshActiveWedding();
        return;
      }
      const { step: saved, removedId, eventDate, rsvpDeadline } = change;
      if (removedId) previewCeremonies((l) => l.filter((c) => c.id !== removedId));
      if (saved) {
        previewCeremonies((l) =>
          l.some((c) => c.id === saved.id)
            ? l.map((c) => (c.id === saved.id ? { ...c, ...saved } : c))
            : [...l, saved as Ceremony],
        );
      }
      // Déplacer une étape peut déplacer la date de la page (voir le serveur).
      if (eventDate !== undefined) previewCouple({ eventDate: eventDate ?? "" });
      if (rsvpDeadline !== undefined) previewCouple({ rsvpDeadline: rsvpDeadline ?? "" });
    },
    [isShown, previewCeremonies, previewCouple, refreshActiveWedding],
  );

  return (
    <>
      <BottomSheet open={open && step === null} onOpenChange={onOpenChange} title="Programme">
        <p className="mb-4 text-[13px] leading-snug font-semibold text-v3-muted">
          {steps.length === 0
            ? `Aucune ${word.one} pour l'instant.`
            : `Dans l'ordre de votre page. Touchez une ${word.one} pour la modifier.`}
        </p>
        <ProgrammeList
          steps={steps}
          family={family}
          onEdit={setStep}
          onAdd={() => setStep("new")}
        />
      </BottomSheet>
      {eventId && (
        <StepSheet
          open={open && step !== null}
          initial={step === "new" ? null : step}
          onClose={() => setStep(null)}
          eventId={eventId}
          family={family}
          defaultDate={steps.at(-1)?.date || mainDate(couple, ceremonies)}
          nextSortOrder={ceremonies.length}
          isPublished={isPublished}
          beforeWrite={mainDateIdle}
          onSaved={apply}
        />
      )}
    </>
  );
}
