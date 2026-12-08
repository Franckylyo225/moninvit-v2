import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/site/SiteChrome";
import { fbq } from "@/lib/facebook-pixel";
import { notifyAdminNewUser } from "@/lib/notify-admin.functions";
import { checkEmailAvailability } from "@/lib/auth.functions";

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
  const [loading, setLoading] = useState(false);
  const [emailStatus, setEmailStatus] = useState<"idle" | "checking" | "available" | "used">("idle");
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

  useEffect(() => () => { if (emailTimeout.current) clearTimeout(emailTimeout.current); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim().includes("@")) return setError("Adresse e-mail invalide.");
    if (emailStatus === "checking") return setError("Vérification de l'adresse en cours.");
    if (emailStatus === "used") return setError("Cette adresse est déjà utilisée.");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    setLoading(true);
    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: "https://moninvit.com/verify-email",
      },
    });
    setLoading(false);
    if (err) { setError(err.message); return; }
    fbq("track", "CompleteRegistration", { content_name: "signup" });
    void notifyAdminNewUser({ data: { userEmail: email, userName: email.split("@")[0] } }).catch(() => {});
    if (data.session) {
      navigate({ to: "/onboarding/evenement" });
    } else {
      navigate({ to: "/verify-email", search: { email } });
    }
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
          <h1 className="font-titre text-[28px] font-semibold leading-[1.2]">Créez votre compte</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-encre-500">
            Créez votre page, payez à la publication. À partir de 3 900 F, sans abonnement.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-4">
          {/* Google — wired but button only, no action yet */}
          <button
            type="button"
            className="flex h-[50px] items-center justify-center rounded-bouton border-[1.5px] border-encre-200 bg-white text-[15px] font-bold text-encre-900 transition hover:bg-encre-100/50"
          >
            Continuer avec Google
          </button>

          <div className="flex items-center gap-3 text-[13px] text-encre-500">
            <span className="h-px flex-1 bg-encre-200" />
            ou avec votre e-mail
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
                onChange={(e) => { const v = e.target.value.toLowerCase().trim(); setEmail(v); checkEmail(v); }}
                placeholder="aya.kouassi@exemple.ci"
                className={inputClass}
                aria-invalid={emailStatus === "used"}
              />
              {emailStatus === "used" && (
                <p className="flex items-center gap-1.5 text-[12px] text-erreur">
                  Cette adresse est déjà utilisée.{" "}
                  <Link to="/login" className="font-bold text-framboise-600 underline">Se connecter</Link>
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pw" className="text-[13px] font-bold text-encre-700">Mot de passe</label>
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
                  className="absolute right-1 top-1 flex size-[44px] items-center justify-center text-encre-500"
                >
                  {showPw ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
              <span className="text-[12.5px] text-encre-500">8 caractères minimum.</span>
            </div>

            {error && <p className="text-[13px] text-erreur">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="flex h-[52px] items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-60"
            >
              {loading ? "Création..." : "Créer mon compte"}
            </button>

            <p className="text-[12.5px] leading-[1.45] text-encre-500">
              En créant un compte, vous acceptez les{" "}
              <Link to="/conditions-generales-de-vente" className="font-bold text-framboise-600 hover:underline">conditions d'utilisation</Link>
              {" "}et la{" "}
              <Link to="/politique-de-confidentialite" className="font-bold text-framboise-600 hover:underline">politique de confidentialité</Link>.
            </p>
          </form>
        </div>

        <div className="mt-auto pt-10 text-center text-[14px] text-encre-500">
          Déjà un compte ?{" "}
          <Link to="/login" className="font-extrabold text-framboise-600 hover:underline">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  "h-[50px] w-full rounded-champ border-[1.5px] border-encre-200 bg-white px-3.5 font-ui text-[16px] text-encre-900 outline-none transition placeholder:text-encre-400 focus:border-encre-900 focus:ring-[3px] focus:ring-framboise-500/15";
