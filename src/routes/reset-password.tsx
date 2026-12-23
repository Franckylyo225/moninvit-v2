import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Check, Loader2 } from "lucide-react";
import {
  AuthLayout,
  AuthStateScreen,
  Field,
  inkLink,
  inputClass,
} from "@/components/auth/auth-layout";
import { PasswordChecklist, validatePassword } from "@/components/auth/password-strength";
import { Notice, PasswordInput, primaryButton } from "@/components/app/account-ui";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe — MonInvit" },
      {
        name: "description",
        content: "Choisissez un nouveau mot de passe pour votre compte MonInvit.",
      },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  // Comptes protégés par la double authentification (équipe) : le code est
  // demandé avant de changer le mot de passe.
  const [needMfa, setNeedMfa] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);

  // Supabase may deliver the recovery token as either:
  //   - a PKCE code in the query string (?code=...), requiring exchangeCodeForSession
  //   - hash tokens (#access_token=...&type=recovery), auto-parsed by the client
  //   - a plain ?token_hash=...&type=recovery, requiring verifyOtp
  useEffect(() => {
    let cancelled = false;

    const markReady = () => {
      if (!cancelled) setReady(true);
    };
    const markInvalid = () => {
      if (!cancelled) setInvalid(true);
    };

    const run = async () => {
      try {
        const url = new URL(window.location.href);
        const code = url.searchParams.get("code");
        const tokenHash = url.searchParams.get("token_hash");
        const type = url.searchParams.get("type");
        const errorDesc =
          url.searchParams.get("error_description") ||
          new URLSearchParams(window.location.hash.replace(/^#/, "")).get("error_description");

        if (errorDesc) {
          markInvalid();
          return;
        }

        if (code) {
          const { error: err } = await supabase.auth.exchangeCodeForSession(code);
          if (err) {
            markInvalid();
            return;
          }
          // Clean the URL to avoid re-using the code on refresh.
          window.history.replaceState({}, "", "/reset-password");
          markReady();
          return;
        }

        if (tokenHash && type === "recovery") {
          const { error: err } = await supabase.auth.verifyOtp({
            type: "recovery",
            token_hash: tokenHash,
          });
          if (err) {
            markInvalid();
            return;
          }
          window.history.replaceState({}, "", "/reset-password");
          markReady();
          return;
        }

        // Hash-based recovery flow (older links): the client parses
        // #access_token automatically and fires PASSWORD_RECOVERY / SIGNED_IN.
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          markReady();
          return;
        }

        // Give the hash-based recovery flow a moment to hydrate.
        setTimeout(async () => {
          if (cancelled) return;
          const { data: d2 } = await supabase.auth.getSession();
          if (d2.session) markReady();
          else markInvalid();
        }, 800);
      } catch {
        markInvalid();
      }
    };

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;
      if (event === "PASSWORD_RECOVERY" || (session && event === "SIGNED_IN")) {
        markReady();
      }
    });

    void run();

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  const check = useMemo(() => validatePassword(password), [password]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!check.valid) {
      setError("Votre mot de passe ne respecte pas encore tous les critères.");
      return;
    }
    if (password !== confirm) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    const { data: lvl } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (lvl?.nextLevel === "aal2" && lvl.currentLevel !== "aal2") {
      if (!needMfa || mfaCode.replace(/\s/g, "").length < 6) {
        setNeedMfa(true);
        setLoading(false);
        setError("Saisissez le code à 6 chiffres de votre application d'authentification.");
        return;
      }
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const factor = factors?.totp.find((f) => f.status === "verified");
      const { error: mfaErr } = factor
        ? await supabase.auth.mfa.challengeAndVerify({
            factorId: factor.id,
            code: mfaCode.replace(/\s/g, ""),
          })
        : { error: new Error("no factor") };
      if (mfaErr) {
        setLoading(false);
        setMfaCode("");
        setError("Code incorrect ou expiré. Saisissez le code affiché en ce moment.");
        return;
      }
    }
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) {
      setError(
        /different|same/i.test(err.message)
          ? "Choisissez un mot de passe différent de l'ancien."
          : "Mise à jour impossible pour l'instant. Réessayez dans un instant.",
      );
      return;
    }
    setDone(true);
    setTimeout(() => navigate({ to: "/app", replace: true }), 2500);
  };

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    if (otpCode.length < 6) {
      setOtpError("Le code contient au moins 6 chiffres.");
      return;
    }
    setOtpLoading(true);
    const { error: err } = await supabase.auth.verifyOtp({
      type: "recovery",
      email: otpEmail.trim().toLowerCase(),
      token: otpCode,
    });
    setOtpLoading(false);
    if (err) {
      setOtpError("Ce code est incorrect ou a expiré. Demandez un nouveau lien.");
      return;
    }
    setInvalid(false);
    setReady(true);
  };

  if (done) {
    return (
      <AuthStateScreen
        icon={<Check size={36} strokeWidth={2.4} />}
        title="Mot de passe enregistré"
        lead="Il vous servira désormais pour vous connecter. Ouverture de votre espace…"
        backTo="/app"
        backLabel="Ouvrir mon espace"
        actions={
          <Link to="/app" replace className={primaryButton}>
            Ouvrir mon espace
          </Link>
        }
      />
    );
  }

  return (
    <AuthLayout
      eyebrow={invalid ? undefined : "Mot de passe"}
      title={invalid ? "Ce lien ne fonctionne plus" : "Choisissez-en un nouveau"}
      subtitle={
        invalid
          ? "Il a expiré ou a déjà servi. Saisissez le code à 6 chiffres reçu dans le même e-mail, ou demandez un nouveau lien."
          : "Vos événements vous attendent. Il ne reste qu'à choisir un mot de passe."
      }
      footer={
        invalid ? (
          <Link to="/forgot-password" className={inkLink}>
            Demander un nouveau lien
          </Link>
        ) : undefined
      }
    >
      {invalid ? (
        <form onSubmit={submitCode} className="flex flex-col gap-4" noValidate>
          <Field label="E-mail" htmlFor="otp-email">
            <input
              id="otp-email"
              type="email"
              required
              inputMode="email"
              value={otpEmail}
              onChange={(e) => setOtpEmail(e.target.value)}
              className={inputClass}
              placeholder="aya.kouassi@exemple.ci"
              autoComplete="email"
            />
          </Field>
          <Field label="Code reçu par e-mail" htmlFor="otp-code">
            <input
              id="otp-code"
              inputMode="numeric"
              required
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 10))}
              className={`${inputClass} h-[66px] text-center text-[28px] font-bold tracking-[0.45em] tabular-nums pl-[calc(1rem+0.45em)]`}
              placeholder="000000"
              autoComplete="one-time-code"
            />
          </Field>
          {otpError && <Notice tone="error">{otpError}</Notice>}
          <button type="submit" disabled={otpLoading} className={primaryButton}>
            {otpLoading && <Loader2 size={17} className="animate-spin" />}
            {otpLoading ? "Vérification…" : "Valider le code"}
          </button>
        </form>
      ) : !ready ? (
        <div className="flex items-center gap-3 text-[15px] text-v3-muted" role="status">
          <Loader2 size={18} className="animate-spin" />
          Vérification du lien…
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <Field label="Nouveau mot de passe" htmlFor="pw">
            <PasswordInput
              id="pw"
              value={password}
              onChange={setPassword}
              placeholder="Votre nouveau mot de passe"
              autoComplete="new-password"
              autoFocus
            />
          </Field>
          <PasswordChecklist password={password} />
          <Field label="Confirmez le mot de passe" htmlFor="pw2">
            <PasswordInput
              id="pw2"
              value={confirm}
              onChange={setConfirm}
              placeholder="Retapez le même mot de passe"
              autoComplete="new-password"
              invalid={!!confirm && confirm !== password}
            />
          </Field>
          {needMfa ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="rp-otp" className="text-[13px] font-bold text-v3-ink">
                Code de double authentification
              </label>
              <input
                id="rp-otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={7}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/[^\d ]/g, ""))}
                className="h-[52px] w-full rounded-[16px] border-[1.5px] border-v3-border-soft bg-white px-4 text-center text-[20px] font-bold tracking-[0.3em] text-v3-ink outline-none focus:border-v3-ink"
              />
            </div>
          ) : null}
          {error && <Notice tone="error">{error}</Notice>}
          <button type="submit" disabled={loading} className={primaryButton}>
            {loading && <Loader2 size={17} className="animate-spin" />}
            {loading ? "Mise à jour…" : "Enregistrer le mot de passe"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
