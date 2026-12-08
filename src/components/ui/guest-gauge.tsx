import { cn } from "@/lib/utils";

interface GuestGaugeProps {
  current: number;
  max: number;
  className?: string;
}

/**
 * Jauge invités Standard.
 * Visible dès 50 invités, alerte visuelle à 100.
 */
export function GuestGauge({ current, max, className }: GuestGaugeProps) {
  const pct = Math.min(100, (current / max) * 100);
  const isWarning = current >= max * 0.8;
  const isFull = current >= max;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-bold text-encre-700">
          {current} / {max} invités
        </span>
        {isFull && (
          <span className="text-[12px] font-bold text-erreur-texte">Plafond atteint</span>
        )}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-encre-100">
        <div
          className={cn(
            "h-2 rounded-full transition-all duration-300",
            isFull ? "bg-erreur" : isWarning ? "bg-orange-400" : "bg-framboise-500",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
