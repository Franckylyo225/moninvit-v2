import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import { THEME_THUMBNAIL_URL, thumbnailFocus } from "@/lib/theme-thumbnails";
import { THEMES, resolveTheme } from "@/lib/wedding-theme";
import type { Couple, ThemeId } from "@/lib/wedding-store";
import { cn } from "@/lib/utils";

/** Les autres styles, essayés sur sa propre invitation sans quitter l'aperçu. */
export function StyleStrip({
  list,
  tier,
  current,
  wrap,
  onPick,
}: {
  list: ThemeId[];
  tier: (id: ThemeId) => string;
  current: ThemeId;
  /** Sur ordinateur : une grille au lieu d'une bande. */
  wrap?: boolean;
  onPick: (id: ThemeId) => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rail.current?.querySelector<HTMLElement>('[aria-checked="true"]');
    const box = rail.current;
    if (el && box) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.clientWidth) / 2;
  }, []);

  return (
    <div
      ref={rail}
      role="radiogroup"
      aria-label="Style de l'invitation"
      className={cn(
        "relative flex gap-2.5",
        wrap
          ? "max-h-[292px] flex-wrap overflow-y-auto p-1"
          : "overflow-x-auto px-5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      )}
    >
      {list.map((id) => {
        const on = id === current;
        const thumb = THEME_THUMBNAIL_URL[id];
        const premium = tier(id) === "premium";
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${THEMES[id].name}, ${premium ? "Premium" : "Standard"}`}
            onClick={() => onPick(id)}
            className="w-[76px] shrink-0 text-center"
          >
            <span
              className="relative block h-[104px] overflow-hidden rounded-[18px] transition-shadow"
              style={{
                background: resolveTheme({ theme: id } as Couple).bg,
                boxShadow: on ? "0 0 0 2px #F6F3EF, 0 0 0 4px #16110F" : "0 0 0 1px #E7E0DA",
              }}
            >
              {thumb ? (
                <img
                  src={thumb}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={cn(
                    "size-full object-cover",
                    thumbnailFocus(id) === "top" ? "object-top" : "object-center",
                  )}
                />
              ) : null}
              {premium ? (
                <span className="absolute top-1.5 right-1.5 grid size-[22px] place-items-center rounded-full bg-v3-ink text-v3-gold">
                  <Sparkles size={11} aria-hidden="true" />
                </span>
              ) : null}
            </span>
            <span
              className={cn(
                "mt-1.5 block truncate text-[12px]",
                on ? "font-bold" : "font-semibold text-v3-muted",
              )}
            >
              {THEMES[id].name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
