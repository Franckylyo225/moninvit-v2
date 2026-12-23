/**
 * Écran plein écran des parcours invité V3 (réponse, livre d'or) : il s'ouvre
 * par-dessus l'invitation, dans la charte MonInvit et non dans celle du thème.
 */
import * as React from "react";
import { createPortal } from "react-dom";
import { ChevronLeft } from "lucide-react";

export const FRAMBOISE = "#E82050";

export function V3Screen({
  title,
  right,
  onClose,
  children,
  footer,
  label,
}: {
  title?: React.ReactNode;
  right?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  /** Bouton collé en bas de l'écran. */
  footer?: React.ReactNode;
  /** Nom de la boîte de dialogue pour les lecteurs d'écran. */
  label: string;
}) {
  const scroller = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="v3-app fixed inset-0 z-[120] flex justify-center bg-v3-bg font-site text-v3-ink"
      style={{ fontFamily: "var(--font-site)" }}
    >
      <div
        ref={scroller}
        className="relative flex h-full w-full max-w-[480px] flex-col overflow-y-auto overscroll-contain"
      >
        <header className="sticky top-0 z-10 flex min-h-[72px] items-center gap-3 bg-v3-bg/95 px-5 backdrop-blur">
          <button
            type="button"
            onClick={onClose}
            aria-label="Retour"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-v3-border bg-white"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          {title ? (
            <h1 className="min-w-0 flex-1 truncate text-[19px] font-extrabold tracking-tight">
              {title}
            </h1>
          ) : (
            <span className="flex-1" />
          )}
          {right}
        </header>
        <div className="flex-1 px-5 pb-8">{children}</div>
        {footer ? (
          <div className="sticky bottom-0 bg-gradient-to-t from-v3-bg via-v3-bg to-v3-bg/0 px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

/** Bouton principal : framboise, un seul par écran. */
export function PrimaryButton({
  children,
  disabled,
  onClick,
  type = "button",
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule text-[16px] font-extrabold text-white transition disabled:opacity-45"
      style={{ background: FRAMBOISE }}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  href,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
}) {
  const cls =
    "flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] font-bold";
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

export function FieldLabel({
  children,
  optional,
  htmlFor,
}: {
  children: React.ReactNode;
  optional?: boolean;
  htmlFor?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-[14px] font-bold">
      {children}
      {optional ? <span className="font-medium text-v3-muted"> · facultatif</span> : null}
    </label>
  );
}

export const inputCls =
  "h-[54px] w-full rounded-carte border-[1.5px] border-v3-border-soft bg-white px-4 text-[16px] font-semibold outline-none placeholder:font-medium placeholder:text-v3-hover focus:border-v3-ink";

export const textareaCls =
  "min-h-[96px] w-full resize-none rounded-carte border-[1.5px] border-v3-border-soft bg-white px-4 py-3.5 text-[16px] font-medium leading-relaxed outline-none placeholder:text-v3-hover focus:border-v3-ink";

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 mt-7 text-[12px] font-extrabold uppercase tracking-[0.12em] text-v3-muted">
      {children}
    </p>
  );
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex min-h-[40px] items-center rounded-pilule border px-4 text-[14px] font-bold transition ${
        active ? "border-v3-ink bg-v3-ink text-white" : "border-v3-border-soft bg-white"
      }`}
    >
      {children}
    </button>
  );
}
