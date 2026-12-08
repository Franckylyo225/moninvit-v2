import { Link } from "@tanstack/react-router";
import { ChevronLeft, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export const inputClass =
  "h-12 w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 text-[16px] text-v3-ink outline-none transition placeholder:text-v3-muted-light focus:border-v3-ink";

export function PremiumPill() {
  return (
    <span className="inline-flex h-[26px] shrink-0 items-center gap-1 rounded-pilule bg-v3-ink px-2.5 text-[12px] font-bold text-v3-gold">
      <Sparkles size={12} strokeWidth={2.2} />
      Premium
    </span>
  );
}

export function GoldDot({ size = 20 }: { size?: number }) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-pilule bg-v3-gold text-v3-ink"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Sparkles size={size * 0.5} strokeWidth={2.4} />
    </span>
  );
}

/** En-tête des sous-pages d'Organisation : retour, titre, pastille Premium. */
export function SubPageHeader({ id, title, premium }: { id: string; title: string; premium: boolean }) {
  return (
    <div className="flex h-16 items-center gap-3">
      <Link
        to="/app/e/$id/organisation"
        params={{ id }}
        className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white"
        aria-label="Retour à l'organisation"
      >
        <ChevronLeft size={20} strokeWidth={1.8} />
      </Link>
      <h1 className="flex-1 text-[26px] font-bold tracking-tight">{title}</h1>
      {premium && <PremiumPill />}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mt-4 block first:mt-0">
      <span className="mb-1.5 block text-[13px] font-bold text-[#4A423E]">{label}</span>
      {children}
    </label>
  );
}

export function ChoiceChips<T extends string | null>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="mt-4">
      <legend className="mb-1.5 text-[13px] font-bold text-[#4A423E]">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={String(o.value)}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.value)}
              className={`h-11 rounded-pilule border-[1.5px] px-4 text-[14px] font-semibold transition ${
                on ? "border-v3-ink bg-v3-ink text-white" : "border-v3-border-soft bg-white text-v3-ink"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function LoadingState() {
  return (
    <div className="flex min-h-[60dvh] items-center justify-center">
      <div className="size-6 animate-spin rounded-full border-2 border-framboise-500 border-t-transparent" />
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mt-6 rounded-feuille border border-v3-border bg-white px-5 py-8 text-center">
      <b className="block text-[16px]">Chargement impossible</b>
      <p className="mt-1 text-[13.5px] text-v3-muted">Vérifiez votre connexion, puis réessayez.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex h-11 items-center rounded-pilule bg-v3-ink px-5 text-[14px] font-bold text-white"
      >
        Réessayer
      </button>
    </div>
  );
}

export function SaveErrorBanner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p role="alert" className="mt-3 rounded-[16px] bg-[#FDF0F3] px-4 py-3 text-[13.5px] font-semibold text-framboise-700">
      La dernière modification n'a pas été enregistrée. Vérifiez votre connexion et recommencez.
    </p>
  );
}

/** Bouton d'action flottant, posé au-dessus du menu du bas. */
export function Dock({ children }: { children: ReactNode }) {
  return (
    <div
      className="fixed z-20"
      style={{
        left: 16,
        right: 16,
        bottom: "calc(max(22px, env(safe-area-inset-bottom)) + 78px)",
        maxWidth: 480,
        marginInline: "auto",
      }}
    >
      {children}
    </div>
  );
}

export function DockButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[54px] w-full items-center justify-center gap-2 rounded-pilule bg-v3-ink text-[15.5px] font-bold text-white shadow-[0_12px_30px_rgba(22,17,15,.25)] transition active:scale-[0.98]"
    >
      {children}
    </button>
  );
}
