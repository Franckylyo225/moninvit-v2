import { useEffect, useMemo } from "react";
import { Check, X } from "lucide-react";
import type { Couple, EventType, ThemeId, useWedding } from "@/lib/wedding-store";
import { buildPageModel } from "@/lib/page-model";
import { THEMES, resolveTheme } from "@/lib/wedding-theme";
import { TemplatePending, useTemplate } from "@/components/invitation-templates/use-template";
import { couplePhotoForTheme } from "@/lib/couple-photos";
import { FIRST_MESSAGE, type CreationFamily } from "@/lib/creation-fields";
import { NAMES_HINT, SAMPLE_PHOTO } from "@/lib/creation-samples";
import { ThemeRoot } from "@/components/theme/ThemeRoot";

/**
 * Aperçu d'un thème avec les données saisies dans le wizard : rendu réel du
 * gabarit, en plein écran. Les champs encore vides prennent des valeurs
 * d'exemple, la photo celle du type d'événement.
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
 * L'événement montré dans l'aperçu : ce qui a été saisi, et des exemples propres
 * au type d'événement (noms, mot d'accueil, photo) pour ce qui manque encore.
 */
export function usePreviewCouple(
  couple: ReturnType<typeof useWedding>["couple"],
  themeSlug: ThemeId,
  family: CreationFamily,
) {
  const {
    partner1Name,
    partner2Name,
    eventDate,
    city,
    customFontTitle,
    customFontBody,
    introMessage,
    heroImageUrl,
  } = couple;

  return useMemo(() => {
    const [first, second] = NAMES_HINT[family];
    return {
      ...emptyPreviewCouple(),
      partner1Name: partner1Name || first,
      partner2Name: partner2Name || (partner1Name && family !== "mariage" ? "" : second),
      // Une fois les noms saisis, on ne montre plus que la vérité : pas de date
      // ni de ville inventées.
      eventDate: eventDate || (partner1Name ? "" : "2027-02-14"),
      city: city || (partner1Name ? "" : "Abidjan"),
      introMessage: introMessage || FIRST_MESSAGE[family],
      // La page lit la famille dans ce champ (voir `page-model`).
      eventType: family as unknown as EventType,
      heroImageUrl:
        heroImageUrl ||
        (family === "mariage" ? couplePhotoForTheme(themeSlug) : SAMPLE_PHOTO[family]),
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
    introMessage,
    family,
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
