import React, { useMemo } from "react";
import type { Couple } from "@/legacy-v1/lib/wedding-store";
import { resolveTheme, themeCssVars, type ResolvedTheme } from "@/legacy-v1/lib/wedding-theme";
import { ThemeBackground } from "@/legacy-v1/components/public/ThemeBackground";
import { useWeddingFonts } from "@/legacy-v1/hooks/use-wedding-fonts";

type ThemeCouple = Pick<
  Couple,
  | "theme"
  | "palette"
  | "accentColor"
  | "backgroundBase"
  | "accent"
  | "secondaryColor"
  | "ornamentColor"
  | "textColor"
  | "customFontTitle"
  | "customFontBody"
>;

interface Props {
  couple: ThemeCouple;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  /**
   * Extra data-* attributes forwarded to the wrapper (e.g. data-bg-override
   * is set automatically). Use for scoping selectors from the editor.
   */
  dataAttrs?: Record<string, string | undefined>;
}

/**
 * Single source of truth for applying wedding theme CSS variables.
 *
 * Emits `--wedding-*` custom properties as an inline style on the wrapper so
 * every descendant (templates, RSVP form, particles overlay…) inherits the
 * exact same values in the inline editor, the "Vue visiteur" and the public
 * `/e/$slug` page. Avoids drifting between routes that used to inject
 * `<style>:root{…}</style>` versus mutate `document.documentElement`.
 */
export function ThemeRoot({ couple, className, style, children, dataAttrs }: Props) {
  useWeddingFonts(couple);
  const resolved = useResolvedTheme(couple);
  const vars = useMemo(() => themeCssVars(resolved) as unknown as React.CSSProperties, [resolved]);
  return (
    <div
      className={"wedding-typography relative " + (className ?? "")}
      data-theme={resolved.themeSlug}
      data-bg-override={couple.backgroundBase ? "" : undefined}
      data-text-override={couple.textColor ? "" : undefined}
      {...dataAttrs}
      style={{ backgroundColor: resolved.bg, ...vars, ...style }}
    >
      <ThemeBackground theme={resolved.themeSlug} accent={resolved.accent} />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function useResolvedTheme(couple: ThemeCouple): ResolvedTheme {
  return useMemo(
    () => resolveTheme(couple),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      couple.theme,
      couple.palette,
      couple.accentColor,
      couple.backgroundBase,
      couple.accent,
      couple.secondaryColor,
      couple.ornamentColor,
      couple.textColor,
      couple.customFontTitle,
      couple.customFontBody,
    ],
  );
}
