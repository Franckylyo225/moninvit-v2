import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthFrame } from "@/components/auth/auth-layout";
import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/site/SiteChrome";
import { fbq } from "@/lib/facebook-pixel";
import { notifyAdminNewUser } from "@/lib/notify-admin.functions";
import { checkEmailAvailability } from "@/lib/auth.functions";
import { GoogleAuthButton } from "@/components/auth/google-button";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Inscription — MonInvit" },
      {
        name: "description",
        content:
          "Créez votre compte MonInvit. Votre page d'invitation prête en 10 minutes, payée à la publication.",
      },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [emailStatus, setEmailStatus] = useState<"idle" | "checking" | "available" | "used">(
    "idle",
  );
  const emailTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const checkEmail = (value: string) => {
    if (emailTimeout.current) clearTimeout(emailTimeout.current);
    if (!value.includes("@")) {
      setEmailStatus("idle");
      return;
    }
    setEmailStatus("checking");
    emailTimeout.current = setTimeout(async () => {
      try {
        const { available } = await checkEmailAvailability({ data: { email: value } });
        setEmailStatus(available ? "available" : "used");
      } catch {
        setEmailStatus("idle");
      }
    }, 450);
  };

  useEffect(
    () => () => {
      if (emailTimeout.current) clearTimeout(emailTimeout.current);
    },
    [],
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim().includes("@")) return setError("Adresse e-mail invalide.");
    if (emailStatus === "checking") return setError("Vérification de l'adresse en cours.");
    if (emailStatus === "used") return setError("Cette adresse est déjà utilisée.");
    if (password.length < 8)
      return setError("Le mot de passe doit contenir au moins 8 caractères.");
    setLoading(true);
    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/verify-email`,
      },
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    fbq("track", "CompleteRegistration", { content_name: "signup" });
    void notifyAdminNewUser({ data: { userEmail: email, userName: email.split("@")[0] } }).catch(
      () => {},
    );
    if (data.session) {
      navigate({ to: "/onboarding/evenement" });
    } else {
      navigate({ to: "/verify-email", search: { email } });
    }
  };

  return (
    <AuthFrame variant="signup">
      <div
        className="v3-app flex min-h-dvh flex-col bg-v3-bg font-site text-v3-ink lg:min-h-0 lg:w-full lg:py-10"
        style={{ maxWidth: 480, margin: "0 auto" }}
      >
        <header className="flex h-14 items-center px-5">
          <Link to="/">
            <Logo variant="framboise" />
          </Link>
        </header>

        <div className="flex flex-1 flex-col px-5 pb-7">
          <div className="mt-7">
            <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight">
              Créez votre compte
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-v3-muted">
              Créez votre page, payez à la publication. À partir de 4 500 F, sans abonnement.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-4">
            {/* Google */}
            <div className="flex flex-col gap-2">
              <GoogleAuthButton onError={setGoogleError} />
              {googleError && (
                <p role="alert" className="text-[13px] leading-[1.4] text-erreur">
                  {googleError}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 text-[13px] text-v3-muted">
              <span className="h-px flex-1 bg-v3-border-soft" />
              ou avec votre e-mail
              <span className="h-px flex-1 bg-v3-border-soft" />
            </div>

            <form onSubmit={submit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-[13px] font-bold text-v3-muted">
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    const v = e.target.value.toLowerCase().trim();
                    setEmail(v);
                    checkEmail(v);
                  }}
                  placeholder="aya.kouassi@exemple.ci"
                  className={inputClass}
                  aria-invalid={emailStatus === "used"}
                />
                {emailStatus === "used" && (
                  <p className="flex items-center gap-1.5 text-[12px] text-erreur">
                    Cette adresse est déjà utilisée.{" "}
                    <Link
                      to="/login"
                      className="font-bold text-v3-ink underline underline-offset-[3px]"
                    >
                      Se connecter
                    </Link>
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pw" className="text-[13px] font-bold text-v3-muted">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    id="pw"
                    type={showPw ? "text" : "password"}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8 caractères minimum"
                    className={`${inputClass} pr-[52px]`}
                  />
                  <button
                    type="button"
                    aria-label={showPw ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-1 top-1 flex size-[44px] items-center justify-center text-v3-muted"
                  >
                    {showPw ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </div>
                <span className="text-[12.5px] text-v3-muted">8 caractères minimum.</span>
              </div>

              {error && <p className="text-[13px] text-erreur">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="flex h-14 items-center justify-center rounded-pilule bg-framboise-500 text-[16px] font-bold text-white transition hover:bg-framboise-600 disabled:opacity-60"
              >
                {loading ? "Création..." : "Créer mon compte"}
              </button>

              <p className="text-[12.5px] leading-[1.45] text-v3-muted">
                En créant un compte, vous acceptez les{" "}
                <Link
                  to="/conditions-generales-de-vente"
                  className="font-bold text-v3-ink underline underline-offset-[3px]"
                >
                  conditions d'utilisation
                </Link>{" "}
                et la{" "}
                <Link
                  to="/politique-de-confidentialite"
                  className="font-bold text-v3-ink underline underline-offset-[3px]"
                >
                  politique de confidentialité
                </Link>
                .
              </p>
            </form>
          </div>

          <div className="mt-auto pt-10 text-center text-[14px] text-v3-muted">
            Déjà un compte ?{" "}
            <Link to="/login" className="font-bold text-v3-ink underline underline-offset-[3px]">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </AuthFrame>
  );
}

const inputClass =
  "h-[52px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 font-site text-[16px] font-semibold text-v3-ink outline-none transition placeholder:text-v3-hover focus:border-v3-ink focus:ring-[3px] focus:ring-framboise-500/15";
