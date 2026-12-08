import { Sparkles } from "lucide-react";
import type { EditorEvent } from "@/lib/event.functions";

interface Props {
  event: EditorEvent;
  onDirty: () => void;
  onSaved: () => void;
}

export function PhotosPanel({ event, onDirty, onSaved }: Props) {
  const isPremium = event.tier === "premium";

  return (
    <div className="flex flex-col gap-6">
      {/* Main photo */}
      <div>
        <p className="text-[15px] font-bold">Photo principale</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-champ bg-champagne-500/15">
            {event.heroImageUrl ? (
              <img src={event.heroImageUrl} alt="" className="size-full object-cover" />
            ) : (
              <span className="text-[10px] text-encre-400">Photo</span>
            )}
          </div>
          <div className="flex-1">
            <p className="text-[14px] font-bold">
              {event.heroImageUrl ? "Cadrage en cours" : "Aucune photo"}
            </p>
            <p className="text-[12px] text-green-600">
              {event.heroImageUrl
                ? "Nette · allégée pour la 4G"
                : "Importez votre photo de couple"}
            </p>
          </div>
          <button
            type="button"
            className="rounded-pilule border border-encre-200 px-3 py-1.5 text-[13px] font-bold text-encre-700"
          >
            Changer
          </button>
        </div>
      </div>

      {/* Gallery — Premium */}
      <div>
        <div className="flex items-center gap-2">
          <p className="text-[15px] font-bold">Galerie</p>
          {!isPremium && (
            <span className="inline-flex items-center gap-1 rounded-pilule bg-champagne-500 px-2 py-0.5 text-[10px] font-bold text-white">
              <Sparkles className="size-3" /> Premium
            </span>
          )}
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {(event.galleryImages || []).slice(0, 4).map((url, i) => (
            <div key={i} className="aspect-square overflow-hidden rounded-champ bg-champagne-500/15">
              <img src={url} alt="" className="size-full object-cover" />
            </div>
          ))}
          {(event.galleryImages || []).length > 4 && (
            <div className="grid aspect-square place-items-center rounded-champ bg-champagne-500/15 text-[13px] font-bold text-encre-500">
              +{event.galleryImages!.length - 4}
            </div>
          )}
          {(event.galleryImages || []).length === 0 && (
            <div className="col-span-4 rounded-carte bg-encre-100 px-4 py-6 text-center text-[13px] text-encre-500">
              Ajoutez des photos à votre galerie
            </div>
          )}
        </div>
      </div>

      {/* Story photos — Premium */}
      <div>
        <div className="flex items-center gap-2">
          <p className="text-[15px] font-bold">Notre histoire</p>
          {!isPremium && (
            <span className="inline-flex items-center gap-1 rounded-pilule bg-champagne-500 px-2 py-0.5 text-[10px] font-bold text-white">
              <Sparkles className="size-3" /> Premium
            </span>
          )}
        </div>
        <p className="mt-1 text-[12px] text-encre-500">
          {event.storyEnabled ? "2 photos" : "Activez la section pour ajouter des photos"}
        </p>
      </div>
    </div>
  );
}
