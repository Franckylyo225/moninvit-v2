import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { recordAdminLogin } from "@/lib/admin.functions";

/**
 * Deuxième étape de la connexion admin : code à 6 chiffres d'une application
 * d'authentification (Google Authenticator, Microsoft Authenticator, 1Password…).
 *
 * - "enroll" : première fois, on affiche le QR code à scanner puis on vérifie
 *   un premier code.
 * - "verify" : connexions suivantes, on demande seulement le code.
 *
 * La vérification fait passer la session en aal2, seul niveau accepté par les
 * fonctions serveur d'administration.
 */
export function AdminMfaStep({
  mode,
  onDone,
  onCancel,
}: {
  mode: "enroll" | "verify";
  onDone: () => void;
  onCancel: () => void;
}) {
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const started = useRef(false);
  /** Facteur créé par cet écran, à retirer si l'on abandonne avant de le valider. */
  const createdFactor = useRef<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      const { data, error: listError } = await supabase.auth.mfa.listFactors();
      if (listError) {
        setError("Impossible de préparer la vérification. Rechargez la page.");
        return;
      }
      if (mode === "verify") {
        const factor = data.totp.find((f) => f.status === "verified");
        if (factor) setFactorId(factor.id);
        else setError("Aucune application d'authentification n'est liée à ce compte.");
        return;
      }
      // Un enrôlement abandonné laisse un facteur non vérifié : on le retire
      // avant d'en créer un nouveau.
      for (const f of data.all.filter((f) => f.factor_type === "totp" && f.status !== "verified")) {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `MonInvit admin ${new Date().toISOString().slice(0, 10)}`,
      });
      if (enrollError || !enrolled) {
        setError("Impossible de créer le QR code. Rechargez la page.");
        return;
      }
      createdFactor.current = enrolled.id;
      setFactorId(enrolled.id);
      setQr(enrolled.totp.qr_code);
      setSecret(enrolled.totp.secret);
    })();
  }, [mode]);

  async function cancel() {
    if (createdFactor.current) {
      await supabase.auth.mfa.unenroll({ factorId: createdFactor.current }).catch(() => undefined);
      createdFactor.current = null;
    }
    onCancel();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    setError(null);
    setLoading(true);
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code: code.replace(/\s/g, ""),
    });
    setLoading(false);
    if (verifyError) {
      setError("Code incorrect ou expiré. Saisissez le code affiché en ce moment.");
      setCode("");
      return;
    }
    createdFactor.current = null;
    // Trace de la connexion dans le journal admin ; ne bloque jamais l'entrée.
    await recordAdminLogin().catch(() => undefined);
    onDone();
  }

  return (
    <div>
      <span className="text-[11.5px] font-bold tracking-[0.08em] text-v3-muted-light uppercase">
        Double authentification
      </span>
      <h2 className="mt-2 font-site text-[32px] leading-[1.1] font-bold tracking-[-0.025em]">
        {mode === "enroll" ? "Protégez votre accès" : "Code de sécurité"}
      </h2>
      <p className="mt-2 text-[15px] text-v3-muted">
        {mode === "enroll"
          ? "Scannez ce QR code avec une application d'authentification (Google Authenticator, Microsoft Authenticator, 1Password), puis saisissez le code à 6 chiffres affiché."
          : "Saisissez le code à 6 chiffres affiché dans votre application d'authentification."}
      </p>

      {mode === "enroll" ? (
        <div className="mt-6 flex items-center gap-4 rounded-[20px] border border-v3-border-soft bg-white p-4">
          {qr ? (
            <img
              src={qr}
              alt="QR code à scanner"
              width={132}
              height={132}
              className="size-[132px] flex-none"
            />
          ) : (
            <div
              className="size-[132px] flex-none animate-pulse rounded-xl bg-v3-bg"
              aria-hidden="true"
            />
          )}
          <div className="min-w-0 text-[13px] text-v3-muted">
            <p className="font-bold text-v3-ink">Pas d'appareil photo ?</p>
            <p className="mt-1">Saisissez cette clé dans l'application :</p>
            <code className="mt-1.5 block break-all rounded-lg bg-v3-bg px-2 py-1.5 text-[12.5px] font-bold text-v3-ink select-all">
              {secret ?? "…"}
            </code>
          </div>
        </div>
      ) : null}

      <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="adm-otp" className="text-[13px] font-bold text-[#4A423E]">
            Code à 6 chiffres
          </label>
          <input
            id="adm-otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]{6,7}"
            maxLength={7}
            required
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/[^\d ]/g, ""))}
            className="h-[52px] w-full rounded-[16px] border-[1.5px] border-v3-border-soft bg-white px-4 text-center text-[22px] font-bold tracking-[0.3em] text-v3-ink outline-none transition focus:border-v3-ink"
            aria-invalid={!!error}
          />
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
          disabled={loading || !factorId}
          className="mt-1 flex h-14 items-center justify-center gap-2 rounded-pilule bg-v3-ink text-[16px] font-bold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Vérification…" : mode === "enroll" ? "Activer et continuer" : "Valider"}
          {loading ? null : <ArrowRight size={17} aria-hidden="true" />}
        </button>
      </form>

      <p className="mt-5 flex items-start gap-2 text-[13px] leading-[1.45] text-v3-muted">
        <ShieldCheck size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        {mode === "enroll"
          ? "Ce code sera demandé à chaque connexion au back-office."
          : "Téléphone perdu ? Un autre administrateur peut réinitialiser votre double authentification."}
      </p>
      <button
        type="button"
        onClick={() => void cancel()}
        className="mt-3 min-h-11 text-[13.5px] font-bold underline underline-offset-[3px]"
      >
        Se déconnecter
      </button>
    </div>
  );
}
