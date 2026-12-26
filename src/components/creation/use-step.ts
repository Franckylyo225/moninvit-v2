import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { updateCreation, useCreation, type CreationDraft } from "@/lib/creation-draft";
import { nextPath, stepPlace, type CreationStep } from "@/lib/creation-flow";

/** « ?retour » : l'écran a été ouvert depuis l'aperçu, on y revient ensuite. */
export const editSearch = (s: Record<string, unknown>): { retour?: true } => ({
  retour: s.retour === true || s.retour === "true" ? true : undefined,
});

/** Ce que chaque écran de saisie partage : le brouillon, sa place, la suite. */
export function useStep(step: CreationStep, editing: boolean) {
  const draft = useCreation();
  const navigate = useNavigate();
  const family = draft?.family;
  useEffect(() => {
    // Adresse ouverte directement, ou brouillon effacé dans un autre onglet.
    if (draft === null) void navigate({ to: "/creer", replace: true });
    else if (draft && !family && step !== "/creer/evenement")
      void navigate({ to: "/creer/evenement", replace: true });
  }, [draft, family, step, navigate]);

  if (!draft || (!family && step !== "/creer/evenement")) return null;
  return {
    draft,
    place: stepPlace(step, draft, editing),
    submit: (patch: Partial<CreationDraft>) => {
      updateCreation(patch);
      void navigate({ to: nextPath(step, { ...draft, ...patch }, editing) });
    },
  };
}
