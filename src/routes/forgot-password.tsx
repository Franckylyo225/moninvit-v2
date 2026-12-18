import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AuthLayout, Field, inkLink, inputClass } from "@/components/auth/auth-layout";
import { Notice, primaryButton, secondaryButton } from "@/components/app/account-ui";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Mot de passe oublié — MonInvit" },
      {
        name: "description",
        content: "Recevez un lien par e-mail pour réinitialiser votre mot de passe MonInvit.",
      },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resent, setResent] = useState(false);

  const send = async (): Promise<boolean> => {
    setError(null);
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Cette adresse e-mail n'est pas valide.");
      return false;
    }
    setLoading(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (err) {
      const status = (err as { status?: number }).status;
      setError(
        status === 429
          ? "Trop de demandes. Patientez une minute avant de réessayer."
          : "Envoi impossible pour l'instant. Vérifiez votre connexion et réessayez.",
      );
      return false;
    }
    return true;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await send()) setSent(true);
  };

  if (sent) {
    return (
      <AuthLayout
        title="Vérifiez votre boîte mail"
        subtitle={
          <>
            Nous avons envoyé un lien de réinitialisation à{" "}
            <b className="text-v3-ink">{email.trim()}</b>. Ouvrez-le depuis ce téléphone.
          </>
        }
        footer={
          <button type="button" onClick={() => setSent(false)} className={inkLink}>
            Utiliser une autre adresse
          </button>
        }
      >
        <div className="flex flex-col gap-4">
          <span className="grid size-16 place-items-center rounded-[20px] border border-v3-border bg-white">
            <Mail size={28} strokeWidth={1.7} />
          </span>
          <Notice title="Rien reçu après quelques minutes ?">
            Regardez dans les courriers indésirables et l'onglet Promotions, ou renvoyez le lien.
          </Notice>
          {resent && !error && <Notice tone="success">Un nouveau lien vient de partir.</Notice>}
          {error && <Notice tone="error">{error}</Notice>}
          <button
            type="button"
            disabled={loading}
            onClick={async () => setResent(await send())}
            className={secondaryButton}
          >
            {loading && <Loader2 size={17} className="animate-spin" />}
            {loading ? "Envoi…" : "Renvoyer le lien"}
          </button>
          <Link to="/login" className={primaryButton}>
            Retour à la connexion
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Mot de passe oublié"
      subtitle="Indiquez l'adresse e-mail de votre compte. Nous vous enverrons un lien pour choisir un nouveau mot de passe."
      footer={
        <>
          Vous vous en souvenez ?{" "}
          <Link to="/login" className={inkLink}>
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="E-mail" htmlFor="email">
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aya.kouassi@exemple.ci"
            className={`${inputClass} ${error ? "border-erreur" : ""}`}
            aria-invalid={!!error}
            maxLength={255}
          />
        </Field>

        {error && <Notice tone="error">{error}</Notice>}

        <button type="submit" disabled={loading} className={primaryButton}>
          {loading && <Loader2 size={17} className="animate-spin" />}
          {loading ? "Envoi…" : "Recevoir le lien"}
        </button>
      </form>
    </AuthLayout>
  );
}
