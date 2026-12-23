import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { checkIsAdmin } from "@/lib/admin.functions";
import { GoogleAuthButton } from "@/components/auth/google-button";
import { AdminMfaStep } from "@/components/admin3/AdminMfaStep";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Connexion — Admin MonInvit" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLoginPage,
});

const inputClass =
  "h-[52px] w-full rounded-[16px] border-[1.5px] border-v3-border-soft bg-white px-4 text-[15px] font-semibold text-v3-ink outline-none transition placeholder:text-v3-tab-off focus:border-v3-ink";

/** Connexion au back-office (maquette A00). */
function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mfa, setMfa] = useState<"enroll" | "verify" | null>(null);

  /** Après le mot de passe (ou Google) : double authentification, puis back-office. */
  async function continueAsAdmin(): Promise<boolean> {
    let isAdmin = false;
    try {
      isAdmin = (await checkIsAdmin()).isAdmin;
    } catch {
      isAdmin = false;
    }
    if (!isAdmin) return false;
    const { data: lvl, error: lvlError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (lvlError || !lvl) {
      setError("Vérification de sécurité impossible pour l'instant. Rechargez la page.");
      return true;
    }
    if (lvl.currentLevel === "aal2") {
      navigate({ to: "/admin", replace: true });
    } else {
      setMfa(lvl.nextLevel === "aal2" ? "verify" : "enroll");
    }
    return true;
  }

  // Session déjà ouverte (retour de Google, ou renvoi depuis le back-office) :
  // on passe directement à la double authentification.
  useEffect(() => {
    void supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) await continueAsAdmin();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function cancelMfa() {
    await supabase.auth.signOut();
    setMfa(null);
    setPassword("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { data: signIn, error: err } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (err || !signIn.user) {
      setLoading(false);
      setError("Adresse e-mail ou mot de passe incorrect.");
      return;
    }
    // Le rôle est vérifié côté serveur : une seule source de vérité.
    const ok = await continueAsAdmin();
    setLoading(false);
    if (!ok) {
      await supabase.auth.signOut();
      setError("Ce compte n'a pas accès au back-office.");
    }
  }

  return (
    <div className="flex min-h-dvh bg-v3-bg font-site text-v3-ink max-lg:flex-col">
      {/* Panneau sombre */}
      <aside className="relative flex w-[41%] flex-none flex-col justify-between overflow-hidden bg-v3-ink px-11 py-10 text-white max-lg:w-full max-lg:px-6 max-lg:py-7">
        <div className="flex items-center gap-2.5">
          <img src="/media/logo-moninvit-blanc.png" alt="MonInvit" className="h-6 w-auto" />
          <span className="rounded-pilule bg-white/10 px-2.5 py-1 text-[11.5px] font-bold text-white/80">
            Admin
          </span>
        </div>
        <div className="max-lg:hidden">
          <h1 className="font-site text-[44px] leading-[1.02] font-bold tracking-[-0.03em]">
            Chaque fête,
            <br />
            chaque chiffre,
            <br />
            <span className="text-framboise-500">au même endroit.</span>
          </h1>
          <p className="mt-5 max-w-[380px] text-[15px] leading-[1.5] text-white/60">
            Le back-office de l'équipe MonInvit : revenus, événements, clientes et support.
          </p>
          <svg viewBox="0 0 480 190" className="mt-9 w-full" aria-hidden="true">
            {[40, 90, 140].map((y) => (
              <line key={y} x1="0" x2="480" y1={y} y2={y} stroke="rgba(255,255,255,.06)" />
            ))}
            <path
              d="M0 150 L45 140 L90 136 L135 128 L180 126 L225 118 L270 116 L315 106 L360 102 L405 94 L450 86 L480 78"
              fill="none"
              stroke="rgba(255,255,255,.22)"
              strokeWidth="1.5"
            />
            <path
              d="M0 132 L45 110 L90 118 L135 92 L180 84 L225 90 L270 64 L315 52 L360 60 L405 30 L450 18 L480 4 L480 190 L0 190 Z"
              fill="rgba(232,32,80,.14)"
            />
            <path
              d="M0 132 L45 110 L90 118 L135 92 L180 84 L225 90 L270 64 L315 52 L360 60 L405 30 L450 18 L480 4"
              fill="none"
              stroke="#E82050"
              strokeWidth="2.2"
            />
          </svg>
        </div>
        <div className="flex gap-6 text-[12px] text-white/40 max-lg:hidden">
          <span>© {new Date().getFullYear()} New Wave Conception</span>
          <span>Abidjan, Côte d'Ivoire</span>
        </div>
      </aside>

      {/* Formulaire */}
      <main className="flex flex-1 flex-col px-6 py-8">
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-[380px]">
            {mfa ? (
              <AdminMfaStep
                key={mfa}
                mode={mfa}
                onDone={() => navigate({ to: "/admin", replace: true })}
                onCancel={() => void cancelMfa()}
              />
            ) : (
              <>
                <span className="text-[11.5px] font-bold tracking-[0.08em] text-v3-muted-light uppercase">
                  Espace réservé à l'équipe
                </span>
                <h2 className="mt-2 font-site text-[32px] leading-[1.1] font-bold tracking-[-0.025em]">
                  Connexion
                </h2>
                <p className="mt-2 text-[15px] text-v3-muted">
                  Connectez-vous avec votre compte d'équipe.
                </p>

                <div className="mt-7">
                  <GoogleAuthButton
                    next="/admin"
                    onError={setError}
                    className="h-[52px] text-[15px]"
                  />
                </div>

                <div className="my-5 flex items-center gap-3 text-[13px] font-semibold text-v3-muted">
                  <span className="h-px flex-1 bg-v3-border-soft" />
                  ou
                  <span className="h-px flex-1 bg-v3-border-soft" />
                </div>

                <form onSubmit={submit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="adm-email" className="text-[13px] font-bold text-[#4A423E]">
                      Adresse e-mail
                    </label>
                    <input
                      id="adm-email"
                      type="email"
                      required
                      autoComplete="username"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="adm-pw" className="text-[13px] font-bold text-[#4A423E]">
                        Mot de passe
                      </label>
                      <Link
                        to="/forgot-password"
                        className="text-[13px] font-bold underline underline-offset-[3px]"
                      >
                        Mot de passe oublié ?
                      </Link>
                    </div>
                    <div className="relative">
                      <input
                        id="adm-pw"
                        type={showPw ? "text" : "password"}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`${inputClass} pr-[52px]`}
                        aria-invalid={!!error}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        aria-label={showPw ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                        className="absolute top-1 right-1 grid size-11 place-items-center text-v3-muted"
                      >
                        {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {error ? (
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 text-[13px] leading-[1.4] text-erreur"
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0" />
                      {error}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-1 flex h-14 items-center justify-center gap-2 rounded-pilule bg-v3-ink text-[16px] font-bold text-white transition hover:opacity-90 disabled:opacity-60"
                  >
                    {loading ? "Vérification…" : "Se connecter"}
                    {loading ? null : <ArrowRight size={17} aria-hidden="true" />}
                  </button>
                </form>

                <p className="mt-6 text-center text-[13.5px] text-v3-muted">
                  Vous organisez un événement ?{" "}
                  <Link
                    to="/login"
                    className="font-bold text-v3-ink underline underline-offset-[3px]"
                  >
                    Espace organisateur
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
        <p className="flex items-center justify-center gap-2 text-center text-[13px] text-v3-muted">
          <ShieldAlert size={15} aria-hidden="true" />
          Accès réservé aux membres de l'équipe MonInvit.
        </p>
      </main>
    </div>
  );
}
