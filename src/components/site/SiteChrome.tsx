import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRight, ChevronUp, X, Menu } from "lucide-react";
import { openConsentPreferences } from "@/lib/consent";

const EVENT_FAMILIES = [
  { label: "Anniversaire", to: "/evenements" },
  { label: "Baptême", to: "/evenements" },
  { label: "Événement d'entreprise", to: "/evenements/entreprise" },
  { label: "Inauguration", to: "/evenements" },
  { label: "Hommage et funérailles", to: "/evenements" },
  { label: "Autres célébrations", to: "/evenements" },
] as const;

export function Logo({ className = "", variant = "white" }: { className?: string; variant?: "white" | "framboise" }) {
  const src = variant === "framboise"
    ? "/media/a53d13c7-logo-moninvit.png"
    : "/media/logo-moninvit-blanc.png";
  return (
    <img
      src={src}
      alt="MonInvit.com"
      className={`h-7 w-auto ${className}`}
    />
  );
}

export function LogoIcon({ className = "" }: { className?: string }) {
  return (
    <img
      src="/media/d10bd409-logo-heart.png"
      alt="MonInvit"
      className={`size-6 ${className}`}
    />
  );
}

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);
  const [desktopEventsOpen, setDesktopEventsOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    setEventsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!desktopEventsOpen) return;
    const close = () => setDesktopEventsOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [desktopEventsOpen]);

  const navLinkClass = (active: boolean) =>
    `text-[14px] font-semibold transition ${active ? "text-framboise-500" : "text-white/80 hover:text-white"}`;

  return (
    <>
      <header className="sticky top-0 z-50 bg-nuit">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 lg:px-5">
          <Link to="/" aria-label="MonInvit — accueil" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Navigation principale" className="hidden items-center gap-6 lg:flex">
            <Link to="/mariages" className={navLinkClass(pathname.startsWith("/mariages"))}>
              Mariages
            </Link>
            <div className="relative">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setDesktopEventsOpen((v) => !v); }}
                className={`flex items-center gap-1 ${navLinkClass(pathname.startsWith("/evenements"))}`}
              >
                Événements
                <ChevronRight className={`size-3.5 transition-transform ${desktopEventsOpen ? "rotate-90" : ""}`} />
              </button>
              {desktopEventsOpen && (
                <div className="absolute left-0 top-full mt-2 w-56 rounded-carte border border-white/10 bg-nuit p-2 shadow-feuille">
                  {EVENT_FAMILIES.map((f) => (
                    <Link
                      key={f.label}
                      to={f.to}
                      className="block rounded-champ px-3 py-2.5 text-[13.5px] text-white/80 transition hover:bg-white/10 hover:text-white"
                    >
                      {f.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link to="/tarifs" className={navLinkClass(pathname.startsWith("/tarifs"))}>
              Tarifs
            </Link>
            <Link to="/comment-ca-marche" className={navLinkClass(pathname.startsWith("/comment-ca-marche"))}>
              Comment ça marche
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="hidden rounded-pilule border border-white/30 px-4 py-2 text-[14px] font-bold text-white transition hover:border-white/50 lg:inline-flex"
            >
              Connexion
            </Link>
            <Link
              to="/signup"
              className="rounded-pilule bg-framboise-500 px-4 py-2 text-[14px] font-extrabold text-white transition hover:bg-framboise-600"
            >
              Inscription
            </Link>
            <button
              type="button"
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="grid size-11 place-items-center text-white lg:hidden"
            >
              {open ? <X className="size-6" strokeWidth={1.8} /> : <Menu className="size-6" strokeWidth={1.8} />}
            </button>
          </div>
        </div>
      </header>

      {/* Menu mobile plein écran */}
      {open && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-nuit text-white lg:hidden" style={{ paddingTop: "env(safe-area-inset-top)" }}>
          <div className="flex items-center justify-between px-4 py-4">
            <Logo />
            <button
              type="button"
              aria-label="Fermer le menu"
              onClick={() => setOpen(false)}
              className="grid size-11 place-items-center"
            >
              <X className="size-6" strokeWidth={1.8} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 pb-4">
            <Link
              to="/mariages"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-white/10 py-5 font-site text-2xl font-bold"
            >
              Mariages
              <ChevronRight className="size-5 text-white/40" />
            </Link>

            <div className="border-b border-white/10">
              <button
                type="button"
                onClick={() => setEventsOpen((v) => !v)}
                className="flex w-full items-center justify-between py-5 font-site text-2xl font-bold"
              >
                Événements
                {eventsOpen ? <ChevronUp className="size-5 text-framboise-500" /> : <ChevronRight className="size-5 text-white/40" />}
              </button>
              {eventsOpen && (
                <div className="flex flex-col gap-0.5 pb-4 pl-3">
                  {EVENT_FAMILIES.map((f) => (
                    <Link
                      key={f.label}
                      to={f.to}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 border-l-2 border-framboise-500/40 py-3 pl-4 text-[15px] text-white/80 transition hover:text-white"
                    >
                      {f.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/tarifs"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-white/10 py-5 font-site text-2xl font-bold"
            >
              Tarifs
              <ChevronRight className="size-5 text-white/40" />
            </Link>

            <Link
              to="/comment-ca-marche"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-white/10 py-5 font-site text-2xl font-bold"
            >
              Comment ça marche
              <ChevronRight className="size-5 text-white/40" />
            </Link>

            <div className="mt-4 flex items-center gap-6 text-[15px] text-white/60">
              <Link to="/guide" onClick={() => setOpen(false)} className="hover:text-white">
                Guide de l'organisatrice
              </Link>
              <Link to="/blog" onClick={() => setOpen(false)} className="hover:text-white">
                Blog
              </Link>
            </div>
          </nav>

          <div className="flex flex-col gap-3 px-4 pb-6" style={{ paddingBottom: "calc(24px + env(safe-area-inset-bottom, 0px))" }}>
            <Link
              to="/signup"
              onClick={() => setOpen(false)}
              className="flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 text-[15px] font-extrabold text-white"
            >
              Inscription
            </Link>
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="flex h-[52px] items-center justify-center rounded-pilule border border-white/30 text-[15px] font-bold text-white"
            >
              Connexion
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

export function MobileStickyCta() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[100] flex items-center justify-between gap-3 bg-white px-5 md:hidden"
      style={{
        paddingTop: "10px",
        paddingBottom: "calc(10px + env(safe-area-inset-bottom, 0px))",
        borderTop: "1px solid #F4EFF0",
        boxShadow: "0 -4px 20px rgba(32,26,28,0.08)",
      }}
    >
      <div className="min-w-0">
        <p className="text-[13px] font-bold leading-tight text-encre-900">
          Invitation en ligne
        </p>
        <p className="truncate text-[11px] leading-tight text-encre-500">
          Gratuit jusqu'a la publication
        </p>
      </div>
      <Link to="/signup" className="shrink-0 rounded-pilule bg-framboise-500 px-[18px] py-[10px] text-[13px] font-extrabold text-white">
        Commencer
      </Link>
    </div>
  );
}

const FOOTER_EVENTS = [
  { label: "Mariage", to: "/mariages" },
  { label: "Anniversaire", to: "/evenements" },
  { label: "Baptême", to: "/evenements" },
  { label: "Entreprise", to: "/evenements/entreprise" },
  { label: "Inauguration", to: "/evenements" },
  { label: "Hommage", to: "/evenements" },
] as const;

const FOOTER_PAGES = [
  { label: "À propos", to: "/contact" },
  { label: "Blog", to: "/blog" },
  { label: "Presse", to: "/contact" },
  { label: "Contact", to: "/contact" },
] as const;

const FOOTER_RESOURCES = [
  { label: "Tarifs", to: "/tarifs" },
  { label: "Comment ça marche", to: "/comment-ca-marche" },
  { label: "Guide de l'organisatrice", to: "/guide" },
  { label: "Thèmes", to: "/themes" },
] as const;

const FOOTER_HELP = [
  { label: "Centre d'aide", to: "/contact" },
  { label: "Support WhatsApp", href: "https://wa.me/2250718525502" },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-nuit pb-8 pt-16 text-white">
      <div className="mx-auto max-w-6xl px-4 lg:px-5">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Logo />
            <p className="mt-4 text-[13.5px] leading-relaxed text-white/50">
              Invitez depuis votre téléphone.
            </p>
            <div className="mt-4 flex gap-3">
              <span className="rounded-champ bg-white/10 px-3 py-1.5 text-[12px] font-bold text-white/60">Sur Android</span>
              <span className="rounded-champ bg-white/10 px-3 py-1.5 text-[12px] font-bold text-white/60">Sur iPhone</span>
            </div>
            <div className="mt-5 flex gap-3">
              {["Instagram", "TikTok", "WhatsApp"].map((s) => (
                <a
                  key={s}
                  href={
                    s === "Instagram" ? "https://www.instagram.com/moninvit_web/"
                    : s === "TikTok" ? "https://www.tiktok.com/@moninvit.com"
                    : "https://wa.me/2250718525502"
                  }
                  target="_blank"
                  rel="noreferrer noopener"
                  className="grid size-10 place-items-center rounded-full bg-white/10 text-white/60 transition hover:bg-white/20"
                  aria-label={s}
                >
                  <SocialIcon name={s} />
                </a>
              ))}
            </div>
          </div>

          {/* Columns */}
          <FooterCol title="Événements" items={FOOTER_EVENTS} />
          <FooterCol title="MonInvit" items={FOOTER_PAGES} />
          <FooterCol title="Ressources" items={FOOTER_RESOURCES} />
          <FooterCol title="Aide" items={FOOTER_HELP} />
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-[12px] text-white/40">
              © {year} moninvit.com. Tous droits réservés.
            </p>
            <div className="flex flex-wrap gap-4 text-[12px] text-white/40">
              <Link to="/politique-de-confidentialite" className="hover:text-white/60">Confidentialité</Link>
              <Link to="/conditions-generales-de-vente" className="hover:text-white/60">Conditions d'utilisation</Link>
              <button type="button" onClick={() => openConsentPreferences()} className="hover:text-white/60">Cookies</button>
              <Link to="/mentions-legales" className="hover:text-white/60">Mentions légales</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: readonly { label: string; to?: string; href?: string }[] }) {
  return (
    <div>
      <h3 className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-white/40">{title}</h3>
      <ul className="mt-4 flex flex-col gap-2.5">
        {items.map((item) => (
          <li key={item.label}>
            {item.href ? (
              <a href={item.href} target="_blank" rel="noreferrer noopener" className="text-[14px] text-white/70 transition hover:text-white">
                {item.label}
              </a>
            ) : (
              <Link to={item.to!} className="text-[14px] text-white/70 transition hover:text-white">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialIcon({ name }: { name: string }) {
  if (name === "Instagram") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="5" /><circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === "TikTok") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.3 6.7A4.5 4.5 0 0116 5V3h-3v13a3 3 0 11-2-2.8V10a6 6 0 104 5.7V11a7.5 7.5 0 004.3 1.3V9a4.5 4.5 0 01-1-2.3z" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.5 8.5 0 01-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1121 11.5z" />
    </svg>
  );
}

export function PageShell({
  eyebrow,
  title,
  intro,
  children,
  dark = false,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: string;
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-encre-900">
      <SiteHeader />
      <main id="main">
        <section className={dark ? "bg-nuit text-white" : "border-b border-encre-100 bg-gradient-to-b from-rose-poudre to-white"}>
          <div className="mx-auto max-w-4xl px-4 pb-10 pt-10 text-center sm:pb-14 sm:pt-16 lg:px-5">
            {eyebrow && (
              <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-3 font-site text-[36px] font-extrabold leading-[1.06] tracking-tight sm:text-[52px]">
              {title}
            </h1>
            {intro && (
              <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-relaxed text-encre-500">
                {intro}
              </p>
            )}
          </div>
        </section>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
