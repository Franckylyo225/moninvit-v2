import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AlertCircle } from "lucide-react";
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
  "h-[50px] w-full rounded-champ border-[1.5px] border-encre-200 bg-white px-3.5 font-ui text-[16px] text-encre-900 outline-none transition placeholder:text-encre-400 focus:border-encre-900 focus:ring-[3px] focus:ring-framboise-500/15";

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const routeAfterAuth = async () => {
    const { data: userRes } = await supabase.auth.getUser();
    const userId = userRes.user?.id;
    if (userId) {
      let events: Awaited<ReturnType<typeof getOwnWeddings>>["events"] = [];
      try {
        events = (await getOwnWeddings()).events;
      } catch {
        navigate({ to: "/dashboard" });
        return;
      }
      if (events.length >= 2) {
        navigate({ to: "/dashboard/events" });
        return;
      }
      if (events.length === 1) {
        const row = events[0];
        const resume = onboardingResumePath(row.onboarding_step as number | null, {
          hasNames: Boolean(
            String(row.partner1_name ?? "").trim() && String(row.partner2_name ?? "").trim(),
          ),
        });
        if (resume) {
          navigate({ to: resume });
          return;
        }
      }
      if (events.length === 0) {
        navigate({ to: FIRST_ONBOARDING_STEP });
        return;
      }
    }
    navigate({ to: "/dashboard" });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (err) {
      setError("Ce mot de passe ne correspond pas à ce compte. Réessayez ou réinitialisez-le.");
      return;
    }
    await routeAfterAuth();
  };

  return (
    <div className="flex min-h-dvh flex-col bg-greige font-ui text-encre-900" style={{ maxWidth: 480, margin: "0 auto" }}>
      <header className="flex h-14 items-center px-4">
        <Link to="/">
          <Logo variant="framboise" />
        </Link>
      </header>

      <div className="flex flex-1 flex-col px-4 pb-7">
        <div className="mt-7">
          <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
            Espace organisateurs
          </p>
          <h1 className="mt-2 font-titre text-[28px] font-semibold leading-[1.2]">Bon retour</h1>
        </div>

        <div className="mt-6 flex flex-col gap-4">
          <button
            type="button"
            className="flex h-[50px] items-center justify-center rounded-bouton border-[1.5px] border-encre-200 bg-white text-[15px] font-bold text-encre-900 transition hover:bg-encre-100/50"
          >
            Continuer avec Google
          </button>

          <div className="flex items-center gap-3 text-[13px] text-encre-500">
            <span className="h-px flex-1 bg-encre-200" />
            ou
            <span className="h-px flex-1 bg-encre-200" />
          </div>

          <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-[13px] font-bold text-encre-700">E-mail</label>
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

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pw" className="text-[13px] font-bold text-encre-700">Mot de passe</label>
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
              className="self-start text-[14px] font-bold text-framboise-600 hover:underline"
            >
              Mot de passe oublié ?
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="flex h-[52px] items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-60"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>
        </div>

        <div className="mt-auto pt-10 text-center text-[14px] text-encre-500">
          Pas encore de compte ?{" "}
          <Link to="/signup" className="font-extrabold text-framboise-600 hover:underline">Créer un compte</Link>
        </div>
      </div>
    </div>
  );
}
