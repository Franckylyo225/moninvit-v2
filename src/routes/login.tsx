import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getOwnWeddings } from "@/lib/dashboard.functions";
import { FIRST_ONBOARDING_STEP, onboardingResumePath } from "@/lib/onboarding-steps";
import { Logo } from "@/components/site/SiteChrome";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Connexion — MonInvit" },
      { name: "description", content: "Connectez-vous à votre espace organisateur MonInvit." },
    ],
  }),
  component: LoginPage,
});

const inputClass =
  "h-[58px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4.5 font-site text-[17px] font-semibold text-v3-ink outline-none transition placeholder:text-v3-tab-off focus:border-v3-ink";

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Destination directe dans le nouvel espace, sans passer par l'ancien
  // tableau de bord : aucune page intermédiaire ne s'affiche.
  const routeAfterAuth = async () => {
    let events: Awaited<ReturnType<typeof getOwnWeddings>>["events"] = [];
    try {
      events = (await getOwnWeddings()).events;
    } catch {
      // La liste se recharge elle-même et propose de réessayer.
      navigate({ to: "/app", replace: true });
      return;
    }
    if (events.length === 0) {
      navigate({ to: FIRST_ONBOARDING_STEP, replace: true });
      return;
    }
    if (events.length >= 2) {
      navigate({ to: "/app", replace: true });
      return;
    }
    const row = events[0];
    const resume = onboardingResumePath(row.onboarding_step as number | null, {
      hasNames: Boolean(
        String(row.partner1_name ?? "").trim() && String(row.partner2_name ?? "").trim(),
      ),
    });
    if (resume) {
      navigate({ to: resume, replace: true });
      return;
    }
    navigate({ to: "/app/e/$id/accueil", params: { id: String(row.id) }, replace: true });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) {
      setLoading(false);
      setError(
        "Ce mot de passe ne correspond pas à ce compte. Réessayez, ou choisissez-en un nouveau avec « Mot de passe oublié », notamment si c'est votre première connexion sur cette version.",
      );
      return;
    }
    // Le bouton reste en attente jusqu'à l'arrivée dans l'espace.
    await routeAfterAuth();
  };

  return (
    <div className="v3-app flex min-h-dvh flex-col bg-v3-bg font-site text-v3-ink" style={{ maxWidth: 480, margin: "0 auto" }}>
      <header className="flex h-16 items-center px-5">
        <Link to="/" className="flex size-11 items-center justify-center rounded-pilule" aria-label="Retour">
          <ArrowLeft size={20} strokeWidth={1.8} />
        </Link>
        <Link to="/" aria-label="MonInvit — accueil" className="ml-1">
          <Logo variant="framboise" className="h-6" />
        </Link>
      </header>

      <div className="flex flex-1 flex-col px-5 pb-8">
        <div className="mt-4">
          <h1 className="text-[30px] font-bold leading-[1.08] tracking-tight">Bon retour</h1>
          <p className="mt-2 text-[15.5px] text-v3-muted">
            Connectez-vous pour retrouver vos événements.
          </p>
          {/* Transition : les comptes de l'ancienne version ont été importés
              sans leur mot de passe, qui n'a pas pu être exporté. */}
          <p className="mt-4 rounded-2xl border border-v3-border-soft bg-white px-4 py-3 text-[14px] leading-[1.45] text-[#4A423E]">
            MonInvit fait peau neuve. Première connexion sur cette version ?{" "}
            <Link to="/forgot-password" className="font-bold text-v3-ink underline underline-offset-[3px]">
              Choisissez un nouveau mot de passe
            </Link>
            , vos événements vous attendent.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4">
          <button
            type="button"
            className="flex h-14 items-center justify-center gap-2.5 rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] font-bold transition hover:bg-v3-border/50"
          >
            <GoogleIcon />
            Continuer avec Google
          </button>

          <div className="flex items-center gap-3 text-[13px] font-semibold text-v3-muted">
            <span className="h-px flex-1 bg-v3-border-soft" />
            ou
            <span className="h-px flex-1 bg-v3-border-soft" />
          </div>

          <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-[13px] font-bold text-[#4A423E]">E-mail</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aya.kouassi@exemple.ci"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="pw" className="text-[13px] font-bold text-[#4A423E]">Mot de passe</label>
              <input
                id="pw"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Votre mot de passe"
                className={`${inputClass} ${error ? "border-erreur" : ""}`}
                aria-invalid={!!error}
              />
              {error && (
                <span className="flex items-start gap-1.5 text-[13px] leading-[1.4] text-erreur">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {error}
                </span>
              )}
            </div>

            <Link
              to="/forgot-password"
              className="self-start text-[14px] font-bold text-v3-ink underline underline-offset-[3px]"
            >
              Mot de passe oublié ?
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="flex h-14 items-center justify-center rounded-pilule bg-v3-ink text-[16px] font-bold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>
        </div>

        <div className="mt-auto pt-10 text-center text-[14.5px] text-v3-muted">
          Pas encore de compte ?{" "}
          <Link to="/signup" className="font-bold text-v3-ink underline underline-offset-[3px]">Créer un compte</Link>
        </div>
      </div>
    </div>
  );
}
