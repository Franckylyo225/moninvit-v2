import { useEffect, useMemo } from "react";
import { Check, X } from "lucide-react";
import type { Couple, ThemeId, useWedding } from "@/lib/wedding-store";
import { buildPageModel } from "@/lib/page-model";
import { THEMES, resolveTheme } from "@/lib/wedding-theme";
import { TemplatePending, useTemplate } from "@/components/invitation-templates/use-template";
import { couplePhotoForTheme } from "@/lib/couple-photos";
import { placeholderNamesFor } from "@/lib/ceremony-meta";
import { ThemeRoot } from "@/components/theme/ThemeRoot";

/**
 * Aperçu d'un thème avec les données saisies dans le wizard : rendu réel du
 * gabarit, en plein écran. Les champs encore vides prennent des valeurs
 * d'exemple, la photo celle du thème.
 */

export function ThemePreviewSurface({
  themeSlug,
  previewCouple,
  ceremonies,
}: {
  themeSlug: ThemeId;
  previewCouple: PreviewCouple;
  ceremonies: ReturnType<typeof useWedding>["ceremonies"];
}) {
  const { Template, shown, failed, retry } = useTemplate(themeSlug);
  // Même calcul que la page publique (voir `page-model`).
  const model = useMemo(
    () => buildPageModel(previewCouple as Couple, ceremonies),
    [previewCouple, ceremonies],
  );
  const resolved = useMemo(() => resolveTheme(model.couple), [model.couple]);
  const themedCouple = useMemo(
    () => ({ ...model.couple, accent: resolved.accent }),
    [model.couple, resolved.accent],
  );

  return (
    <ThemeRoot couple={previewCouple} className="transition-colors duration-300 ease-out">
      {Template && shown === themeSlug ? (
        <Template couple={themedCouple} ceremonies={model.ceremonies} rsvpSlot={null} />
      ) : (
        <TemplatePending failed={failed} onRetry={retry} />
      )}
    </ThemeRoot>
  );
}

export function ThemePreviewOverlay({
  themeSlug,
  previewCouple,
  ceremonies,
  onClose,
  onConfirm,
}: {
  themeSlug: ThemeId;
  previewCouple: PreviewCouple;
  ceremonies: ReturnType<typeof useWedding>["ceremonies"];
  onClose: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const themeName = THEMES[themeSlug].name;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-background animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={`Aperçu du thème ${themeName}`}
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer l'aperçu"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-v3-border bg-white"
        >
          <X size={18} />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <p className="text-[9px] font-medium uppercase tracking-[0.25em] text-muted-foreground">
            Aperçu
          </p>
          <p className="truncate font-serif text-sm italic">{themeName}</p>
        </div>
        <div className="size-11 shrink-0" aria-hidden />
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain">
        <ThemePreviewSurface
          themeSlug={themeSlug}
          previewCouple={previewCouple}
          ceremonies={ceremonies}
        />
      </div>

      <div className="shrink-0 border-t border-border bg-background/95 px-4 py-3 backdrop-blur [padding-bottom:calc(env(safe-area-inset-bottom)+0.75rem)]">
        <button
          type="button"
          onClick={onConfirm}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-pilule bg-v3-ink px-5 text-[16px] font-bold text-white"
        >
          <Check size={16} strokeWidth={2.5} />
          Choisir ce thème
        </button>
      </div>
    </div>
  );
}

export type PreviewCouple = ReturnType<typeof usePreviewCouple>;

/**
 * Builds the couple handed to the preview: the real data entered during
 * onboarding, with per-event-type placeholder names and the theme's demo photo
 * standing in for anything still blank. Shared by the inline preview and the
 * full-screen overlay so the two can never drift apart.
 */
export function usePreviewCouple(
  couple: ReturnType<typeof useWedding>["couple"],
  themeSlug: ThemeId,
) {
  const {
    partner1Name,
    partner2Name,
    eventDate,
    city,
    customFontTitle,
    customFontBody,
    eventType,
    heroImageUrl,
  } = couple;

  return useMemo(() => {
    const fallback = placeholderNamesFor(eventType);
    return {
      ...emptyPreviewCouple(),
      partner1Name: partner1Name || fallback.partner1Name,
      partner2Name: partner2Name || fallback.partner2Name,
      eventDate: eventDate || "2027-02-14",
      city: city || "Abidjan",
      // Without a photo the preview reads poorer than its own thumbnails; this
      // is the same demo pool the thumbnail generator already uses.
      heroImageUrl: heroImageUrl || couplePhotoForTheme(themeSlug),
      theme: themeSlug,
      customFontTitle,
      customFontBody,
    };
  }, [
    partner1Name,
    partner2Name,
    eventDate,
    city,
    customFontTitle,
    customFontBody,
    eventType,
    heroImageUrl,
    themeSlug,
  ]);
}

function emptyPreviewCouple() {
  return {
    partner1Name: "",
    partner2Name: "",
    eventDate: "",
    rsvpDeadline: undefined,
    city: "Abidjan",
    introMessage:
      "Sous le soleil, nous scellons notre promesse. Nous vous invitons à célébrer cette union.",
    templateId: "terracotta" as const,
    theme: "rose-elegance" as ThemeId,
    isPublished: false,
    isLocked: false,
    countdownEnabled: true,
    countdownUnits: ["days", "hours", "minutes", "seconds"] as Array<
      "days" | "hours" | "minutes" | "seconds"
    >,
  };
}
