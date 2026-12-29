import { cleanLine } from "@/lib/creation-fields";
import { todayIso } from "@/lib/organisation";
import type { CreationDraft } from "@/lib/creation-draft";
import type { WizardPlace } from "@/components/onboarding/wizard-ui";

/** Les écrans de saisie, dans l'ordre. L'aperçu puis le compte viennent après. */
const STEPS = ["/creer/evenement", "/creer/prenoms", "/creer/dates", "/creer/theme"] as const;
export type CreationStep = (typeof STEPS)[number];
export type CreationPath = CreationStep | "/creer/apercu";

/** Un type ou un thème déjà choisi sur le site ne se redemande pas. */
export function creationSteps(d: Pick<CreationDraft, "preset" | "family" | "theme">) {
  return STEPS.filter(
    (s) =>
      !(s === "/creer/evenement" && d.preset.family && d.family) &&
      !(s === "/creer/theme" && d.preset.theme && d.theme),
  );
}

export function stepPlace(step: CreationStep, d: CreationDraft, editing: boolean): WizardPlace {
  const steps = creationSteps(d);
  const at = steps.indexOf(step);
  if (editing || at < 0) {
    return { step: steps.length, total: steps.length, back: "/creer/apercu" };
  }
  return { step: at + 1, total: steps.length, back: at > 0 ? steps[at - 1] : "/" };
}

export function nextPath(step: CreationStep, d: CreationDraft, editing: boolean): CreationPath {
  if (editing) return firstMissing(d) ?? "/creer/apercu";
  const steps = creationSteps(d);
  const after = STEPS.slice(STEPS.indexOf(step) + 1).find((s) => steps.includes(s));
  return after ?? firstMissing(d) ?? "/creer/apercu";
}

/** Un écran ouvert avant son tour : celui à remplir d'abord. */
export function missingBefore(step: CreationStep, d: CreationDraft): CreationStep | null {
  const missing = firstMissing(d);
  return missing && STEPS.indexOf(missing) < STEPS.indexOf(step) ? missing : null;
}

/** L'écran à remplir avant de pouvoir montrer l'invitation. */
export function firstMissing(d: CreationDraft): CreationStep | null {
  if (!d.family) return "/creer/evenement";
  if (!cleanLine(d.first) || (d.family === "mariage" && !cleanLine(d.second)))
    return "/creer/prenoms";
  // Question jamais posée. Un brouillon d'avant ce repère y a répondu s'il a déjà
  // choisi son thème ici.
  const dated = d.dated ?? (!!d.theme && !d.preset.theme);
  // Ou un brouillon repris après le jour prévu.
  if (d.date ? d.date < todayIso() : !dated) return "/creer/dates";
  if (!d.theme) return "/creer/theme";
  return null;
}
