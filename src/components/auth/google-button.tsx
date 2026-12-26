import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { InAppGoogle } from "@/components/auth/in-app-google";
import { markGoogleStart } from "@/lib/google-start";
import { inAppBrowser, type InAppBrowser } from "@/lib/in-app-browser";

/** Le « G » officiel de Google, en quatre couleurs (règles de marque Google). */
function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"
      />
    </svg>
  );
}

/**
 * « Continuer avec Google » : le même bouton sert à l'inscription et à la
 * connexion, Supabase crée le compte au premier passage. Le retour se fait
 * sur /auth/callback, qui oriente ensuite l'utilisateur.
 */
export function GoogleAuthButton({
  className = "",
  onError,
  onStart,
  next,
  label = "Continuer avec Google",
}: {
  className?: string;
  onError?: (message: string | null) => void;
  onStart?: () => void;
  /** Page où revenir après Google (chemin du site, par ex. « /admin »). */
  next?: string;
  label?: string;
}) {
  const [loading, setLoading] = useState(false);
  // Connu après l'affichage : le serveur ne sait pas dans quelle application il est lu.
  const [inApp, setInApp] = useState<InAppBrowser | null>(null);
  useEffect(() => setInApp(inAppBrowser()), []);

  const start = async () => {
    setLoading(true);
    onError?.(null);
    onStart?.();
    markGoogleStart();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ""}`,
        // Laisse choisir le compte au lieu de reprendre le dernier utilisé.
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) {
      setLoading(false);
      onError?.("La connexion avec Google est indisponible. Réessayez dans un instant.");
    }
  };

  if (inApp) return <InAppGoogle browser={inApp} />;

  return (
    <button
      type="button"
      onClick={() => void start()}
      disabled={loading}
      className={`flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] font-bold text-v3-ink transition hover:bg-v3-border/50 disabled:opacity-60 ${className}`}
    >
      <GoogleMark />
      {loading ? "Ouverture de Google…" : label}
    </button>
  );
}
