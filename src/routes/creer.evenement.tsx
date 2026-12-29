import { trackCreation } from "@/lib/creation-analytics";
import { createFileRoute } from "@tanstack/react-router";
import { useCreationCatalog } from "@/components/creation/catalog-context";
import { editSearch, useStep } from "@/components/creation/use-step";
import { EventTypeStep } from "@/components/onboarding/steps/event-type-step";
import { themesForFamily } from "@/components/onboarding/steps/theme-step";
import { updateCreation } from "@/lib/creation-draft";
import type { ThemeId } from "@/lib/wedding-store";

export const Route = createFileRoute("/creer/evenement")({
  validateSearch: editSearch,
  component: TypeScreen,
});

function TypeScreen() {
  const { retour } = Route.useSearch();
  const { prices, themes } = useCreationCatalog();
  const s = useStep("/creer/evenement", !!retour);
  if (!s) return null;
  return (
    <EventTypeStep
      place={s.place}
      prices={prices}
      initial={s.draft.family}
      // Sur ordinateur, l'invitation d'à côté change de visage tout de suite.
      onPick={(family) =>
        updateCreation({ look: themesForFamily(themes, family).list[0], lookFamily: family })
      }
      onSubmit={(family) => {
        const fits = themesForFamily(themes, family).list.includes(s.draft.theme as ThemeId);
        // Un autre type : une mariée n'est pas un nom d'entreprise, on redemande.
        const changed = !!s.draft.family && s.draft.family !== family;
        s.submit({
          family,
          ...(changed ? { first: "", second: "" } : {}),
          lookFamily: undefined,
          theme: fits ? s.draft.theme : "",
          preset: { theme: fits && s.draft.preset.theme },
        });
        trackCreation("event_type_selected", { step: "type" });
      }}
    />
  );
}
