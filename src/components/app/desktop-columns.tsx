import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Marges d'une page de l'espace événement : les mêmes que le tableau de bord. */
export const pageClass = "px-5 pt-2 lg:px-8 lg:pt-4 xl:px-10";

/** Le bouton d'une page dans son en-tête, sur ordinateur, à la place du bouton flottant. */
export function HeaderButton({
  primary = false,
  disabled,
  onClick,
  children,
}: {
  /** Framboise : l'action principale de la page. */
  primary?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "hidden h-11 shrink-0 items-center justify-center gap-2 rounded-pilule px-5 text-[14px] font-bold text-white transition active:scale-[0.98] disabled:opacity-40 lg:inline-flex",
        primary ? "bg-framboise-500 hover:bg-framboise-600" : "bg-v3-ink hover:bg-[#2A221E]",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Contenu à gauche, colonne d'appui à droite, sur ordinateur. Sur mobile, la
 * page garde son ordre : elle place elle-même les blocs de la colonne parmi les
 * autres (voir `useIsDesktop`).
 */
export function Columns({
  desktop,
  label,
  aside,
  className,
  children,
}: {
  desktop: boolean;
  /** Ce que contient la colonne, pour les lecteurs d'écran. */
  label: string;
  aside: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  if (!desktop) return <>{children}</>;
  return (
    <div
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_272px] items-start gap-4 xl:grid-cols-[minmax(0,1fr)_330px] xl:gap-5",
        className,
      )}
    >
      <div className="min-w-0">{children}</div>
      <aside aria-label={label} className="grid min-w-0 grid-cols-1 gap-4 xl:gap-5">
        {aside}
      </aside>
    </div>
  );
}

/** Une carte de la colonne de droite. */
export function AsideCard({
  title,
  action,
  tone = "white",
  children,
}: {
  title?: string;
  action?: ReactNode;
  tone?: "white" | "premium";
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-[26px] border p-5",
        tone === "premium" ? "border-[#EFE3CB] bg-[#FDF8EE]" : "border-v3-border bg-white",
      )}
    >
      {title && (
        <div className="mb-3 flex min-h-6 items-center gap-2">
          <h2 className="min-w-0 flex-1 text-[17px] font-bold tracking-tight">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Une ligne « libellé, valeur » de la colonne. */
export function AsideLine({
  label,
  value,
  tone,
}: {
  label: ReactNode;
  value: ReactNode;
  tone?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t border-[#F1ECE8] py-2.5 text-[14px] first:border-t-0 first:pt-0 last:pb-0">
      <dt className="min-w-0 text-v3-muted">{label}</dt>
      <dd className={cn("shrink-0 text-right font-bold tabular-nums", tone)}>{value}</dd>
    </div>
  );
}
