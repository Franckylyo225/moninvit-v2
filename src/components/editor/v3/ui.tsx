import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Interrupteur V3 (.tog) : 50 x 30, encre quand actif. Zone tactile de 44 px. */
export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="-my-[7px] grid h-11 w-[54px] shrink-0 place-items-center disabled:opacity-50"
    >
      <span
        className={cn(
          "relative block h-[30px] w-[50px] rounded-pilule transition-colors duration-200",
          checked ? "bg-v3-ink" : "bg-[#E0D8D2]",
        )}
      >
        <span
          className={cn(
            "absolute top-[3px] left-[3px] size-6 rounded-pilule bg-white shadow-[0_2px_6px_rgba(22,17,15,.18)] transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)]",
            checked && "translate-x-5",
          )}
        />
      </span>
    </button>
  );
}

/** « Afficher sur la page » : la première ligne des fenêtres d'une section. */
export function ShowRow({
  checked,
  onChange,
  hint = "Vos invités verront ce bloc sur votre page.",
  title = "Afficher sur la page",
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  hint?: string;
  title?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[18px] border border-v3-border-soft bg-white px-4 py-3">
      <span className="min-w-0 flex-1">
        <b className="block text-[15px] leading-tight">{title}</b>
        <span className="mt-0.5 block text-[12.5px] leading-snug font-semibold text-v3-muted">
          {hint}
        </span>
      </span>
      <Toggle checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

/** Pastille de choix (.chip) : encre quand active. */
export function Chip({
  active,
  onClick,
  children,
  className,
}: {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pilule border-[1.5px] px-4 text-[14px] font-semibold transition active:scale-[0.97]",
        active
          ? "border-v3-ink bg-v3-ink text-white"
          : "border-v3-border-soft bg-white text-v3-ink hover:border-v3-hover",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Titre de groupe dans un panneau (petites capitales). */
export function GroupLabel({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-3 px-4">
      <p className="text-[11.5px] font-extrabold tracking-[0.08em] text-v3-muted uppercase">
        {children}
      </p>
      {aside}
    </div>
  );
}

/** Rangée horizontale défilante, alignée sur les marges du panneau. */
export function Rail({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex gap-2.5 overflow-x-auto px-4 pb-1 scrollbar-none [scroll-padding-inline:16px] snap-x",
        // Panneau d'ordinateur : la hauteur est là, tout se voit sans défiler de côté.
        "in-data-panel:flex-wrap in-data-panel:overflow-visible",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Ligne d'action : icône, titre, valeur, chevron. */
export function RowButton({
  icon,
  title,
  value,
  onClick,
  trailing,
}: {
  icon?: ReactNode;
  title: string;
  value?: ReactNode;
  onClick: () => void;
  trailing?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[60px] w-full items-center gap-3 px-4 py-2.5 text-left transition active:bg-v3-bg"
    >
      {icon && (
        <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-v3-bg text-v3-ink">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <b className="block text-[15px] leading-tight font-bold">{title}</b>
        {value != null && (
          <span className="mt-0.5 block truncate text-[13px] font-semibold text-v3-muted">
            {value}
          </span>
        )}
      </span>
      {trailing ?? <ChevronRight size={18} className="shrink-0 text-v3-muted-light" />}
    </button>
  );
}

/** Carte blanche à bordure fine regroupant des lignes. */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "mx-4 overflow-hidden rounded-[20px] border border-v3-border bg-white [&>*+*]:border-t [&>*+*]:border-v3-border",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Pastille de couleur (.sw) : 44 px, anneau encre quand choisie. */
export function Swatch({
  color,
  active,
  onClick,
  label,
}: {
  color: string;
  active?: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className="size-11 shrink-0 rounded-pilule border-[3px] border-white transition active:scale-95"
      style={{
        background: color,
        boxShadow: active ? "0 0 0 2px #16110F" : "0 0 0 1px #E6DFDA",
      }}
    />
  );
}

/** Note discrète en bas de groupe. */
export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("px-4 text-[12.5px] leading-snug font-semibold text-v3-muted", className)}>
      {children}
    </p>
  );
}
