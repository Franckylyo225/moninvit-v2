import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

const STEPS = ["/creer", "/creer/noms", "/creer/date", "/creer/theme"] as const;
export type CreerStep = (typeof STEPS)[number];
export const STEP_COUNT = STEPS.length;

export function stepIndex(path: CreerStep) {
  return STEPS.indexOf(path);
}

export function CreerShell({
  step,
  back,
  footer,
  children,
}: {
  step: CreerStep;
  back?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const idx = stepIndex(step);
  return (
    <div className="flex min-h-dvh flex-col bg-greige font-ui text-encre-900" style={{ maxWidth: 480, margin: "0 auto" }}>
      {/* Header: back + progress + counter */}
      <div className="flex items-center gap-3 px-2 pb-0 pt-2">
        {back ? (
          <Link to={back} className="flex size-11 items-center justify-center rounded-bouton text-encre-900">
            <ChevronLeft className="size-[22px]" strokeWidth={1.75} />
          </Link>
        ) : (
          <div className="size-11" />
        )}
        <div className="flex flex-1 gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-pilule ${i <= idx ? "bg-framboise-500" : "bg-encre-200"}`}
            />
          ))}
        </div>
        <span className="pr-2 text-[12px] font-bold text-encre-500">
          {idx + 1} sur {STEP_COUNT}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col overflow-y-auto px-4 pb-[140px]">
        {children}
      </div>

      {/* Sticky footer */}
      {footer && (
        <div className="fixed bottom-0 left-1/2 w-full max-w-[480px] -translate-x-1/2 border-t border-encre-100 bg-white px-4 pb-5 pt-3">
          {footer}
        </div>
      )}
    </div>
  );
}

export function formatXOF(amount: number): string {
  const str = amount.toLocaleString("fr-FR");
  return `${str} F`;
}
