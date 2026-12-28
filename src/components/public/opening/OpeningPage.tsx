import { Suspense, lazy, useMemo, type ComponentType, type ReactNode } from "react";
import { InvitationSplash } from "@/components/public/InvitationSplash";
import type { ResolvedTheme } from "@/lib/wedding-theme";
import type { Ceremony, Couple } from "@/lib/wedding-store";
import { DcOpening } from "./dc/DcOpening";
import { dcEventData } from "./dc/values";
import { OpeningShell } from "./OpeningShell";
import { hasThemedOpening, THEMED_OPENING_ID } from "./themed";
import { ThemedOpening } from "./themed/ThemedOpening";
import type { ResolvedOpening } from "./config";
import {
  OPENING_EFFECT_LABEL,
  formatOpeningDate,
  openingModelMeta,
  type OpeningModel,
  type OpeningModelProps,
} from "./types";

function formatNumericOpeningDate(date?: string | null): string {
  if (!date) return "-- / -- / --";
  const parsed = new Date(`${date.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return "-- / -- / --";
  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const year = String(parsed.getFullYear()).slice(-2);
  return `${day} / ${month} / ${year}`;
}

/** Chargement à la demande : seul le modèle choisi est téléchargé. */
const LAZY_MODELS: Partial<Record<OpeningModel, ComponentType<OpeningModelProps>>> = {
  presse: lazy(() => import("./ModelPresse")),
  olive: lazy(() => import("./ModelOlive")),
  arche_floral: lazy(() => import("./ModelArcheFloral")),
  romantique: lazy(() => import("./ModelRomantique")),
  editorial_date: lazy(() => import("./ModelEditorialDate")),
  prenoms_xxl: lazy(() => import("./ModelPrenomsXxl")),
  chiffres_geants: lazy(() => import("./ModelChiffresGeants")),
  save_the_date: lazy(() => import("./ModelSaveTheDate")),
  monogramme: lazy(() => import("./ModelMonogramme")),
};

interface Props {
  /** Réglages déjà repliés par `resolveOpening()`. */
  opening: ResolvedOpening;
  partner1Name: string;
  partner2Name: string;
  eventDate?: string | null;
  city?: string | null;
  theme: ResolvedTheme;
  greeting?: string | null;
  onDone: () => void;
  onOpenStart?: () => void;
  /** Modèles des maquettes : type d'événement, étapes et réglages de l'événement. */
  family?: string | null;
  couple?: Couple;
  ceremonies?: Ceremony[];
  /** Aperçu de l'éditeur : photos d'exemple quand l'événement n'en a pas. */
  samplePhotos?: boolean;
  /** Ce qu'on voit tant que le modèle se télécharge. */
  pending?: ReactNode;
}

export function OpeningPage({
  opening,
  partner1Name,
  partner2Name,
  eventDate,
  city,
  theme,
  greeting,
  onDone,
  onOpenStart,
  family,
  couple,
  ceremonies,
  samplePhotos,
  pending,
}: Props) {
  const meta = openingModelMeta(opening.model);
  const dcData = useMemo(
    () =>
      dcEventData(
        couple ?? { partner1Name, partner2Name, eventDate: eventDate ?? "", city: city ?? "" },
        ceremonies,
        family ?? "mariage",
        opening.quote,
      ),
    [couple, ceremonies, family, opening.quote, partner1Name, partner2Name, eventDate, city],
  );

  const slug = couple?.theme;
  if (meta.id === THEMED_OPENING_ID && couple && slug && hasThemedOpening(slug)) {
    return (
      <ThemedOpening
        mode="live"
        theme={slug}
        couple={couple}
        family={family ?? "mariage"}
        photoUrl={opening.photoUrl}
        greeting={greeting}
        onOpenStart={onOpenStart}
        onDone={onDone}
        pending={pending}
      />
    );
  }

  if (meta.designed) {
    return (
      <DcOpening
        mode="live"
        modelId={meta.id}
        family={family ?? "mariage"}
        data={dcData}
        photoUrl={opening.photoUrl}
        samplePhotos={samplePhotos}
        onOpenStart={onOpenStart}
        onDone={onDone}
        pending={pending}
      />
    );
  }

  if (meta.id === "classique") {
    return (
      <InvitationSplash
        partner1Name={partner1Name}
        partner2Name={partner2Name}
        eventDate={eventDate}
        city={city}
        theme={theme}
        effect={opening.effect}
        greeting={greeting}
        bgMode={opening.bgMode}
        bgColor={opening.bgColor}
        bgImageUrl={opening.photoUrl}
        kicker={opening.kicker}
        tapLabel={opening.tapLabel}
        showDate={opening.showDate}
        onDone={onDone}
        onOpenStart={onOpenStart}
      />
    );
  }

  const Model = LAZY_MODELS[meta.id];
  if (!Model) return null;

  const modelProps: OpeningModelProps = {
    partner1Name,
    partner2Name,
    dateLabel: formatOpeningDate(eventDate),
    numericDate: formatNumericOpeningDate(eventDate),
    city,
    photoUrl: opening.photoUrl,
    color: opening.color || theme.accent,
    accent: theme.accent,
    fontHeading: theme.fontHeading,
    fontBody: theme.fontBody,
    showDate: opening.showDate,
    greeting,
    effectLabel: OPENING_EFFECT_LABEL[opening.effect],
    effect: opening.effect,
    quote: opening.quote,
    textTone: opening.textTone,
  };

  return (
    <OpeningShell effect={opening.effect} onDone={onDone} onOpenStart={onOpenStart}>
      <Suspense fallback={pending ?? <div className="h-full w-full bg-background" />}>
        <Model {...modelProps} />
      </Suspense>
    </OpeningShell>
  );
}

export default OpeningPage;
