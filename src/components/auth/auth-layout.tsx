import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { v3Input } from "@/components/app/account-ui";
import { Logo } from "@/components/site/SiteChrome";

/** Champ de saisie V3, partagé par les pages d'authentification et l'onboarding. */
export const inputClass = v3Input;

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-[13px] font-bold text-[#4A423E]">
        {label}
      </label>
      {children}
      {hint && <span className="text-[13px] leading-[1.4] text-v3-muted">{hint}</span>}
    </div>
  );
}

/**
 * Gabarit V3 des écrans d'authentification (connexion, code, mot de passe) :
 * même structure que la page de connexion.
 */
export function AuthLayout({
  eyebrow,
  title,
  subtitle,
  backTo = "/login",
  backLabel = "Retour à la connexion",
  footer,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  backTo?: string;
  backLabel?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className="v3-app mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-v3-bg font-site text-v3-ink"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <header className="flex h-16 items-center px-5">
        <Link
          to={backTo}
          aria-label={backLabel}
          className="grid size-11 place-items-center rounded-pilule border border-v3-border bg-white transition active:scale-95"
        >
          <ArrowLeft size={20} strokeWidth={1.9} />
        </Link>
        <Link to="/" aria-label="MonInvit — accueil" className="ml-3">
          <Logo variant="framboise" className="h-6" />
        </Link>
      </header>

      <div
        className="flex flex-1 flex-col px-5"
        style={{ paddingBottom: "max(32px, env(safe-area-inset-bottom))" }}
      >
        <div className="mt-4">
          {eyebrow && (
            <p className="text-[12px] font-bold tracking-wider text-v3-muted-light uppercase">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-1 text-[30px] leading-[1.08] font-bold tracking-tight">{title}</h1>
          {subtitle && (
            <p className="mt-2.5 text-[15.5px] leading-[1.45] text-v3-muted">{subtitle}</p>
          )}
        </div>
        <div className="mt-8">{children}</div>
        {footer && (
          <div className="mt-auto pt-10 text-center text-[14.5px] text-v3-muted">{footer}</div>
        )}
      </div>
    </div>
  );
}

/** Lien secondaire souligné, à l'encre. */
export const inkLink = "font-bold text-v3-ink underline underline-offset-[3px]";
