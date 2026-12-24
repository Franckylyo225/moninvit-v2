import * as React from "react";

export type DisplayOption<T extends string> = {
  value: T;
  title: string;
  /** Une ligne sous le titre de la carte. */
  short: string;
  /** Explication affichée sous les cartes quand l'option est choisie. */
  hint: string;
  preview: React.ReactNode;
};

/**
 * Choix d'un affichage sur la page (histoire, dress code, thème du mariage) :
 * des cartes avec un aperçu animé, et l'explication de l'option choisie.
 */
export function DisplayChooser<T extends string>({
  label = "Affichage sur votre page",
  options,
  value,
  onChange,
  extraHint,
}: {
  label?: string;
  options: DisplayOption<T>[];
  value: T;
  onChange: (v: T) => void;
  extraHint?: string;
}) {
  const current = options.find((o) => o.value === value);
  return (
    <div>
      <p className="mb-2 block text-[13px] font-bold text-[#4A423E]">{label}</p>
      <div
        className={options.length === 3 ? "grid grid-cols-3 gap-2" : "grid grid-cols-2 gap-2"}
        role="radiogroup"
        aria-label={label}
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={
              "flex flex-col overflow-hidden rounded-2xl border-2 text-left transition active:scale-[0.98] " +
              (value === o.value
                ? "border-v3-ink shadow-sm"
                : "border-v3-border-soft hover:border-v3-ink/40")
            }
          >
            <div className="relative h-[112px] w-full overflow-hidden bg-[#F3EEE9]">
              {o.preview}
            </div>
            <div className="border-t border-v3-border-soft bg-white px-3 py-2.5">
              <p className="text-[13px] font-semibold leading-tight">{o.title}</p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-v3-muted">{o.short}</p>
            </div>
          </button>
        ))}
      </div>
      {current || extraHint ? (
        <p className="mt-2 text-[12px] leading-snug text-v3-muted">
          {current?.hint}
          {extraHint ? ` ${extraHint}` : ""}
        </p>
      ) : null}
    </div>
  );
}

/** Feuille de style des aperçus animés (à poser une fois dans la page). */
export const DISPLAY_PREVIEW_CSS = `
@keyframes mi-st-fill{from{width:0}to{width:100%}}
@keyframes mi-st-kb{from{transform:scale(1)}to{transform:scale(1.12)}}
@keyframes mi-dc-in{0%,15%{opacity:0;transform:translateY(6px)}35%,100%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.mi-st-anim{animation:none !important}}
`;
