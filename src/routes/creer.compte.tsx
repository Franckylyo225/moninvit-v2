import { trackCreation } from "@/lib/creation-analytics";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { ChevronLeft } from "lucide-react";
import { MiniInvite } from "@/components/creation/mini-invite";
import { useSignedIn } from "@/components/creation/use-signed-in";
import { SignupForm } from "@/components/auth/signup-form";
import { awaitAccount, awaitsAccount, creationFields, useCreation } from "@/lib/creation-draft";

import { firstMissing } from "@/lib/creation-flow";

export const Route = createFileRoute("/creer/compte")({ component: AccountScreen });

/** Le compte vient après l'invitation, pour la garder. */
function AccountScreen() {
  const draft = useCreation();
  const signedIn = useSignedIn();
  const navigate = useNavigate();
  // Rien ne se saute, la question de la date comprise.
  const ready = !!draft && !!creationFields(draft) && !firstMissing(draft);

  useEffect(() => {
    if (draft === undefined) return;
    if (!draft || !ready) {
      void navigate({ to: draft ? "/creer/apercu" : "/creer", replace: true });
      return;
    }
    // Connecté ailleurs que par ce parcours (un autre onglet, une autre personne) :
    // l'enregistrement se demande alors sur l'aperçu, d'un geste.
    if (signedIn) void navigate({ to: "/creer/apercu", replace: true });
    // La connexion faite dans cet onglet, même après un détour, l'enregistrera.
    else if (signedIn === false && !awaitsAccount(draft)) awaitAccount();
  }, [draft, ready, signedIn, navigate]);

  const asked = ready && signedIn === false;
  useEffect(() => {
    if (asked) trackCreation("signup_prompt_viewed", { step: "account" }, { once: true });
  }, [asked]);

  if (!draft || !ready) return null;
  return (
    <div className="flex flex-1 flex-col pb-8 lg:justify-center">
      <div className="flex h-16 shrink-0 items-center pt-2">
        <Link
          to="/creer/apercu"
          className="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-pilule pr-3 pl-2 text-[14.5px] font-bold"
        >
          <ChevronLeft size={20} aria-hidden="true" />
          Revoir l'aperçu
        </Link>
      </div>
      <div className="mt-2 flex items-center gap-5">
        <div className="lg:hidden">
          <MiniInvite draft={draft} />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-[29px] leading-[1.06] font-bold tracking-[-0.028em] lg:text-[40px]">
            Votre invitation est prête
          </h1>
          <p className="mt-2.5 max-w-[42ch] text-[15px] leading-[1.45] text-v3-muted lg:text-[16px]">
            Créez votre compte gratuitement pour la sauvegarder et continuer sa personnalisation.
          </p>
        </div>
      </div>
      <div className="mt-7">
        <SignupForm submitLabel="Créer mon compte et enregistrer" />
      </div>
      <p className="mt-6 text-center text-[14.5px] text-v3-muted">
        Déjà un compte ?{" "}
        <Link
          to="/login"
          className="inline-flex min-h-11 items-center font-bold text-v3-ink underline underline-offset-[3px]"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}
