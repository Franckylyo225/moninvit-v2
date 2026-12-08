import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  subtitle,
  kicker = "Espace organisateurs",
  actions,
}: {
  title: string;
  subtitle?: ReactNode;
  kicker?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-champagne-500">{kicker}</p>
        <h1 className="mt-2 font-titre text-[22px] font-semibold text-encre-900">{title}</h1>
        {subtitle ? <p className="mt-2 text-[13px] text-encre-500">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function IconBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full bg-rose-poudre text-framboise-500",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusPill({
  ready,
  todoLabel = "À faire",
  readyLabel = "Prêt",
  className,
}: {
  ready: boolean;
  todoLabel?: string;
  readyLabel?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-pilule px-2.5 py-1 text-[11px] font-bold",
        ready ? "bg-champagne-500/15 text-champagne-500" : "bg-rose-poudre text-framboise-500",
        className,
      )}
    >
      {ready ? readyLabel : todoLabel}
    </span>
  );
}

export function SettingRow({
  icon,
  title,
  description,
  trailing,
}: {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-carte border border-encre-100 bg-white p-3.5">
      <IconBadge>{icon}</IconBadge>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-bold text-encre-900">{title}</p>
        {description ? (
          <p className="mt-0.5 text-[12px] leading-snug text-encre-500">{description}</p>
        ) : null}
      </div>
      {trailing}
    </div>
  );
}
