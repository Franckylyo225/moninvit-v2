import { trackCreation } from "@/lib/creation-analytics";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMemo } from "react";
import { useCreationCatalog } from "@/components/creation/catalog-context";
import { editSearch, useStep } from "@/components/creation/use-step";
import { ThemeStep, themesForFamily } from "@/components/onboarding/steps/theme-step";
import { updateCreation } from "@/lib/creation-draft";
import { creationPreview } from "@/lib/creation-preview";
import type { ThemeId } from "@/lib/wedding-store";

export const Route = createFileRoute("/creer/theme")({
  validateSearch: editSearch,
  component: ThemeScreen,
});

function ThemeScreen() {
  const { retour } = Route.useSearch();
  const { themes } = useCreationCatalog();
  const router = useRouter();
  const s = useStep("/creer/theme", !!retour);
  const draft = s?.draft;
  const view = useMemo(
    () => (draft ? creationPreview(draft, (draft.theme || "rose-elegance") as ThemeId) : null),
    // Le thème regardé change le brouillon à chaque glissement : inutile ici.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [draft?.id, draft?.first, draft?.second, draft?.date, draft?.venue, draft?.city, draft?.theme],
  );
  if (!s || !draft?.family || !view) return null;
  return (
    <ThemeStep
      place={s.place}
      family={draft.family}
      themes={themes}
      onRetry={() => void router.invalidate()}
      couple={view.couple}
      ceremonies={view.ceremonies}
      startAt={(draft.theme || null) as ThemeId | null}
      onLook={(look) => updateCreation({ look })}
      onSubmit={(theme) => {
        s.submit({ theme, look: theme });
        const { tier } = themesForFamily(themes, draft.family!);
        trackCreation("theme_selected", {
          step: "theme",
          theme_tier: tier(theme) === "premium" ? "premium" : "standard",
        });
      }}
    />
  );
}
