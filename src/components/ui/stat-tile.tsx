import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatTileProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: { value: string; positive: boolean };
  className?: string;
}

export function StatTile({ label, value, icon: Icon, trend, className }: StatTileProps) {
  return (
    <div className={cn("flex flex-col gap-1.5 rounded-carte border border-encre-100 bg-white p-4", className)} style={{ boxShadow: "var(--shadow-carte)" }}>
      <div className="flex items-center justify-between">
        <span className="font-marque text-[11px] font-bold uppercase tracking-widest text-encre-500">{label}</span>
        {Icon && <Icon className="size-4 text-encre-500" strokeWidth={1.75} />}
      </div>
      <span className="font-titre text-[32px] font-semibold leading-9 tabular-nums text-encre-900">{value}</span>
      {trend && (
        <span className={cn("text-[12.5px] font-bold", trend.positive ? "text-succes-texte" : "text-erreur-texte")}>
          {trend.value}
        </span>
      )}
    </div>
  );
}
