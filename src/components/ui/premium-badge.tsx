import { cn } from "@/lib/utils";

type BadgeVariant = "chip" | "line" | "card";
type BadgeLabel = "Premium" | "Inclus dans Premium" | "En essai";

interface PremiumBadgeProps {
  variant?: BadgeVariant;
  label?: BadgeLabel;
  className?: string;
}

/**
 * Pastille champagne signalant une fonctionnalité Premium.
 * Trois variantes : chip (petite pastille), line (en ligne), card (en entête de carte).
 * Jamais de cadenas, jamais de rouge.
 */
export function PremiumBadge({
  variant = "chip",
  label = "Premium",
  className,
}: PremiumBadgeProps) {
  if (variant === "line") {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-champagne-700 text-[13px] font-bold font-marque tracking-wide", className)}>
        <span className="size-1.5 rounded-full bg-champagne-500" />
        {label}
      </span>
    );
  }

  if (variant === "card") {
    return (
      <div className={cn("flex items-center gap-2 rounded-carte border border-champagne-500 bg-champagne-100 px-3 py-2", className)}>
        <span className="font-marque text-[11px] font-bold uppercase tracking-widest text-champagne-800">
          {label}
        </span>
      </div>
    );
  }

  // chip (default)
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full bg-champagne-100 px-[7px] font-marque text-[9.5px] font-bold uppercase tracking-widest text-champagne-800 whitespace-nowrap",
        className,
      )}
    >
      {label}
    </span>
  );
}
