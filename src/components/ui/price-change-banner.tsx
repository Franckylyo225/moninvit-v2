import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface PriceChangeBannerProps {
  oldPrice: number;
  newPrice: number;
  className?: string;
}

function formatXOF(amount: number): string {
  return amount.toLocaleString("fr-FR").replace(/\s/g, " ") + " F";
}

/**
 * Bandeau persistant « le tarif a changé ».
 * Affiché dans le tableau de bord quand le brouillon a un prix différent du prix en vigueur.
 */
export function PriceChangeBanner({ oldPrice, newPrice, className }: PriceChangeBannerProps) {
  return (
    <div className={cn("flex items-center gap-3 rounded-bouton border border-champagne-500/30 bg-champagne-100 px-4 py-3", className)}>
      <AlertTriangle className="size-5 shrink-0 text-champagne-700" strokeWidth={1.75} />
      <span className="flex-1 text-[13.5px] leading-[19px] text-champagne-800">
        Le tarif a changé depuis la création de votre brouillon : {formatXOF(oldPrice)} → {formatXOF(newPrice)}.
        Le prix affiché à la publication sera le tarif en vigueur.
      </span>
    </div>
  );
}
