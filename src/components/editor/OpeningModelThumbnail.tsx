import { useLayoutEffect, useMemo, useRef, useState } from "react";
import coupleFront from "@/assets/couples/front-view-smiley-couple-posing-together.jpg.asset.json";
import coupleEmbraced from "@/assets/couples/side-view-embraced-smiley-couple.jpg.asset.json";
import ring from "@/assets/engagement-ring.jpg.asset.json";
import bouquet from "@/assets/hero-bouquet.jpg.asset.json";
import { InvitationSplash } from "@/components/public/InvitationSplash";
import { ModelArcheFloral } from "@/components/public/opening/ModelArcheFloral";
import { ModelChiffresGeants } from "@/components/public/opening/ModelChiffresGeants";
import { ModelEditorialDate } from "@/components/public/opening/ModelEditorialDate";
import { ModelMonogramme } from "@/components/public/opening/ModelMonogramme";
import { ModelPrenomsXxl } from "@/components/public/opening/ModelPrenomsXxl";
import { ModelSaveTheDate } from "@/components/public/opening/ModelSaveTheDate";
import { ModelOlive } from "@/components/public/opening/ModelOlive";
import { ModelPresse } from "@/components/public/opening/ModelPresse";
import { ModelRomantique } from "@/components/public/opening/ModelRomantique";
import {
  OPENING_EFFECT_LABEL,
  formatOpeningDate,
  openingModelMeta,
  type LegacyOpeningModel,
  type OpeningModel,
  type OpeningModelProps,
  type OpeningEffect,
} from "@/components/public/opening/types";
import { resolveOpening } from "@/components/public/opening/config";
import type { Ceremony, Couple } from "@/lib/wedding-store";
import { DcOpening } from "@/components/public/opening/dc/DcOpening";
import { dcEventData } from "@/components/public/opening/dc/values";
import { hasThemedOpening, THEMED_OPENING_ID } from "@/components/public/opening/themed";
import { ThemedOpening } from "@/components/public/opening/themed/ThemedOpening";
import type { ResolvedTheme } from "@/lib/wedding-theme";

const DEMO_PHOTOS: Record<LegacyOpeningModel, string> = {
  classique: bouquet.url,
  presse: coupleFront.url,
  olive: ring.url,
  arche_floral: coupleEmbraced.url,
  romantique: coupleFront.url,
  editorial_date: bouquet.url,
  prenoms_xxl: coupleEmbraced.url,
  chiffres_geants: coupleFront.url,
  save_the_date: bouquet.url,
  monogramme: ring.url,
};

const MODELS = {
  presse: ModelPresse,
  olive: ModelOlive,
  arche_floral: ModelArcheFloral,
  romantique: ModelRomantique,
  editorial_date: ModelEditorialDate,
  prenoms_xxl: ModelPrenomsXxl,
  chiffres_geants: ModelChiffresGeants,
  save_the_date: ModelSaveTheDate,
  monogramme: ModelMonogramme,
} as const;

/** La photo réelle du couple, ou une image de démonstration pour ne rien montrer de vide. */
export function previewPhotoFor(model: OpeningModel, couple: Couple): string | null {
  // Les modèles des maquettes ont leurs propres photos d'exemple (DcOpening).
  return resolveOpening(couple).photoUrl || DEMO_PHOTOS[model as LegacyOpeningModel] || null;
}

function numericDate(date?: string | null): string {
  if (!date) return "12 / 09 / 26";
  // Le jour tel quel : lu en temps universel, il reculerait d'un jour en Amérique.
  const parsed = new Date(`${date.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "12 / 09 / 26";
  return [
    String(parsed.getDate()).padStart(2, "0"),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getFullYear()).slice(-2),
  ].join(" / ");
}

interface Props {
  model: OpeningModel;
  couple: Couple;
  theme: ResolvedTheme;
  family?: string;
  ceremonies?: Ceremony[];
}

export function OpeningModelThumbnail(props: Props) {
  const { couple, family = "mariage" } = props;
  if (props.model === THEMED_OPENING_ID && hasThemedOpening(couple.theme))
    return (
      <div className="opening-model-thumbnail" aria-hidden>
        <ThemedOpening
          mode="thumb"
          theme={couple.theme!}
          couple={couple}
          family={family}
          photoUrl={resolveOpening(couple, family).photoUrl}
        />
      </div>
    );
  if (openingModelMeta(props.model).designed) return <DesignedThumbnail {...props} />;
  return <LegacyThumbnail {...props} />;
}

function DesignedThumbnail({ model, couple, family = "mariage", ceremonies }: Props) {
  const opening = resolveOpening(couple, family);
  const data = useMemo(
    () => dcEventData(couple, ceremonies, family, opening.quote),
    [couple, ceremonies, family, opening.quote],
  );
  return (
    <div className="opening-model-thumbnail" aria-hidden>
      <DcOpening
        mode="thumb"
        modelId={model}
        family={family}
        data={data}
        photoUrl={opening.photoUrl}
        samplePhotos
      />
    </div>
  );
}

function LegacyThumbnail({ model, couple, theme }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  const meta = openingModelMeta(model);
  const opening = resolveOpening(couple);
  const photoUrl = previewPhotoFor(model, couple);
  // La vignette du modèle actif montre le geste réellement enregistré ; les
  // autres montrent celui pour lequel elles ont été dessinées.
  const effect: OpeningEffect = model === opening.model ? opening.effect : meta.defaultEffect;

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const resize = () => setScale(frame.clientWidth / 393);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const shared: OpeningModelProps = {
    partner1Name: couple.partner1Name || "Aïcha",
    partner2Name: couple.partner2Name || "Loïc",
    dateLabel: formatOpeningDate(couple.eventDate) || "12 septembre 2026",
    numericDate: numericDate(couple.eventDate),
    city: couple.city || "Abidjan",
    photoUrl: photoUrl ?? undefined,
    color: (model === opening.model ? opening.color : meta.defaultColor) || theme.accent,
    accent: theme.accent,
    fontHeading: theme.fontHeading,
    fontBody: theme.fontBody,
    showDate: opening.showDate,
    effectLabel: OPENING_EFFECT_LABEL[effect],
    effect,
    quote: opening.quote,
    textTone: opening.textTone,
  };

  let visual;
  if (model === "classique") {
    visual = (
      <InvitationSplash
        compact
        partner1Name={shared.partner1Name}
        partner2Name={shared.partner2Name}
        eventDate={couple.eventDate}
        city={shared.city}
        theme={theme}
        bgMode="image"
        bgImageUrl={photoUrl}
        kicker={opening.kicker}
        tapLabel={opening.tapLabel}
        showDate={shared.showDate}
        effect={effect}
        onDone={() => undefined}
      />
    );
  } else {
    const Model = MODELS[model as keyof typeof MODELS];
    visual = <Model {...shared} />;
  }

  return (
    <div ref={frameRef} className="opening-model-thumbnail" aria-hidden>
      <div className="opening-model-thumbnail-stage" style={{ transform: `scale(${scale})` }}>
        {visual}
      </div>
    </div>
  );
}
