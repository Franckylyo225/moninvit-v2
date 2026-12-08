import { cn } from "@/lib/utils";
import { PremiumBadge } from "@/components/ui/premium-badge";
import { Check } from "lucide-react";

interface OfferCardProps {
  tier: "standard" | "premium";
  price: number;
  /** Prix avant remise (affiché barré) */
  originalPrice?: number;
  /** Libellé promo (ex: « −40 % jusqu'au 30 nov. ») */
  promoLabel?: string;
  features: string[];
  recommended?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
}

/** Affichage « 14 900 F » avec espace fine insécable */
function formatXOF(amount: number): string {
  return amount.toLocaleString("fr-FR").replace(/\s/g, " ") + " F";
}

export function OfferCard({
  tier,
  price,
  originalPrice,
  promoLabel,
  features,
  recommended = false,
  selected = false,
  onSelect,
  className,
}: OfferCardProps) {
  const isPremium = tier === "premium";

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "relative flex w-full flex-col gap-4 rounded-feuille border-2 p-5 text-left transition-colors",
        selected
          ? isPremium
            ? "border-champagne-500 bg-white"
            : "border-framboise-500 bg-white"
          : "border-encre-100 bg-white hover:border-encre-500/30",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-marque text-[11px] font-bold uppercase tracking-widest text-encre-500">
            {isPremium ? "Premium" : "Standard"}
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-titre text-[32px] font-semibold leading-9 tabular-nums">
              {formatXOF(price)}
            </span>
            {originalPrice && originalPrice > price && (
              <span className="text-sm text-encre-500 line-through">
                {formatXOF(originalPrice)}
              </span>
            )}
          </div>
          {promoLabel && (
            <span className="text-[12.5px] font-bold text-framboise-600">
              {promoLabel}
            </span>
          )}
        </div>
        {isPremium && <PremiumBadge />}
      </div>

      {recommended && (
        <span className="absolute -top-3 right-5 rounded-full bg-framboise-500 px-3 py-0.5 text-[11px] font-bold text-white">
          Recommandé
        </span>
      )}

      {/* Features */}
      <ul className="flex flex-col gap-2">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-[14px] leading-[19px]">
            <Check className="mt-0.5 size-4 shrink-0 text-succes" strokeWidth={2.5} />
            {f}
          </li>
        ))}
      </ul>

      {/* Paiement unique */}
      <span className="text-[12px] text-encre-500">
        Paiement unique, pas d'abonnement
      </span>
    </button>
  );
}
