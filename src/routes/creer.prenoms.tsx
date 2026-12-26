import { createFileRoute, Link } from "@tanstack/react-router";
import { editSearch, useStep } from "@/components/creation/use-step";
import { NamesStep } from "@/components/onboarding/steps/names-step";
import { WIZARD_FAMILIES } from "@/components/onboarding/wizard-ui";
import { updateCreation } from "@/lib/creation-draft";
import { THEMES } from "@/lib/wedding-theme";
import type { ThemeId } from "@/lib/wedding-store";

export const Route = createFileRoute("/creer/prenoms")({
  validateSearch: editSearch,
  component: NamesScreen,
});

function NamesScreen() {
  const { retour } = Route.useSearch();
  const s = useStep("/creer/prenoms", !!retour);
  if (!s || !s.draft.family) return null;
  const { draft } = s;
  const family = s.draft.family;
  const label = WIZARD_FAMILIES.find((f) => f.family === draft.family)?.label;
  const theme = draft.preset.theme ? THEMES[draft.theme as ThemeId]?.name : null;

  return (
    <NamesStep
      key={draft.id}
      place={s.place}
      besidePhone
      family={family}
      initial={{ first: draft.first, second: draft.second }}
      note={
        draft.preset.family && !retour ? (
          <p className="mt-2 flex min-h-11 items-center gap-2 text-[14px] font-semibold">
            <span className="min-w-0 truncate">
              {label}
              {theme ? `, thème ${theme}` : ""}
            </span>
            <Link
              to="/creer/evenement"
              className="inline-flex min-h-11 items-center px-1.5 font-bold text-v3-muted underline underline-offset-[3px]"
            >
              Changer
            </Link>
          </p>
        ) : null
      }
      // Gardé à chaque lettre : fermer l'onglet ne coûte rien.
      onChange={(first, second) => updateCreation({ first, second })}
      onSubmit={(first, second) => s.submit({ first, second })}
    />
  );
}
