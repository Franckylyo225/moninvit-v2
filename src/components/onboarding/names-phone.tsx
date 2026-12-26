import type { ReactNode } from "react";
import type { WizardFamily } from "@/components/onboarding/wizard-ui";
import { SAMPLE_PHOTO } from "@/lib/creation-samples";
import { isOrganised } from "@/lib/event-family";
import { cn } from "@/lib/utils";

/** Cadrage de la photo dans la bande du haut, par type d'événement. */
const PHOTO_AT: Record<WizardFamily, string> = {
  mariage: "50% 12%",
  anniversaire: "50% 17%",
  bapteme: "50% 20%",
  entreprise: "50% 3%",
  autres: "50% 4%",
  hommage: "50% 55%",
};

/**
 * Les noms tapés, en direct dans le téléphone graphite de l'accueil, coupé par
 * le bas de la carte. Un écran dessiné pour cette étape : dans les vrais
 * thèmes, les noms sont souvent trop bas pour rester visibles une fois coupés.
 */
export function NamesPhone({
  family,
  first,
  second,
  hints,
  line,
  className,
}: {
  family: WizardFamily;
  first: string;
  second: string;
  hints: [string, string];
  /** « Se marient », « En souvenir de »… */
  line: string;
  className?: string;
}) {
  const pair = family === "mariage";
  const a = first || hints[0];
  // Comme sur la page : la seconde ligne, facultative, disparaît si elle reste vide.
  const b = second || (pair || !first ? hints[1] : "");
  // Un événement organisé porte son propre nom ; l'organisateur passe au-dessus.
  const hosted = isOrganised(family) && !!b;
  const title = hosted ? b : a;
  const dimA = first ? "" : "opacity-35";
  const dimB = second ? "" : "opacity-35";

  const length = pair ? a.length + b.length + 3 : title.length;
  const size = length > 34 ? 17 : length > 22 ? 20 : length > 15 ? 23 : 28;

  return (
    <div
      className={cn(
        "relative mt-4 flex h-[210px] shrink-0 justify-center overflow-hidden rounded-[26px] px-3 pt-3.5",
        family === "hommage" ? "bg-[#ECE5DE]" : "bg-[#FBE4EA]",
        className,
      )}
    >
      <div className="relative h-[540px] w-[264px] max-w-full shrink-0 rounded-[44px] bg-[linear-gradient(150deg,#4A4643_0%,#1F1C1B_42%,#2E2A28_70%,#45413E_100%)] p-[7px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.22),inset_0_0_0_2.5px_rgba(0,0,0,.35),0_2px_4px_rgba(22,17,15,.14),0_26px_50px_-24px_rgba(22,17,15,.5)]">
        <PhoneButton className="top-[92px] -left-[2px] h-[26px]" />
        <PhoneButton className="top-[130px] -left-[2px] h-[46px]" />
        <PhoneButton className="top-[122px] -right-[2px] h-[62px]" />
        <div className="relative h-full overflow-hidden rounded-[37px] bg-white shadow-[0_0_0_1.5px_#0E0B0A]">
          <div
            aria-hidden="true"
            className="h-[96px] bg-cover bg-no-repeat"
            style={{
              backgroundImage: `url(${SAMPLE_PHOTO[family]})`,
              backgroundPosition: PHOTO_AT[family],
            }}
          />
          <span className="absolute top-2 left-1/2 flex h-[22px] -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#0E0B0A] px-3 text-[11px] font-bold whitespace-nowrap text-white">
            <i className="size-1.5 rounded-full bg-framboise-500" aria-hidden="true" />
            En direct
          </span>
          <div
            className="flex h-[88px] flex-col items-center justify-center px-3 text-center"
            aria-live="polite"
          >
            {hosted ? (
              <Line className={dimA}>{a}</Line>
            ) : family === "hommage" ? (
              <Line>{line}</Line>
            ) : null}
            <span
              className="line-clamp-2 max-w-full font-titre leading-[1.12] font-bold break-words"
              style={{ fontSize: size }}
            >
              {pair ? (
                <>
                  <span className={dimA}>{a}</span>{" "}
                  <span className="font-normal text-[#C6A15B]">&amp;</span>{" "}
                  <span className={dimB}>{b}</span>
                </>
              ) : (
                <span className={hosted ? dimB : dimA}>{title}</span>
              )}
            </span>
            {!pair && !hosted && b ? (
              <span className={cn("max-w-full truncate text-[13.5px] font-semibold", dimB)}>
                {b}
              </span>
            ) : null}
            {!hosted && family !== "hommage" ? <Line>{line}</Line> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function Line({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "my-0.5 max-w-full truncate text-[11px] font-semibold tracking-[0.05em] text-v3-muted uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}

function PhoneButton({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("absolute w-[3px] rounded-sm bg-[#3A3633]", className)}
    />
  );
}
