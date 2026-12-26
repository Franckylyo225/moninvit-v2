import { trackAuth } from "@/lib/creation-analytics";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthFrame } from "@/components/auth/auth-layout";
import { useState } from "react";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { usePostAuthNavigate } from "@/lib/auth-redirect";
import { GoogleAuthButton } from "@/components/auth/google-button";
import { Logo } from "@/components/site/SiteChrome";
import { awaitsAccount, creationFields, useCreation } from "@/lib/creation-draft";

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

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const draft = useCreation();
  const waiting = awaitsAccount(draft) && !!creationFields(draft);

  // Destination directe dans le nouvel espace, sans page intermédiaire.
  const routeAfterAuth = usePostAuthNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    trackAuth("login_started", "email");
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) {
      setLoading(false);
      setError(
        "Ce mot de passe ne correspond pas à ce compte. Réessayez, ou choisissez-en un nouveau avec « Mot de passe oublié », notamment si c'est votre première connexion sur cette version.",
      );
      return;
    }
    trackAuth("login", "email");
    // Le bouton reste en attente jusqu'à l'arrivée dans l'espace.
    await routeAfterAuth(data.user?.id);
  };

  return (
    <AuthFrame variant="login">
      <div
        className="v3-app flex min-h-dvh flex-col bg-v3-bg font-site text-v3-ink lg:min-h-0 lg:w-full lg:py-10"
        style={{ maxWidth: 480, margin: "0 auto" }}
      >
        <header className="flex h-16 items-center px-5">
          <Link
            to={waiting ? "/creer/compte" : "/"}
            className="flex size-11 items-center justify-center rounded-pilule"
            aria-label="Retour"
          >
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
              {waiting
                ? "Connectez-vous : votre invitation s'enregistre aussitôt dans votre compte."
                : "Connectez-vous pour retrouver vos événements."}
            </p>
            {/* Transition : les comptes de l'ancienne version ont été importés
              sans leur mot de passe, qui n'a pas pu être exporté. */}
            <p className="mt-4 rounded-2xl border border-v3-border-soft bg-white px-4 py-3 text-[14px] leading-[1.45] text-[#4A423E]">
              MonInvit fait peau neuve. Première connexion sur cette version ?{" "}
              <Link
                to="/forgot-password"
                className="font-bold text-v3-ink underline underline-offset-[3px]"
              >
                Choisissez un nouveau mot de passe
              </Link>
              , vos événements vous attendent.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <GoogleAuthButton
                onError={setGoogleError}
                onStart={() => trackAuth("login_started", "google")}
              />
              {googleError && (
                <p role="alert" className="text-[13px] leading-[1.4] text-erreur">
                  {googleError}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 text-[13px] font-semibold text-v3-muted">
              <span className="h-px flex-1 bg-v3-border-soft" />
              ou
              <span className="h-px flex-1 bg-v3-border-soft" />
            </div>

            <form onSubmit={submit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-[13px] font-bold text-[#4A423E]">
                  E-mail
                </label>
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
                <label htmlFor="pw" className="text-[13px] font-bold text-[#4A423E]">
                  Mot de passe
                </label>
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
            <Link
              to={waiting ? "/creer/compte" : "/signup"}
              className="font-bold text-v3-ink underline underline-offset-[3px]"
            >
              Créer un compte
            </Link>
          </div>
        </div>
      </div>
    </AuthFrame>
  );
}
