import { createFileRoute } from "@tanstack/react-router";
import { useDeferredValue, useMemo } from "react";
import { ThemePreviewSurface } from "@/components/onboarding/theme-preview";
import { useCreation } from "@/lib/creation-draft";
import { creationPreview } from "@/lib/creation-preview";
import { THEMES } from "@/lib/wedding-theme";
import type { ThemeId } from "@/lib/wedding-store";

/**
 * L'écran du téléphone en direct du parcours de création : l'invitation du
 * brouillon, relue à chaque changement. Affichée dans une iframe du site, à la
 * largeur d'un vrai téléphone. Comme les autres `/theme-thumb`, sans bandeau,
 * sans mesure d'audience, et vide pour qui n'a pas de brouillon.
 */
export const Route = createFileRoute("/theme-thumb/brouillon")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Aperçu — MonInvit" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: DraftScreen,
});

function DraftScreen() {
  const draft = useDeferredValue(useCreation());
  const theme = (draft?.look || draft?.theme) as ThemeId | undefined;
  const known = theme && THEMES[theme] ? theme : null;
  const view = useMemo(
    () =>
      draft && known
        ? creationPreview({ ...draft, family: draft.lookFamily ?? draft.family }, known)
        : null,
    [draft, known],
  );
  if (!view || !known) return null;
  return (
    <ThemePreviewSurface
      themeSlug={known}
      previewCouple={view.couple as never}
      ceremonies={view.ceremonies}
    />
  );
}
