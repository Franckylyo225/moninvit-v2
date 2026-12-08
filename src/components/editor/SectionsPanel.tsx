import { useState } from "react";
import { ChevronRight, Heart, BookOpen, Image, Shirt, Sparkles } from "lucide-react";
import type { EditorEvent } from "@/lib/event.functions";
import { updateEvent } from "@/lib/event.functions";

interface Props {
  event: EditorEvent;
  onDirty: () => void;
  onSaved: () => void;
}

interface SectionDef {
  key: string;
  label: string;
  desc: string;
  icon: typeof Heart;
  field: keyof EditorEvent;
  premium: boolean;
}

const SECTIONS: SectionDef[] = [
  { key: "story", label: "Notre histoire", desc: "En essai · visible dans l'aperçu", icon: Heart, field: "storyEnabled", premium: true },
  { key: "guestbook", label: "Livre d'or", desc: "Les mots de vos invités, pour vous seuls", icon: BookOpen, field: "hasGuestbook", premium: true },
  { key: "gallery", label: "Galerie", desc: "Vos photos, en mosaïque", icon: Image, field: "galleryEnabled", premium: true },
  { key: "dresscode", label: "Dress code", desc: "Couleurs et tenue souhaitées", icon: Shirt, field: "dressCodeEnabled", premium: true },
];

export function SectionsPanel({ event, onDirty, onSaved }: Props) {
  const isPremium = event.tier === "premium";
  const priceDiff = event.family === "mariage" || event.family === "entreprise" ? 5000 : 3000;

  const enabledPremiumCount = SECTIONS.filter(
    (s) => s.premium && event[s.field as keyof EditorEvent]
  ).length;

  const toggleSection = async (field: string, current: boolean) => {
    onDirty();
    await updateEvent({ data: { eventId: event.id, updates: { [field]: !current } } });
    onSaved();
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Base sections */}
      <button
        type="button"
        className="flex items-center justify-between rounded-carte bg-white px-4 py-3.5 ring-1 ring-encre-100"
      >
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-champ bg-encre-100 text-encre-500">
            <ChevronRight className="size-5" />
          </div>
          <div className="text-left">
            <p className="text-[14px] font-bold">4 sections de base</p>
            <p className="text-[12px] text-encre-500">Héro, programme, infos pratiques, réponses</p>
          </div>
        </div>
        <ChevronRight className="size-5 text-encre-400" />
      </button>

      {/* Premium sections */}
      <div className="rounded-carte bg-champagne-500/8 px-4 py-3.5">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-[12px] font-bold">
            <span className="inline-flex items-center gap-1 rounded-pilule bg-champagne-500 px-2 py-0.5 text-[10px] text-white">
              <Sparkles className="size-3" /> Sections Premium
            </span>
          </p>
          <span className="text-[13px] text-encre-500">
            +{new Intl.NumberFormat("fr-FR").format(priceDiff)} F
          </span>
        </div>
        <p className="mt-1.5 text-[13px] text-encre-500">
          Activez-les pour les voir sur votre page. Incluses à la publication en Premium.
        </p>
      </div>

      {/* Section toggles */}
      <div className="flex flex-col gap-1">
        {SECTIONS.map((s) => {
          const enabled = !!event[s.field as keyof EditorEvent];
          return (
            <div
              key={s.key}
              className="flex items-center justify-between rounded-carte px-4 py-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-champ bg-encre-100 text-encre-500">
                  <s.icon className="size-5" />
                </div>
                <div>
                  <p className="text-[14px] font-bold">{s.label}</p>
                  <p className="text-[12px] text-encre-500">
                    {enabled && !isPremium ? "En essai · visible dans l'aperçu" : s.desc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleSection(s.field, enabled)}
                className={`relative h-7 w-12 rounded-pilule transition ${
                  enabled ? "bg-framboise-500" : "bg-encre-200"
                }`}
              >
                <span
                  className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition ${
                    enabled ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Premium trial count */}
      {!isPremium && enabledPremiumCount > 0 && (
        <div className="flex items-center justify-between rounded-carte bg-white px-4 py-3 ring-1 ring-encre-100">
          <span className="text-[13px]">
            {enabledPremiumCount} section{enabledPremiumCount > 1 ? "s" : ""} en essai
          </span>
          <span className="text-[13px] font-bold text-champagne-700">
            {event.family === "mariage" ? "Mariage" : "Premium"} :{" "}
            {new Intl.NumberFormat("fr-FR").format(
              event.family === "mariage" || event.family === "entreprise" ? 14900 : 6900
            )}{" "}
            F
          </span>
        </div>
      )}
    </div>
  );
}
