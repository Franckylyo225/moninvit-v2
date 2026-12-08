import { Sparkles } from "lucide-react";
import type { EditorEvent } from "@/lib/event.functions";

interface Props {
  event: EditorEvent;
  onDirty: () => void;
  onSaved: () => void;
}

export function EffectsPanel({ event, onDirty, onSaved }: Props) {
  const isPremium = event.tier === "premium";

  const effects = [
    {
      label: "Page d'ouverture",
      desc: "Enveloppe animée avant l'invitation",
      enabled: event.hasOpeningEffect,
    },
    {
      label: "Particules",
      desc: "Pétales, coeurs ou confettis flottants",
      enabled: !!event.settings && "particleEffectSlug" in (event.settings as Record<string, unknown>),
    },
    {
      label: "Musique d'ambiance",
      desc: "Lecture automatique douce à l'ouverture",
      enabled: event.musicEnabled,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {!isPremium && (
        <div className="rounded-carte bg-champagne-500/8 px-4 py-3.5">
          <p className="flex items-center gap-2 text-[12px] font-bold">
            <span className="inline-flex items-center gap-1 rounded-pilule bg-champagne-500 px-2 py-0.5 text-[10px] text-white">
              <Sparkles className="size-3" /> Premium
            </span>
          </p>
          <p className="mt-1.5 text-[13px] text-encre-500">
            Les effets sont inclus en Premium. Essayez-les dans l'aperçu.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-1">
        {effects.map((fx) => (
          <div
            key={fx.label}
            className="flex items-center justify-between rounded-carte px-4 py-3.5"
          >
            <div>
              <p className="text-[14px] font-bold">{fx.label}</p>
              <p className="text-[12px] text-encre-500">{fx.desc}</p>
            </div>
            <div
              className={`relative h-7 w-12 rounded-pilule transition ${
                fx.enabled ? "bg-framboise-500" : "bg-encre-200"
              }`}
            >
              <span
                className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition ${
                  fx.enabled ? "left-[22px]" : "left-0.5"
                }`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
