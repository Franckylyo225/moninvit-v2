import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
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

/* ------------------------------------------------------------------------ */
/* Version ordinateur : panneau photo à gauche, formulaire à droite.         */
/* Sous 1024 px, seul le formulaire s'affiche, exactement comme avant.       */
/* ------------------------------------------------------------------------ */

export type AuthAsideVariant = "login" | "signup" | "default";

const ASIDE: Record<AuthAsideVariant, { title: ReactNode; lead: string; points?: string[] }> = {
  login: {
    title: (
      <>
        Vos invités
        <br />
        <span className="text-framboise-500">vous attendent.</span>
      </>
    ),
    lead: "Retrouvez les réponses, le programme et votre page, là où vous les avez laissés.",
  },
  signup: {
    title: (
      <>
        Votre page prête
        <br />
        <span className="text-framboise-500">en 10 minutes.</span>
      </>
    ),
    lead: "Une invitation élégante, envoyée sur WhatsApp. Vos invités répondent en un geste.",
    points: [
      "Création gratuite",
      "Paiement unique à la publication",
      "Wave, Orange Money ou carte",
    ],
  },
  default: {
    title: (
      <>
        Invitez en un lien.
        <br />
        <span className="text-framboise-500">Sachez enfin qui vient.</span>
      </>
    ),
    lead: "Votre événement, vos invités et leurs réponses, au même endroit.",
  },
};

function AuthAside({ variant }: { variant: AuthAsideVariant }) {
  const c = ASIDE[variant];
  return (
    <aside
      aria-hidden="true"
      className="sticky top-0 hidden h-dvh overflow-hidden lg:block"
      style={{
        backgroundColor: "#2A2320",
        backgroundImage: "url(/media/c35b422493f2bf16acc637842f9307b6.jpg)",
        backgroundSize: "cover",
        backgroundPosition: "50% 30%",
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(22,17,15,.15) 0%, rgba(22,17,15,0) 30%, rgba(22,17,15,.55) 62%, rgba(22,17,15,.92) 100%)",
        }}
      />
      {/* Carte flottante, comme sur l'accueil du site. */}
      <div className="absolute top-10 right-10 flex items-center gap-3 rounded-[20px] bg-white px-4 py-3 font-site text-v3-ink shadow-[0_20px_40px_-18px_rgba(22,17,15,.45)]">
        <span className="grid size-9 place-items-center rounded-full bg-v3-ink text-[13px] font-bold text-white">
          AK
        </span>
        <span className="text-[13.5px] leading-tight">
          <b className="block">Awa a confirmé</b>
          <span className="text-v3-muted">2 personnes · il y a 2 min</span>
        </span>
        <span className="ml-1 grid size-[22px] place-items-center rounded-full bg-[#FCE6EC] text-framboise-500">
          <Check size={12} strokeWidth={3} />
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-12 font-site text-white xl:p-16">
        <h2 className="max-w-[520px] font-site text-[46px] leading-[1.04] font-extrabold tracking-[-0.03em] xl:text-[54px]">
          {c.title}
        </h2>
        <p className="mt-5 max-w-[460px] text-[17px] leading-[1.55] text-[#E6DFDA]">{c.lead}</p>
        {c.points && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {c.points.map((pt) => (
              <li
                key={pt}
                className="flex items-center gap-2 rounded-pilule bg-white/12 px-3.5 py-2 text-[13.5px] font-semibold backdrop-blur-sm"
              >
                <Check size={14} strokeWidth={2.6} className="text-framboise-500" />
                {pt}
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

/** Cadre commun : panneau photo à gauche sur ordinateur, contenu à droite. */
export function AuthFrame({
  variant = "default",
  children,
}: {
  variant?: AuthAsideVariant;
  children: ReactNode;
}) {
  return (
    <div className="bg-v3-bg lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <AuthAside variant={variant} />
      <div className="lg:flex lg:min-h-dvh lg:flex-col lg:justify-center">{children}</div>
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
    <AuthFrame>
      <div
        className="v3-app mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-v3-bg font-site text-v3-ink lg:min-h-0 lg:py-10"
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
    </AuthFrame>
  );
}

/** Lien secondaire souligné, à l'encre. */
export const inkLink = "font-bold text-v3-ink underline underline-offset-[3px]";

/**
 * Écran d'état centré (lien envoyé, mot de passe enregistré…), sur le modèle
 * des écrans V3 récents : pastille framboise, titre, texte, puis les actions
 * en bas de l'écran.
 */
export function AuthStateScreen({
  icon,
  title,
  lead,
  backTo = "/login",
  backLabel = "Retour à la connexion",
  children,
  actions,
}: {
  icon: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  backTo?: string;
  backLabel?: string;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <AuthFrame>
      <div
        className="v3-app mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-v3-bg font-site text-v3-ink lg:min-h-0 lg:py-10"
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
        <main
          className="flex flex-1 flex-col px-5"
          style={{ paddingBottom: "max(28px, env(safe-area-inset-bottom))" }}
        >
          <div className="flex flex-col items-center pt-10 text-center">
            <span
              aria-hidden="true"
              className="grid size-20 place-items-center rounded-full bg-[#FCE6EC] text-framboise-500"
            >
              {icon}
            </span>
            <h1 className="mt-5 text-[28px] leading-[1.1] font-bold tracking-[-0.025em]">
              {title}
            </h1>
            {lead && <p className="mt-2.5 text-[15.5px] leading-[1.45] text-v3-muted">{lead}</p>}
          </div>
          {children && <div className="mt-7">{children}</div>}
          {actions && <div className="mt-auto flex flex-col gap-2.5 pt-8">{actions}</div>}
        </main>
      </div>
    </AuthFrame>
  );
}

/** Carte de conseils cochés, comme sur la page 404. */
export function TipsCard({ title, tips }: { title: string; tips: ReactNode[] }) {
  return (
    <div className="flex flex-col gap-3 rounded-[24px] border border-v3-border bg-white p-[18px]">
      <span className="text-[12px] font-bold tracking-[0.08em] text-v3-muted-light uppercase">
        {title}
      </span>
      {tips.map((t, i) => (
        <div key={i} className="flex items-start gap-2.5 text-[14px] leading-[1.45] text-[#4A423E]">
          <span
            aria-hidden="true"
            className="mt-px grid size-[22px] flex-none place-items-center rounded-full bg-[#FCE6EC] text-framboise-500"
          >
            <Check size={12} strokeWidth={3} />
          </span>
          <span>{t}</span>
        </div>
      ))}
    </div>
  );
}
