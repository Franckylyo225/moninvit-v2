import { trackAuth } from "@/lib/creation-analytics";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { pendingCreationPath } from "@/lib/creation-draft";
import { takeGoogleStart } from "@/lib/google-start";
import { usePostAuthNavigate } from "@/lib/auth-redirect";
import { syncOwnProfileFromAuth } from "@/lib/auth-profile.functions";
import { notifyAdminNewUser } from "@/lib/notify-admin.functions";
import { sendWelcomeEmail } from "@/lib/welcome-email.functions";
import { fbq } from "@/lib/facebook-pixel";

export const Route = createFileRoute("/auth/callback")({
  head: () => ({
    meta: [
      { title: "Connexion en cours — MonInvit" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthCallbackPage,
});

/**
 * Retour de Google. Supabase rend la session de deux façons selon le mode du
 * projet, toutes deux prises en charge :
 *   - `?code=…`          → échange du code contre une session ;
 *   - `#access_token=…`  → lu par le client Supabase à son démarrage.
 * `?error=…` (ou dans le #) signale un refus ou une annulation.
 */
function AuthCallbackPage() {
  const routeAfterAuth = usePostAuthNavigate();
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    void (async () => {
      // Partie de cet onglet : sinon la session trouvée peut être celle d'un autre.
      const asked = takeGoogleStart();
      const url = new URL(window.location.href);
      const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
      const providerError = url.searchParams.get("error") || hash.get("error") || null;
      if (providerError) {
        setError(
          providerError === "access_denied"
            ? "Vous avez annulé la connexion avec Google."
            : "Google n'a pas pu confirmer votre compte.",
        );
        return;
      }

      const code = url.searchParams.get("code");
      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          setError("Le lien de connexion a expiré. Recommencez depuis la page de connexion.");
          return;
        }
      }

      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (!user) {
        setError("La connexion n'a pas abouti. Recommencez depuis la page de connexion.");
        return;
      }

      // Retour demandé (l'admin, par exemple) : un chemin du site uniquement.
      const nextRaw = url.searchParams.get("next");
      const next = nextRaw && /^\/(?!\/)/.test(nextRaw) ? nextRaw : null;

      // Retire le code ou les jetons de la barre d'adresse.
      window.history.replaceState({}, "", "/auth/callback");

      try {
        const res = await syncOwnProfileFromAuth();
        if (res.isNew) trackAuth("sign_up", "google", user.id);
        else trackAuth("login", "google");
        if (res.isNew) {
          fbq("track", "CompleteRegistration", { content_name: "signup_google" });
          void sendWelcomeEmail().catch(() => {});
          void notifyAdminNewUser({
            data: {
              userEmail: res.email ?? user.email ?? "",
              userName: res.firstName ?? (user.email ?? "").split("@")[0],
            },
          }).catch(() => {});
        }
      } catch {
        // Le profil se complète aussi depuis « Mon profil » : on continue.
      }

      if (next) {
        window.location.replace(next);
        return;
      }
      await routeAfterAuth(asked ? user.id : undefined);
    })();
  }, [routeAfterAuth]);

  if (error) {
    const waiting = !!pendingCreationPath();
    return (
      <div className="v3-app flex min-h-dvh items-center justify-center bg-v3-bg px-5 font-site text-v3-ink">
        <div className="w-full max-w-sm text-center">
          <h1 className="text-[26px] leading-[1.1] font-bold tracking-[-0.02em]">
            Connexion interrompue
          </h1>
          <p className="mt-2.5 text-[15px] text-v3-muted">{error}</p>
          {waiting ? (
            <p className="mt-2.5 text-[15px] text-v3-muted">
              Votre invitation est toujours là, rien n'est perdu.
            </p>
          ) : null}
          <Link
            to={waiting ? "/creer/compte" : "/login"}
            className="mt-6 flex h-14 w-full items-center justify-center rounded-pilule bg-v3-ink text-[16px] font-bold text-white"
          >
            {waiting ? "Revenir à mon invitation" : "Revenir à la connexion"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-dvh items-center justify-center bg-v3-bg font-site text-[15px] text-v3-muted"
      role="status"
    >
      Connexion en cours…
    </div>
  );
}
