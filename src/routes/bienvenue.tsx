import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GoogleAuthButton } from "@/components/auth/google-button";
import { CreationResumeCard } from "@/components/creation/resume-card";
import { keepSiteChoice } from "@/lib/site-choice";
import { useWedding } from "@/lib/wedding-store";

/**
 * Porte d'entrée des boutons « Commencer » du site (maquette V3.01) : créer
 * un compte ou se connecter. Un visiteur déjà connecté file vers ses
 * événements.
 */
export const Route = createFileRoute("/bienvenue")({
  validateSearch: (s: Record<string, unknown>): { type?: string; theme?: string } => ({
    type: typeof s.type === "string" ? s.type : undefined,
    theme: typeof s.theme === "string" ? s.theme : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Bienvenue — MonInvit" },
      {
        name: "description",
        content:
          "Une page d'invitation élégante, prête en 10 minutes, partagée en un lien sur WhatsApp.",
      },
    ],
  }),
  component: Bienvenue,
});

function Bienvenue() {
  const { loading, account } = useWedding();
  const { type, theme } = Route.useSearch();
  const navigate = useNavigate();
  const [googleError, setGoogleError] = useState<string | null>(null);

  // Avant toute redirection : le choix attend la création de l'événement.
  useEffect(() => keepSiteChoice(type, theme), [type, theme]);

  useEffect(() => {
    if (!loading && account.isAuthenticated) navigate({ to: "/app", replace: true });
  }, [loading, account.isAuthenticated, navigate]);

  return (
    <div className="v3-app min-h-dvh bg-v3-bg font-site text-v3-ink">
      <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden">
        <div
          role="img"
          aria-label="Photo : des mariés sous une arche fleurie"
          className="absolute inset-x-0 top-0 h-[62dvh] min-h-[420px] bg-cover bg-no-repeat"
          style={{
            backgroundImage: "url(/images/wizard/mariage.webp)",
            backgroundPosition: "50% 30%",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[62dvh] min-h-[420px] bg-[linear-gradient(180deg,rgba(22,17,15,.35)_0,rgba(22,17,15,0)_30%,rgba(246,243,239,0)_60%,#F6F3EF_100%)]"
        />

        <Link
          to="/"
          aria-label="MonInvit, retour à l'accueil"
          className="relative z-10 mx-5 mt-[calc(env(safe-area-inset-top)+44px)] inline-flex h-11 w-fit items-center"
        >
          <img src="/media/logo-moninvit-blanc.png" alt="MonInvit" className="h-7 w-auto" />
        </Link>

        <section
          className="relative z-10 mt-auto flex flex-col gap-3 rounded-t-[32px] bg-v3-bg px-5 pt-[30px]"
          style={{ paddingBottom: "max(34px, env(safe-area-inset-bottom))" }}
        >
          <h1 className="text-[32px] leading-[1.08] font-bold tracking-[-0.025em]">
            Vos invités répondent.
            <br />
            Vous, vous profitez.
          </h1>
          <p className="mb-2.5 text-[15.5px] leading-[1.45] text-v3-muted">
            Une page d'invitation élégante, prête en 10 minutes, partagée en un lien sur WhatsApp.
          </p>
          <CreationResumeCard />
          <GoogleAuthButton onError={setGoogleError} />
          {googleError && (
            <p role="alert" className="text-[13px] leading-[1.4] text-erreur">
              {googleError}
            </p>
          )}
          <Link
            to="/signup"
            className="flex h-14 w-full items-center justify-center rounded-pilule bg-v3-ink px-5 text-[16px] font-bold text-white"
          >
            Créer mon compte avec un e-mail
          </Link>
          <p className="mt-1.5 text-center text-[14.5px] text-v3-muted">
            Déjà un compte ?{" "}
            <Link
              to="/login"
              className="inline-flex min-h-11 items-center font-bold text-v3-ink underline underline-offset-[3px]"
            >
              Se connecter
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
