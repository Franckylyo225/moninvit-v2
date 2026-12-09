import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { ParticleEngine, detectMotionConstraints } from "@/lib/particles/engine";
import type { ParticleConfig, ParticleStyle } from "@/lib/particles/types";
import { cn } from "@/lib/utils";

interface Props {
  style: ParticleStyle;
  isActive: boolean;
  onClick: () => void;
  /** Couleurs de la page, pour que la vignette montre le vrai rendu. */
  accentColor?: string;
  ornamentColor?: string;
  background?: string;
  height?: number;
}

/** Vignette animée d'un style de particules, aux couleurs de la page. */
export function StyleThumbnail({
  style,
  isActive,
  onClick,
  accentColor,
  ornamentColor,
  background = "#F6F3EF",
  height = 112,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;
    const cfg: ParticleConfig = {
      slug: style.slug,
      intensity: "festive",
      speed: 1,
      size: "normal",
      colorMode: "auto",
      accentColor: accentColor ?? style.defaultColors[0],
      ornamentColor: ornamentColor ?? "#C8973A",
    };
    const engine = new ParticleEngine(canvas, cfg, {
      contained: true,
      width: box.clientWidth,
      height,
    });
    if (detectMotionConstraints().reduced) engine.still();
    else engine.startLoop();
    return () => engine.destroy();
  }, [style.slug, style.defaultColors, accentColor, ornamentColor, height]);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className="flex min-w-0 flex-col gap-1.5 text-left transition active:scale-[0.97]"
    >
      <span
        className="relative block w-full overflow-hidden rounded-[16px] transition-shadow"
        style={{
          height,
          background,
          boxShadow: isActive ? "0 0 0 3px #fff, 0 0 0 5px #16110F" : "0 0 0 1px #EEE8E3",
        }}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0" />
        {isActive && (
          <span className="absolute bottom-2 left-2 grid size-6 place-items-center rounded-pilule bg-v3-ink text-white">
            <Check size={14} strokeWidth={3} />
          </span>
        )}
      </span>
      <span
        className={cn(
          "truncate text-[13px] font-bold",
          isActive ? "text-v3-ink" : "text-[#4A423E]",
        )}
      >
        {style.name}
      </span>
    </button>
  );
}
