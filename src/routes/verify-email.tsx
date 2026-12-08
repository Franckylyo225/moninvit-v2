import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { FIRST_ONBOARDING_STEP } from "@/lib/onboarding-steps";
import { AuthLayout, Field, inputClass } from "@/components/auth/auth-layout";

export const Route = createFileRoute("/verify-email")({
  head: () => ({
    meta: [
      { title: "Confirmer votre email — MonInvit.com" },
      {
        name: "description",
        content:
          "Saisissez le code de confirmation reçu par email pour activer votre compte MonInvit.com.",
      },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({
    email: typeof s.email === "string" ? s.email : "",
  }),
  component: VerifyEmailPage,
});


function VerifyEmailPage() {
  const navigate = useNavigate();
  const { email: initialEmail } = Route.useSearch();
  const [email, setEmail] = useState(initialEmail || "");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const canonicalCode = useMemo(() => code.replace(/\D/g, "").slice(0, 10), [code]);

  useEffect(() => {
    setCode(canonicalCode);
  }, [canonicalCode]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.includes("@")) return setError("Adresse email invalide.");
    if (canonicalCode.length < 6)
      return setError("Saisissez le code reçu par email (au moins 6 chiffres).");
    setLoading(true);
    const { error: err } = await supabase.auth.verifyOtp({
      email,
      token: canonicalCode,
      type: "email",
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    navigate({ to: FIRST_ONBOARDING_STEP });
  };


  const resend = async () => {
    setError(null);
    setInfo(null);
    if (!email.includes("@")) return setError("Adresse email invalide.");
    if (resending || cooldown > 0) return;
    setResending(true);
    const { error: err } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: "https://moninvit.com/verify-email" },
    });
    setResending(false);
    if (err) {
      const msg = err.message.toLowerCase();
      if (msg.includes("already") || msg.includes("confirm")) {
        setInfo(
          "Cette adresse est déjà confirmée : vous pouvez vous connecter directement.",
        );
        setCooldown(0);
        return;
      }
      setError(err.message);
      setCooldown(30);
      return;
    }
    setInfo("Un nouveau code vient d'être envoyé. Pensez à vérifier vos spams.");
    setCooldown(60);
  };


  return (
    <AuthLayout
      eyebrow="Confirmez votre email"
      title={<>Un code vous <em className="text-[#E82050]">attend.</em></>}
      subtitle="Saisissez le code de confirmation reçu par email pour activer votre compte."
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Adresse email">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="vous@exemple.ci"
            autoComplete="email"
          />
        </Field>
        <Field label="Code de confirmation">
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={inputClass + " text-center text-2xl tracking-[0.4em] font-mono"}
            placeholder="••••••"
            maxLength={10}
          />
        </Field>

        {error ? <p className="text-xs text-destructive">{error}</p> : null}
        {info ? (
          <p className="rounded-md border border-[#E82050]/30 bg-[#E82050]/10 px-3 py-2 text-xs text-[#C81A45]">
            {info}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={loading}
          className="btn-brand-gradient w-full rounded-xl px-4 py-3.5 text-sm font-semibold"
        >
          {loading ? "Vérification…" : "Confirmer mon email"}
        </button>
      </form>
      <p className="mt-4 text-center text-xs text-[#5A4F52]">
        Code non reçu ?{" "}
        <button
          type="button"
          onClick={resend}
          disabled={resending || cooldown > 0}
          className="font-medium text-[#E82050] hover:underline disabled:opacity-50 disabled:no-underline"
        >
          {resending
            ? "Envoi…"
            : cooldown > 0
              ? `Renvoyer un code (${cooldown}s)`
              : "Renvoyer un code"}
        </button>
      </p>
      <div className="mt-4 rounded-xl border border-[#C6A15B]/40 bg-[#FAF8F5] px-4 py-3 text-xs leading-relaxed text-[#5A4F52]">
        <p className="font-medium text-[#201A1C]">Vous ne trouvez pas le code ?</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4">
          <li>Le code à 6 chiffres apparaît dans l'objet de l'email.</li>
          <li>Regardez dans Spam / Courrier indésirable et l'onglet Promotions.</li>
          <li>
            Adresse mal saisie ?{" "}
            <Link to="/signup" className="font-medium text-[#E82050] hover:underline">
              recommencez l'inscription
            </Link>{" "}
            avec la bonne adresse.
          </li>
          <li>
            Toujours rien ? Écrivez à{" "}
            <a href="mailto:support@moninvit.com" className="font-medium text-[#E82050] hover:underline">
              support@moninvit.com
            </a>
            .
          </li>
        </ul>
      </div>
      <p className="mt-6 text-center text-xs text-[#5A4F52]">
        <Link to="/login" className="font-medium text-[#E82050] hover:underline">
          Retour à la connexion
        </Link>
      </p>
    </AuthLayout>
  );
}
