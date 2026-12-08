import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { EditorEvent } from "@/lib/event.functions";
import { updateEvent } from "@/lib/event.functions";

interface Props {
  event: EditorEvent;
  onDirty: () => void;
  onSaved: () => void;
}

const ACCENT_PRESETS = ["#E82050", "#C6A15B", "#1A7A5C", "#2563EB", "#7C3AED", "#D97706"];

export function ColorsPanel({ event, onDirty, onSaved }: Props) {
  const [accent, setAccent] = useState(event.accentColor || event.accent || "#E82050");
  const isPremium = event.tier === "premium";

  const saveAccent = async (color: string) => {
    setAccent(color);
    onDirty();
    await updateEvent({ data: { eventId: event.id, updates: { accentColor: color } } });
    onSaved();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Accent color — available in Standard */}
      <div>
        <div className="flex items-center justify-between">
          <p className="text-[15px] font-bold">Accent</p>
          <span className="text-[12px] text-encre-500">Modifiable en Standard</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {ACCENT_PRESETS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => saveAccent(c)}
              className={`size-10 rounded-full border-2 transition ${
                accent === c ? "border-encre-900 ring-2 ring-encre-900 ring-offset-2" : "border-encre-200"
              }`}
              style={{ background: c }}
            />
          ))}
          <label className="grid size-10 cursor-pointer place-items-center rounded-full border-2 border-dashed border-encre-300 text-[18px] text-encre-400">
            +
            <input
              type="color"
              value={accent}
              onChange={(e) => saveAccent(e.target.value)}
              className="sr-only"
            />
          </label>
        </div>
        <p className="mt-2 text-[12px] text-encre-500">
          Le texte posé sur l'accent est assombri automatiquement pour rester lisible.
        </p>
      </div>

      {/* Premium colors */}
      <div className="rounded-carte bg-champagne-500/8 px-4 py-3.5">
        <p className="flex items-center gap-2 text-[12px] font-bold">
          <span className="inline-flex items-center gap-1 rounded-pilule bg-champagne-500 px-2 py-0.5 text-[10px] text-white">
            <Sparkles className="size-3" /> Inclus dans Premium
          </span>
          <span className="text-encre-500">
            +{event.family === "mariage" || event.family === "entreprise" ? "5 000" : "3 000"} F
          </span>
        </p>
      </div>

      {[
        { label: "Couleur profonde", value: event.secondaryColor, key: "secondaryColor" },
        { label: "Ornement", value: event.ornamentColor, key: "ornamentColor" },
        { label: "Fond", value: event.backgroundBase, key: "backgroundBase" },
      ].map((item) => (
        <div key={item.key} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className="size-8 rounded-full border border-encre-200"
              style={{ background: item.value || "#E0D8D2" }}
            />
            <span className="text-[14px] font-bold">{item.label}</span>
          </div>
          {isPremium ? (
            <span className="text-[13px] text-encre-500">{item.value || "auto"}</span>
          ) : (
            <span className="text-[13px] font-bold text-champagne-700">Essayer</span>
          )}
        </div>
      ))}

      {/* Typography — Premium */}
      <div>
        <p className="mb-1 font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
          Typographie
        </p>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[14px] font-bold">Titres</p>
              <p className="text-[12px] text-encre-500">{event.customFontTitle || "Défaut du thème"}</p>
            </div>
            {!isPremium && <span className="text-[13px] font-bold text-champagne-700">Essayer</span>}
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[14px] font-bold">Texte</p>
              <p className="text-[12px] text-encre-500">{event.customFontBody || "Défaut du thème"}</p>
            </div>
            {!isPremium && <span className="text-[13px] font-bold text-champagne-700">Essayer</span>}
          </div>
        </div>
      </div>

      {!isPremium && (
        <p className="rounded-carte bg-encre-100 px-3.5 py-2.5 text-[13px] text-encre-500">
          <strong className="inline-flex items-center gap-1">
            <Sparkles className="size-3.5 text-champagne-500" /> Premium
          </strong>{" "}
          Au-delà de l'accent, les couleurs et polices sont incluses dans Premium.
        </p>
      )}
    </div>
  );
}
