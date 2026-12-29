import { trackAuth } from "@/lib/creation-analytics";
import { invitationOnlyHere, readPendingEmail } from "@/lib/pending-email";
import { createFileRoute, Link } from "@tanstack/react-router";
import { sendWelcomeEmail } from "@/lib/welcome-email.functions";
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { usePostAuthNavigate } from "@/lib/auth-redirect";
import { SUPPORT_EMAIL } from "@/lib/support-contact";
import { AuthLayout, Field, inkLink, inputClass } from "@/components/auth/auth-layout";
import { Notice, primaryButton } from "@/components/app/account-ui";

export const Route = createFileRoute("/verify-email")({
  head: () => ({
    meta: [
      { title: "Confirmer votre e-mail — MonInvit" },
      {
        name: "description",
        content:
          "Saisissez le code de confirmation reçu par e-mail pour activer votre compte MonInvit.",
      },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({
    email: typeof s.email === "string" ? s.email : "",
  }),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const routeAfterAuth = usePostAuthNavigate();
  const { email: initialEmail } = Route.useSearch();
  const [email, setEmail] = useState(initialEmail || "");
  const [editingEmail, setEditingEmail] = useState(!initialEmail);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  // Connue du navigateur seulement : lue après l'affichage.
  useEffect(() => {
    if (invitationOnlyHere())
      setInfo("Confirmez depuis ce navigateur : votre invitation y est gardée.");
    const kept = initialEmail ? "" : readPendingEmail();
    if (!kept) return;
    setEmail(kept);
    setEditingEmail(false);
    codeRef.current?.focus();
  }, [initialEmail]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.includes("@")) return setError("Cette adresse e-mail n'est pas valide.");
    if (code.length < 6)
      return setError("Saisissez le code reçu par e-mail : au moins 6 chiffres.");
    setLoading(true);
    const { data, error: err } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code,
      type: "email",
    });
    setLoading(false);
    if (err) {
      setError(
        (err as { status?: number }).status === 429
          ? "Trop de tentatives. Patientez une minute avant de réessayer."
          : "Ce code est incorrect ou a expiré. Vérifiez-le, ou demandez-en un nouveau.",
      );
      return;
    }
    trackAuth("email_verified", "email");
    void sendWelcomeEmail().catch(() => {});
    // Le bouton reste en attente jusqu'à l'écran suivant.
    setLoading(true);
    await routeAfterAuth(data.user?.id, { confirmed: email.trim() });
  };

  const resend = async () => {
    setError(null);
    setInfo(null);
    if (!email.includes("@")) return setError("Cette adresse e-mail n'est pas valide.");
    if (resending || cooldown > 0) return;
    setResending(true);
    const { error: err } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/verify-email` },
    });
    setResending(false);
    if (err) {
      const msg = err.message.toLowerCase();
      if (msg.includes("already") || msg.includes("confirm")) {
        setInfo("Cette adresse est déjà confirmée : vous pouvez vous connecter directement.");
        setCooldown(0);
        return;
      }
      setError("Envoi impossible pour l'instant. Patientez un instant, puis réessayez.");
      setCooldown(30);
      return;
    }
    setInfo("Un nouveau code vient de partir. Pensez à regarder dans les courriers indésirables.");
    setCooldown(60);
    codeRef.current?.focus();
  };

  return (
    <AuthLayout
      backTo="/signup"
      backLabel="Retour à l'inscription"
      title="Confirmez votre e-mail"
      subtitle={
        email && !editingEmail ? (
          <>
            Nous avons envoyé un code à <b className="text-v3-ink">{email}</b>. Saisissez-le pour
            activer votre compte.
          </>
        ) : (
          "Saisissez le code reçu par e-mail pour activer votre compte."
        )
      }
      footer={
        <>
          Déjà confirmé ?{" "}
          <Link to="/login" className={inkLink}>
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {editingEmail ? (
          <Field label="E-mail" htmlFor="email">
            <input
              id="email"
              type="email"
              required
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="aya.kouassi@exemple.ci"
              autoComplete="email"
            />
          </Field>
        ) : (
          <button
            type="button"
            onClick={() => setEditingEmail(true)}
            className="self-start text-[14px] font-bold text-v3-ink underline underline-offset-[3px]"
          >
            Ce n'est pas la bonne adresse ?
          </button>
        )}

        <Field label="Code de confirmation" htmlFor="code">
          <input
            id="code"
            ref={codeRef}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus={!editingEmail}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 10))}
            className={`${inputClass} h-[66px] text-center text-[28px] font-bold tracking-[0.45em] tabular-nums pl-[calc(1rem+0.45em)] ${
              error ? "border-erreur" : ""
            }`}
            placeholder="000000"
            maxLength={10}
            aria-invalid={!!error}
          />
        </Field>

        {error && <Notice tone="error">{error}</Notice>}
        {info && <Notice tone="success">{info}</Notice>}

        <button type="submit" disabled={loading} className={primaryButton}>
          {loading && <Loader2 size={17} className="animate-spin" />}
          {loading ? "Vérification…" : "Confirmer mon e-mail"}
        </button>

        <button
          type="button"
          onClick={() => void resend()}
          disabled={resending || cooldown > 0}
          className="flex h-11 items-center justify-center text-[14.5px] font-bold text-v3-ink underline underline-offset-[3px] disabled:text-v3-muted disabled:no-underline"
        >
          {resending
            ? "Envoi…"
            : cooldown > 0
              ? `Renvoyer un code dans ${cooldown} s`
              : "Renvoyer un code"}
        </button>
      </form>

      <div className="mt-4">
        <Notice title="Vous ne trouvez pas le code ?">
          <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-4">
            <li>Le code à 6 chiffres figure dans l'objet de l'e-mail.</li>
            <li>Regardez dans les courriers indésirables et l'onglet Promotions.</li>
            <li>
              Adresse mal saisie ?{" "}
              <Link to="/signup" className={inkLink}>
                Recommencez l'inscription
              </Link>
              .
            </li>
            <li>
              Toujours rien ? Écrivez à{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className={inkLink}>
                {SUPPORT_EMAIL}
              </a>
              .
            </li>
          </ul>
        </Notice>
      </div>
    </AuthLayout>
  );
}
