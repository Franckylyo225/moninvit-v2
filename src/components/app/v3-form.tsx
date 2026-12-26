import type { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/** Champ de saisie V3 : 48 px, bord fin, encre au focus. 16 px pour éviter le zoom iOS. */
export const v3Input =
  "h-12 w-full rounded-[16px] border-[1.5px] border-v3-border-soft bg-white px-4 font-site text-[16px] font-medium text-v3-ink outline-none transition placeholder:font-normal placeholder:text-v3-muted-light focus:border-v3-ink";

export const v3Textarea =
  "w-full resize-none rounded-[16px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 font-site text-[16px] leading-snug text-v3-ink outline-none transition placeholder:text-v3-muted-light focus:border-v3-ink";

/** Bouton principal (framboise) : un seul par écran. */
export const v3Primary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-pilule bg-framboise-500 px-5 text-[15px] font-bold text-white transition hover:bg-framboise-600 active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100";

/** Bouton secondaire : contour encre léger. */
export const v3Secondary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-5 text-[15px] font-bold text-v3-ink transition hover:border-v3-hover active:scale-[0.98] disabled:opacity-40";

/** Bouton d'action en encre (hors action principale de l'écran). */
export const v3Ink =
  "inline-flex h-12 items-center justify-center gap-2 rounded-pilule bg-v3-ink px-5 text-[15px] font-bold text-white transition active:scale-[0.98] disabled:opacity-40";

export function V3Field({
  label,
  htmlFor,
  hint,
  aside,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[13px] font-bold text-v3-ink">
          {label}
        </label>
        {aside}
      </div>
      {children}
      {hint ? (
        <p className="mt-1.5 text-[12.5px] leading-snug font-medium text-v3-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/** Choix exclusif sur une ligne : segments de 44 px. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: ReadonlyArray<{ value: T; label: ReactNode; className?: string }>;
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("flex h-11 rounded-pilule bg-v3-bg p-1", className)}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              // 36 px dessinés, 44 px au toucher : la zone déborde sur le cadre.
              "relative min-w-0 flex-1 rounded-pilule px-2 text-[13.5px] font-bold whitespace-nowrap transition before:absolute before:inset-x-0 before:-inset-y-1",
              on
                ? "bg-white text-v3-ink shadow-[0_1px_4px_rgba(22,17,15,.12)]"
                : "text-v3-muted hover:text-v3-ink",
              o.className,
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Compteur − / + (accompagnants, quota). */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 20,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-pilule bg-v3-bg p-1">
      <button
        type="button"
        aria-label={`${label} : moins`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="grid size-10 place-items-center rounded-pilule bg-white text-v3-ink shadow-[0_1px_4px_rgba(22,17,15,.10)] transition active:scale-95 disabled:opacity-35"
      >
        <Minus size={18} strokeWidth={2.2} />
      </button>
      <output
        aria-live="polite"
        className="w-9 text-center text-[17px] font-extrabold tabular-nums"
      >
        {value}
      </output>
      <button
        type="button"
        aria-label={`${label} : plus`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="grid size-10 place-items-center rounded-pilule bg-white text-v3-ink shadow-[0_1px_4px_rgba(22,17,15,.10)] transition active:scale-95 disabled:opacity-35"
      >
        <Plus size={18} strokeWidth={2.2} />
      </button>
    </div>
  );
}

/** Case à cocher en carte (cérémonies, options multiples). */
export function CheckCard({
  checked,
  onChange,
  title,
  meta,
}: {
  checked: boolean;
  onChange: () => void;
  title: string;
  meta?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        "flex min-h-[56px] w-full items-center gap-3 rounded-[16px] border-[1.5px] px-3.5 py-2.5 text-left transition active:scale-[0.99]",
        checked ? "border-v3-ink bg-white" : "border-v3-border-soft bg-white",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-[8px] border-[1.5px] transition",
          checked ? "border-v3-ink bg-v3-ink text-white" : "border-v3-hover bg-white",
        )}
      >
        {checked ? (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        ) : null}
      </span>
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[15px] font-bold">{title}</b>
        {meta ? (
          <span className="block truncate text-[12.5px] font-semibold text-v3-muted">{meta}</span>
        ) : null}
      </span>
    </button>
  );
}
