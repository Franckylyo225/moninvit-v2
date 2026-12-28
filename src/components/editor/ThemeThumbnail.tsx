import { useState } from "react";
import { THEMES, BACKGROUNDS, type BackgroundSlug } from "@/lib/wedding-theme";
import { THEME_THUMBNAIL_URL } from "@/lib/theme-thumbnails";
import type { ThemeId } from "@/lib/wedding-store";

interface ThemeThumbnailProps {
  theme: ThemeId;
  /** Ratio 3/4 by default; card sizes itself to its container width. */
  className?: string;
}

function bgHex(slug: BackgroundSlug): string {
  return BACKGROUNDS.find((b) => b.slug === slug)?.hex ?? "#F5EFE7";
}

/**
 * Capture du haut de page du thème. Si l'image ne se charge pas (réseau
 * instable), deux prénoms dans les couleurs et la police du thème.
 */
export function ThemeThumbnail({ theme, className }: ThemeThumbnailProps) {
  const t = THEMES[theme];
  const bg = bgHex(t.defaultBg);
  const src = THEME_THUMBNAIL_URL[theme];
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div
        className={"relative aspect-[3/4] w-full overflow-hidden " + (className ?? "")}
        style={{ background: bg }}
      >
        <img
          src={src}
          alt={`Aperçu du thème ${t.name}`}
          decoding="async"
          loading="lazy"
          onError={() => setFailed(true)}
          className={"absolute inset-0 h-full w-full object-cover object-top"}
        />
      </div>
    );
  }

  return <FallbackThumb theme={theme} className={className} />;
}

function FallbackThumb({ theme, className }: ThemeThumbnailProps) {
  const t = THEMES[theme];
  const bg = t.defaultBgHex ?? bgHex(t.defaultBg);
  const accent = t.defaultAccent;
  return (
    <div
      className={
        "relative flex aspect-[3/4] w-full flex-col items-center justify-center overflow-hidden px-2 text-center " +
        (className ?? "")
      }
      style={{ background: bg }}
    >
      <div className="relative z-10 flex flex-col items-center">
        <p
          className="text-[13px] leading-[1.05] italic"
          style={{ fontFamily: t.fontHeading, color: t.defaultText ?? "#1A1A1A" }}
        >
          Aïcha <span style={{ color: accent }}>&amp;</span> Loïc
        </p>
      </div>
    </div>
  );
}
