import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useConsent } from "@/lib/consent";

// Bandeau et préférences de cookies, dans la charte V3 : papier chaud, encre,
// framboise pour les interrupteurs. « Refuser » et « Accepter » ont le même
// poids, comme le demandent les recommandations sur le consentement.

function Toggle({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className="grid h-11 shrink-0 place-items-center disabled:cursor-not-allowed"
    >
      <span
        className={
          "relative block h-7 w-12 rounded-pilule transition-colors " +
          (checked ? "bg-framboise-500" : "bg-v3-border-soft") +
          (disabled ? " opacity-50" : "")
        }
      >
        <span
          className={
            "absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all " +
            (checked ? "left-6" : "left-1")
          }
        />
      </span>
    </button>
  );
}

const btnLine =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-5 text-[14.5px] font-bold text-v3-ink transition hover:border-v3-ink";
const btnInk =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-pilule bg-v3-ink px-5 text-[14.5px] font-bold text-white transition hover:opacity-90";

const CATEGORIES = [
  {
    key: "necessary",
    title: "Nécessaires",
    text: "Connexion, sécurité et mémoire de vos choix. Toujours actifs.",
  },
  {
    key: "analytics",
    title: "Mesure d'audience",
    text: "Google Analytics, pour comprendre l'usage du site et l'améliorer.",
  },
  {
    key: "marketing",
    title: "Publicité",
    text: "Mesure de nos campagnes publicitaires (Facebook).",
  },
] as const;

export function ConsentManager() {
  const {
    consent,
    ready,
    preferencesOpen,
    closePreferences,
    openPreferences,
    acceptAll,
    rejectAll,
    save,
  } = useConsent();
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    if (preferencesOpen) {
      setAnalytics(consent?.categories.analytics ?? false);
      setMarketing(consent?.categories.marketing ?? false);
    }
  }, [preferencesOpen, consent]);

  useEffect(() => {
    if (!preferencesOpen || !consent) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closePreferences();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [preferencesOpen, consent, closePreferences]);

  const embedded =
    typeof window !== "undefined" &&
    (window.self !== window.top || new URLSearchParams(window.location.search).has("embed"));

  if (!ready || embedded) return null;

  const showBanner = !consent && !preferencesOpen;
  if (!showBanner && !preferencesOpen) return null;

  return (
    <>
      {showBanner ? (
        <div
          role="dialog"
          aria-live="polite"
          aria-labelledby="consent-title"
          className="fixed inset-x-0 bottom-0 z-[120] p-3 font-site sm:inset-x-auto sm:bottom-5 sm:left-5 sm:p-0"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <div className="w-full rounded-[24px] border border-v3-border bg-white p-5 text-v3-ink shadow-[0_24px_60px_-20px_rgba(22,17,15,0.35)] sm:w-[400px]">
            <h2 id="consent-title" className="font-site text-[17px] font-extrabold tracking-tight">
              Des cookies, avec votre accord
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-v3-muted">
              Ils nous aident à mesurer l'audience et à améliorer MonInvit. Les cookies nécessaires
              restent actifs.{" "}
              <Link
                to="/politique-de-confidentialite"
                className="font-semibold text-v3-ink underline underline-offset-2"
              >
                En savoir plus
              </Link>
            </p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={rejectAll} className={btnLine}>
                Refuser
              </button>
              <button type="button" onClick={acceptAll} className={btnInk}>
                Accepter
              </button>
            </div>
            <button
              type="button"
              onClick={openPreferences}
              className="mt-1 min-h-11 w-full text-[13.5px] font-semibold text-v3-muted underline underline-offset-2 hover:text-v3-ink"
            >
              Choisir par catégorie
            </button>
          </div>
        </div>
      ) : null}

      {preferencesOpen ? (
        <div className="fixed inset-0 z-[130] flex items-end justify-center font-site sm:items-center">
          <div
            className="absolute inset-0 bg-v3-ink/45"
            onClick={() => (consent ? closePreferences() : undefined)}
            aria-hidden
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="consent-prefs-title"
            className="relative z-10 max-h-[88dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[28px] bg-white p-6 text-v3-ink shadow-[0_24px_60px_-20px_rgba(22,17,15,0.4)] sm:rounded-[28px]"
            style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
          >
            <h2 id="consent-prefs-title" className="font-site text-[22px] font-extrabold tracking-tight">
              Vos choix de cookies
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-v3-muted">
              Votre choix est enregistré sur cet appareil. Vous pouvez le changer à tout moment
              depuis le lien « Cookies » en bas de page.
            </p>

            <ul className="mt-4 divide-y divide-v3-border">
              {CATEGORIES.map((c) => {
                const checked =
                  c.key === "necessary" ? true : c.key === "analytics" ? analytics : marketing;
                const set =
                  c.key === "analytics"
                    ? setAnalytics
                    : c.key === "marketing"
                      ? setMarketing
                      : undefined;
                return (
                  <li key={c.key} className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold">{c.title}</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-v3-muted">{c.text}</p>
                    </div>
                    <Toggle
                      checked={checked}
                      onChange={set}
                      disabled={c.key === "necessary"}
                      label={c.key === "necessary" ? `${c.title} (toujours actifs)` : c.title}
                    />
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 flex gap-2">
              <button type="button" onClick={rejectAll} className={btnLine}>
                Tout refuser
              </button>
              <button
                type="button"
                onClick={() => save({ analytics, marketing })}
                className={btnInk}
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
