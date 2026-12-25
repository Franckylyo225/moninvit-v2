import { cn } from "@/lib/utils";

/** Aperçu plein écran : passer de la version Standard à la version Premium. */
export function OfferPreviewBar({
  view,
  onChange,
  hidden,
  themeSwap,
}: {
  view: "standard" | "premium";
  onChange: (v: "standard" | "premium") => void;
  hidden: string[];
  themeSwap: string | null;
}) {
  const lost = hidden.filter((h) => h !== "Thème Premium");
  return (
    <div
      className="fixed z-[70] rounded-[22px] bg-v3-ink/90 p-1.5 font-site text-white backdrop-blur"
      style={{
        left: 16,
        right: 16,
        bottom: "max(16px, env(safe-area-inset-bottom))",
        maxWidth: 440,
        marginInline: "auto",
      }}
    >
      <div role="radiogroup" aria-label="Version affichée" className="grid grid-cols-2 gap-1">
        {(["standard", "premium"] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={view === v}
            onClick={() => onChange(v)}
            className={cn(
              "h-11 rounded-pilule text-[14px] font-bold transition",
              view === v ? "bg-white text-v3-ink" : "text-white/80",
            )}
          >
            {v === "standard" ? "Version Standard" : "Version Premium"}
          </button>
        ))}
      </div>
      <p className="px-3 pt-2 pb-1.5 text-[12.5px] leading-snug font-semibold text-white/85">
        {view === "standard"
          ? [
              themeSwap ? `Thème remplacé par ${themeSwap}.` : null,
              lost.length ? `Masqué : ${lost.join(", ")}.` : null,
            ]
              .filter(Boolean)
              .join(" ") || "Ce que vos invités verront avec l'offre Standard."
          : "Ce que vos invités verront avec l'offre Premium."}
      </p>
    </div>
  );
}
