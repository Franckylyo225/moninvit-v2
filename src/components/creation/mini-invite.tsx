import { useMemo } from "react";
import { ThemePreviewSurface } from "@/components/onboarding/theme-preview";
import { creationPreview } from "@/lib/creation-preview";
import type { CreationDraft } from "@/lib/creation-draft";
import type { ThemeId } from "@/lib/wedding-store";

/** La vraie invitation en petit, dans son téléphone légèrement penché (comme V3.06). */
export function MiniInvite({ draft }: { draft: CreationDraft }) {
  const theme = (draft.theme || draft.look || "rose-elegance") as ThemeId;
  const view = useMemo(() => creationPreview(draft, theme), [draft, theme]);
  return (
    <div
      className="h-[214px] w-[108px] shrink-0 -rotate-4 rounded-[24px] bg-v3-ink p-[5px] shadow-[0_22px_44px_rgba(22,17,15,.22)]"
      aria-hidden="true"
      inert
    >
      <div className="relative h-full overflow-hidden rounded-[19px] bg-white">
        <div className="absolute top-0 left-0 h-[812px] w-[390px] origin-top-left scale-[0.2513] overflow-hidden">
          <ThemePreviewSurface
            themeSlug={theme}
            previewCouple={view.couple as never}
            ceremonies={view.ceremonies}
          />
        </div>
      </div>
    </div>
  );
}
