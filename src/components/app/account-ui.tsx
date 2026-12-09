import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Drawer } from "vaul";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Briques V3 des pages du compte (profil, facturation, notifications, aide,
 * support…). Même langage que le tableau de bord : fond crème, cartes
 * blanches arrondies, actions à l'encre, cibles tactiles de 44 px minimum.
 */

export const v3Input =
  "h-[54px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 font-site text-[16px] font-semibold text-v3-ink outline-none transition placeholder:font-medium placeholder:text-v3-hover focus:border-v3-ink disabled:bg-v3-bg";

export const v3Textarea =
  "w-full resize-none rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3.5 font-site text-[16px] font-medium leading-[1.45] text-v3-ink outline-none transition placeholder:text-v3-hover focus:border-v3-ink";

export const primaryButton =
  "flex h-[54px] w-full items-center justify-center gap-2 rounded-pilule bg-v3-ink px-5 text-[15.5px] font-bold text-white transition active:scale-[0.98] disabled:opacity-45";

export const secondaryButton =
  "flex h-[54px] w-full items-center justify-center gap-2 rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-5 text-[15.5px] font-bold text-v3-ink transition active:scale-[0.98] disabled:opacity-45";

export const dangerButton =
  "flex h-[54px] w-full items-center justify-center gap-2 rounded-pilule bg-[#B3261E] px-5 text-[15.5px] font-bold text-white transition active:scale-[0.98] disabled:opacity-45";

/** Bouton retour : revient d'où l'on vient, sinon vers `fallback`. */
export function BackButton({
  fallback = "/app",
  label = "Retour",
  onBack,
}: {
  fallback?: string;
  label?: string;
  onBack?: () => void;
}) {
  const router = useRouter();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        if (onBack) return onBack();
        if (typeof window !== "undefined" && window.history.length > 1) router.history.back();
        else navigate({ to: fallback });
      }}
      className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white transition active:scale-95"
    >
      <ArrowLeft size={20} strokeWidth={1.9} />
    </button>
  );
}

export function AccountPage({
  title,
  subtitle,
  aside,
  fallback,
  onBack,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  aside?: ReactNode;
  fallback?: string;
  /** Remplace le retour arrière (ex. : revenir à une liste dans la même page). */
  onBack?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="v3-app min-h-dvh bg-v3-bg font-site text-v3-ink">
      <header
        className="sticky top-0 z-30 bg-v3-bg/95 backdrop-blur"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex h-16 max-w-xl items-center gap-3 px-5">
          <BackButton fallback={fallback} onBack={onBack} />
          <span className="flex-1" />
          {aside}
        </div>
      </header>
      <main
        className="mx-auto w-full max-w-xl px-5"
        style={{ paddingBottom: "max(40px, env(safe-area-inset-bottom))" }}
      >
        <h1 className="mt-1 text-[28px] leading-[34px] font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1.5 text-[15px] leading-[1.45] text-v3-muted">{subtitle}</p>}
        {children}
      </main>
    </div>
  );
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "mt-7 mb-2.5 px-1 text-[12px] font-bold tracking-wider text-v3-muted-light uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Carte blanche ; ses enfants directs sont séparés par un filet. */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[22px] border border-v3-border bg-white [&>*+*]:border-t [&>*+*]:border-v3-border",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function IconTile({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "danger" | "ink";
}) {
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-[13px]",
        tone === "neutral" && "bg-v3-bg text-v3-ink",
        tone === "danger" && "bg-[#FBEAEA] text-[#B3261E]",
        tone === "ink" && "bg-v3-ink text-white",
      )}
    >
      {children}
    </span>
  );
}

type RowProps = {
  icon?: ReactNode;
  label: ReactNode;
  value?: ReactNode;
  hint?: ReactNode;
  badge?: ReactNode;
  trailing?: ReactNode;
  danger?: boolean;
  to?: string;
  href?: string;
  onClick?: () => void;
};

/** Ligne de réglage : lien, bouton ou simple information. */
export function Row({
  icon,
  label,
  value,
  hint,
  badge,
  trailing,
  danger,
  to,
  href,
  onClick,
}: RowProps) {
  const interactive = !!(to || href || onClick);
  const body = (
    <>
      {icon && <IconTile tone={danger ? "danger" : "neutral"}>{icon}</IconTile>}
      <span className="flex min-w-0 flex-1 flex-col">
        {value !== undefined ? (
          <>
            <span className="text-[12.5px] text-v3-muted">{label}</span>
            <span className="truncate text-[15.5px] font-bold">{value}</span>
          </>
        ) : (
          <span className={cn("text-[15.5px] font-bold", danger && "text-[#B3261E]")}>{label}</span>
        )}
        {hint && <span className="mt-0.5 text-[13px] leading-[1.4] text-v3-muted">{hint}</span>}
      </span>
      {badge}
      {trailing ??
        (interactive && (
          <ChevronRight
            size={18}
            className={cn("shrink-0", danger ? "text-[#B3261E]/60" : "text-v3-hover")}
          />
        ))}
    </>
  );
  const cls = cn(
    "flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left",
    interactive && "transition active:bg-v3-bg",
  );
  if (to)
    return (
      <Link to={to} className={cls}>
        {body}
      </Link>
    );
  if (href)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {body}
      </a>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cls}>
        {body}
      </button>
    );
  return <div className={cls}>{body}</div>;
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "premium" | "success";
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[24px] shrink-0 items-center gap-1 rounded-pilule px-2.5 text-[12px] font-bold",
        tone === "neutral" && "bg-v3-bg text-v3-muted",
        tone === "premium" && "bg-v3-ink text-v3-gold",
        tone === "success" && "bg-[#E6F6EC] text-[#1F8A55]",
      )}
    >
      {children}
    </span>
  );
}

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

export function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete = "current-password",
  autoFocus,
  invalid,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  invalid?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        maxLength={128}
        aria-invalid={invalid || undefined}
        className={cn(v3Input, "pr-14", invalid && "border-erreur")}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-pilule text-v3-muted"
      >
        {show ? <EyeOff size={19} /> : <Eye size={19} />}
      </button>
    </div>
  );
}

/** Message dans la page : information, erreur ou réussite. */
export function Notice({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "error" | "success";
  title?: ReactNode;
  children?: ReactNode;
}) {
  const Icon = tone === "error" ? AlertCircle : tone === "success" ? CheckCircle2 : Info;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-[18px] px-4 py-3.5 text-[14px] leading-[1.45]",
        tone === "info" && "border border-v3-border bg-white text-v3-muted",
        tone === "error" && "bg-[#FBEAEA] text-[#8C1D18]",
        tone === "success" && "bg-[#E6F6EC] text-[#1F6B43]",
      )}
    >
      <Icon size={18} className="mt-px shrink-0" strokeWidth={2} />
      <div className="min-w-0 flex-1">
        {title && (
          <b className={cn("block text-[14.5px]", tone === "info" && "text-v3-ink")}>{title}</b>
        )}
        {children}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  children,
}: {
  icon: ReactNode;
  title: string;
  text?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-[22px] border border-v3-border bg-white px-6 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-[18px] bg-v3-bg text-v3-muted">
        {icon}
      </span>
      <b className="mt-4 text-[17px]">{title}</b>
      {text && (
        <p className="mt-1.5 max-w-[280px] text-[14px] leading-[1.45] text-v3-muted">{text}</p>
      )}
      {children}
    </div>
  );
}

/** Panneau du bas V3. Monté seulement quand il est ouvert. */
export function Sheet({
  title,
  description,
  onClose,
  dismissible = true,
  children,
}: {
  title: string;
  description?: ReactNode;
  onClose: () => void;
  dismissible?: boolean;
  children: ReactNode;
}) {
  return (
    <Drawer.Root
      open
      dismissible={dismissible}
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-v3-ink/55" />
        <Drawer.Content
          aria-describedby={undefined}
          className="v3-app fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-xl flex-col rounded-t-[30px] bg-v3-bg px-5 pt-2.5 font-site text-v3-ink outline-none"
          style={{ paddingBottom: "max(26px, env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto mb-4 h-[5px] w-10 shrink-0 rounded-[5px] bg-[#D8D0CA]" />
          <Drawer.Title className="text-[22px] leading-[28px] font-bold tracking-tight">
            {title}
          </Drawer.Title>
          {description && (
            <div className="mt-1.5 text-[14.5px] leading-[1.45] text-v3-muted">{description}</div>
          )}
          <div className="-mx-5 mt-5 overflow-y-auto px-5">{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

/** Carte d'accès au WhatsApp du support. */
export function WhatsAppCard({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3.5 rounded-[22px] border border-v3-border bg-white p-3.5 transition active:scale-[0.99]"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-[#1FA855] text-white">
        <WhatsAppIcon className="size-6" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="text-[15.5px]">{title}</b>
        <span className="text-[13px] leading-[1.4] text-v3-muted">{text}</span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-v3-hover" />
    </a>
  );
}
