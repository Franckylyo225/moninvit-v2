import { analyticsRefused } from "@/lib/analytics";
import { readCreation, updateCreation, type CreationDraft } from "@/lib/creation-draft";
import { CREATION_STEPS, type CreationStep } from "@/lib/creation-steps";

/**
 * Compte une étape de la création sans compte (Admin > Acquisition).
 *
 * Un simple nombre par jour, sans identifiant : rien ne relie deux étapes entre
 * elles côté serveur. Ce qui est déjà compté est noté dans l'invitation elle-même,
 * pour qu'un retour en arrière ou un rechargement ne compte pas deux fois.
 * Rien ne part pour qui a refusé la mesure d'audience.
 *
 * Une étape n'est comptée qu'après celles d'avant : un thème choisi sur le site
 * attend que le visiteur ait répondu aux autres questions.
 */
export function reachStep(
  step: Exclude<CreationStep, "saved">,
  draft: CreationDraft | null = readCreation(),
) {
  if (!draft || analyticsRefused()) return;
  const before = draft.counted ?? 0;
  const at = CREATION_STEPS.indexOf(step);
  if (at < before) return;
  // L'aperçu ne s'ouvre qu'une fois tout répondu, même pour une invitation
  // commencée avant ce comptage.
  const done = new Set<string>(
    step === "preview" || step === "account"
      ? CREATION_STEPS.slice(0, at + 1)
      : [...(draft.done ?? []), step],
  );
  let counted = before;
  while (counted < CREATION_STEPS.length - 1 && done.has(CREATION_STEPS[counted])) counted++;
  if (readCreation()?.id === draft.id) updateCreation({ done: [...done], counted });
  const steps = CREATION_STEPS.slice(before, counted) as Exclude<CreationStep, "saved">[];
  if (steps.length === 0) return;
  void import("@/lib/creation.functions")
    .then(({ countCreationSteps }) =>
      countCreationSteps({ data: { steps, family: draft.family, source: draft.source } }),
    )
    // Un compte manqué ne gêne jamais le visiteur.
    .catch(() => undefined);
}

/** À joindre à l'enregistrement : absent, il n'est pas compté. */
export const savedCount = (draft: CreationDraft | null) =>
  analyticsRefused() ? undefined : { source: draft?.source };
