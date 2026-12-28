import { Link } from "@tanstack/react-router";
import { queryOptions } from "@tanstack/react-query";
import { ArrowRight, ChevronLeft, Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { EventType } from "@/lib/wedding-store";
import { getWizardData } from "@/lib/onboarding.functions";
import { ONBOARDING_STEP_COUNT } from "@/lib/onboarding-steps";
import { cn } from "@/lib/utils";

/**
 * Briques communes du wizard de création (maquettes V3.02 à V3.06) : barre du
 * haut avec retour et progression, bouton principal à l'encre, dock collé en
 * bas de l'écran.
 */

export const wizardQuery = (eventId: string) =>
  queryOptions({
    queryKey: ["wizard", eventId],
    queryFn: () => getWizardData({ data: { eventId } }),
    staleTime: 60_000,
  });

/** Les types proposés au choix, dans l'ordre de la maquette V3.02. */
export const WIZARD_FAMILIES = [
  {
    family: "mariage",
    label: "Mariage",
    sub: "Civil, religieux, coutumier",
    image: "/media/evt-mariage-s.webp",
    position: "50% 35%",
    wide: true,
  },
  {
    family: "anniversaire",
    label: "Anniversaire",
    sub: "De 1 à 100 ans",
    image: "/media/evt-anniversaire-s.webp",
    position: "50% 55%",
  },
  {
    family: "bapteme",
    label: "Baptême",
    sub: "Et naissance",
    image: "/media/evt-bapteme-s.webp",
    position: "50% 40%",
  },
  {
    family: "entreprise",
    label: "Entreprise",
    sub: "Séminaire, inauguration",
    image: "/media/evt-inauguration-s.webp",
    position: "50% 45%",
  },
  {
    family: "autres",
    label: "Gala et soirée",
    sub: "Lancement, vente privée",
    image: "/media/evt-gala-s.webp",
    position: "50% 30%",
  },
  {
    family: "hommage",
    label: "Hommage",
    sub: "Obsèques, souvenir",
    image: "/images/wizard/hommage-s.webp",
    position: "50% 40%",
    wide: true,
  },
] as const;

export type WizardFamily = (typeof WIZARD_FAMILIES)[number]["family"];

export function isWizardFamily(v: string | null | undefined): v is WizardFamily {
  return WIZARD_FAMILIES.some((f) => f.family === v);
}

/**
 * Le vocabulaire des écrans suit encore le type d'événement du store (titres,
 * prénoms d'exemple). La famille, elle, est la vérité en base.
 */
export function eventTypeForFamily(family: WizardFamily): EventType {
  if (family === "mariage") return "mariage";
  if (family === "anniversaire") return "anniversaire";
  return "autre";
}

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString("fr-FR").replace(/\s/g, "\u00a0")}\u00a0F`;
}

export function WizardShell({ children }: { children: ReactNode }) {
  return (
    <div className="v3-app min-h-dvh bg-v3-bg font-site text-v3-ink">
      <div
        className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-5"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        {children}
      </div>
    </div>
  );
}

/** Place d'un écran dans son parcours : « n / total » et l'écran précédent. */
export interface WizardPlace {
  step: number;
  total?: number;
  back: string | null;
}

/** Retour, barre de progression en segments et « n/4 ». */
export function WizardTop({ step, total = ONBOARDING_STEP_COUNT, back }: WizardPlace) {
  return (
    <div className="flex h-16 items-center gap-3 pt-2">
      {back ? (
        <Link
          to={back}
          aria-label="Retour"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-v3-border bg-white"
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </Link>
      ) : (
        <span className="size-11 shrink-0" aria-hidden="true" />
      )}
      <div
        className="flex flex-1 gap-1.5"
        role="progressbar"
        aria-label={`Étape ${step} sur ${total}`}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-500",
              i < step ? "bg-v3-ink" : "bg-v3-border-soft",
            )}
          />
        ))}
      </div>
      <span className="text-[13px] font-semibold text-v3-muted">
        {step}/{total}
      </span>
    </div>
  );
}

export function WizardTitle({ title, lead }: { title: string; lead?: ReactNode }) {
  return (
    <div className="mt-3.5">
      <h1 className="text-[30px] leading-[1.08] font-bold tracking-[-0.025em]">{title}</h1>
      {lead ? <p className="mt-2 text-[15px] leading-[1.45] text-v3-muted">{lead}</p> : null}
    </div>
  );
}

/** Le bas d'écran : collé, avec un fondu pour que le contenu passe dessous. */
export function WizardDock({ children }: { children: ReactNode }) {
  return (
    <div
      className="sticky bottom-0 -mx-5 mt-auto bg-[linear-gradient(180deg,rgba(246,243,239,0),#F6F3EF_30%)] px-5 pt-4"
      style={{ paddingBottom: "max(26px, env(safe-area-inset-bottom))" }}
    >
      {children}
    </div>
  );
}

export function InkButton({
  children,
  busy,
  arrow = true,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean; arrow?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || busy}
      className={cn(
        "flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule bg-v3-ink px-5 text-[16px] font-bold text-white transition active:scale-[0.99] disabled:opacity-50",
        className,
      )}
    >
      {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : null}
      <span className="truncate">{children}</span>
      {!busy && arrow ? <ArrowRight size={18} aria-hidden="true" /> : null}
    </button>
  );
}
