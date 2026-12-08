import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/site/SiteChrome";

const inputClass =
  "h-[50px] w-full rounded-champ border-[1.5px] border-encre-200 bg-white px-3.5 font-ui text-[16px] text-encre-900 outline-none transition placeholder:text-encre-400 focus:border-encre-900 focus:ring-[3px] focus:ring-framboise-500/15";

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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Adresse e-mail invalide.");
      return;
    }
    setLoading(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo: "https://moninvit.com/reset-password",
    });
    setLoading(false);
    if (err) {
      const status = (err as { status?: number }).status;
      if (status === 429) {
        setError("Trop de demandes. Patientez une minute avant de réessayer.");
      } else {
        setError(err.message);
      }
      return;
    }
    setSent(true);
  };

  if (sent) {
    return (
      <div className="flex min-h-dvh flex-col bg-greige font-ui text-encre-900" style={{ maxWidth: 480, margin: "0 auto" }}>
        <header className="flex h-14 items-center px-4">
          <button type="button" onClick={() => setSent(false)} className="flex size-10 items-center justify-center text-encre-700">
            <ArrowLeft className="size-5" />
          </button>
        </header>

        <div className="flex flex-1 flex-col items-center px-4 pt-16 text-center">
          <div className="grid size-16 place-items-center rounded-full bg-blue-100">
            <Mail className="size-7 text-blue-600" />
          </div>
          <h1 className="mt-6 font-titre text-[28px] font-semibold leading-[1.2]">
            Vérifiez votre boite mail
          </h1>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-encre-500">
            Nous avons envoyé un lien de réinitialisation à{" "}
            <strong className="text-encre-900">{email}</strong>. Ouvrez-le depuis ce téléphone.
          </p>
          <div className="mt-8 w-full max-w-sm rounded-carte bg-encre-100 px-5 py-4">
            <p className="text-[14px] leading-relaxed text-encre-500">
              Rien reçu après quelques minutes ? Regardez dans les courriers indésirables, ou renvoyez le lien.
            </p>
          </div>

          <div className="mt-auto w-full max-w-sm pb-7 pt-10">
            <button
              type="button"
              onClick={() => { setSent(false); submit({ preventDefault: () => {} } as React.FormEvent); }}
              className="flex h-[52px] w-full items-center justify-center rounded-bouton border-[1.5px] border-encre-200 bg-white text-[16px] font-bold text-encre-900 transition hover:bg-encre-100/50"
            >
              Renvoyer le lien
            </button>
            <Link
              to="/login"
              className="mt-4 block text-center text-[14px] font-bold text-framboise-600 hover:underline"
            >
              Retour à la connexion
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-greige font-ui text-encre-900" style={{ maxWidth: 480, margin: "0 auto" }}>
      <header className="flex h-14 items-center px-4">
        <Link to="/login" className="flex size-10 items-center justify-center text-encre-700">
          <ArrowLeft className="size-5" />
        </Link>
      </header>

      <div className="flex flex-1 flex-col px-4 pb-7">
        <div className="mt-7">
          <h1 className="font-titre text-[28px] font-semibold leading-[1.2]">Mot de passe oublié</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-encre-500">
            Indiquez l'adresse e-mail de votre compte, nous vous enverrons un lien pour choisir un nouveau mot de passe.
          </p>
        </div>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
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
              maxLength={255}
            />
          </div>

          {error && <p className="text-[13px] text-erreur">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="flex h-[52px] items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-60"
          >
            {loading ? "Envoi..." : "Recevoir le lien"}
          </button>
        </form>

        <div className="mt-auto pt-10 text-center text-[14px] text-encre-500">
          <Link to="/login" className="font-bold text-framboise-600 hover:underline">
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}
