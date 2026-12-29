import { trackCreation } from "@/lib/creation-analytics";
import { reachStep, savedCount } from "@/lib/creation-count";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { MiniInvite } from "@/components/creation/mini-invite";
import { useSignedIn } from "@/components/creation/use-signed-in";
import { supabase } from "@/integrations/supabase/client";
import { claimCreationDraft } from "@/lib/creation.functions";
import {
  clearCreation,
  creationFields,
  creationKey,
  readCreation,
  useCreation,
  type CreationDraft,
  awaitedUser,
  settleCreation,
} from "@/lib/creation-draft";
import { firstMissing } from "@/lib/creation-flow";
import { markCreationSaved } from "@/lib/creation-saved";

export const Route = createFileRoute("/creer/enregistrement")({ component: SavingScreen });

type Trouble = "retry" | "unavailable";

/** Connecté : l'invitation devient un événement du compte, puis l'éditeur s'ouvre. */
function SavingScreen() {
  const live = useCreation();
  const signedIn = useSignedIn();
  const navigate = useNavigate();
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const running = useRef(false);
  const lost = useRef<string | null>(null);
  // Le brouillon s'efface une fois enregistré : l'écran garde ce qu'il montre.
  const shown = useRef<CreationDraft | null>(null);
  if (live) shown.current = live;

  const save = useCallback(async () => {
    if (running.current) return;
    const d = readCreation();
    const fields = creationFields(d);
    if (!d || !fields) {
      void navigate({ to: "/creer", replace: true });
      return;
    }
    // Le jour prévu est passé entre l'aperçu et l'inscription : on redemande la date.
    if (firstMissing(d) === "/creer/dates") {
      void navigate({ to: "/creer/dates", search: { retour: true }, replace: true });
      return;
    }
    running.current = true;
    // Ouvert sans l'avoir demandé dans cet onglet : on repasse par l'aperçu.
    // De même si le compte a changé depuis, dans un autre onglet.
    const userId = awaitedUser(d);
    const same = async () =>
      (await supabase.auth.getSession()).data.session?.user.id === userId && !!userId;
    if (!(await same())) {
      void navigate({ to: "/creer/apercu", replace: true });
      running.current = false;
      return;
    }
    setTrouble(null);
    try {
      const send = () =>
        claimCreationDraft({
          data: { key: creationKey(d), fields, userId: userId!, counted: savedCount(d) },
        });
      // Déjà connecté, l'écran d'inscription est sauté : la demande compte quand même.
      reachStep("account", d);
      // Un second essai sans rien demander : l'envoi est répétable sans doublon.
      const res = await send().catch(async () => {
        await new Promise((r) => setTimeout(r, 900));
        return (await same()) ? send() : { status: "switched" as const };
      });
      if (res.status === "switched") {
        void navigate({ to: "/creer/apercu", replace: true });
        running.current = false;
        return;
      }
      if (res.status === "ok") {
        trackCreation("draft_recovered", { step: "browser" }, { once: true, draft: d });
        settleCreation(d, res.same ? fields : null);
        markCreationSaved(res.themeReplaced);
        // Déjà enregistrée, puis retouchée ici : la liste montre les deux.
        if (!res.same) {
          window.location.replace("/app");
          return;
        }
        // Page neuve : l'espace client relit la liste, avec cet événement actif.
        window.location.replace(`/app/e/${res.eventId}/page?edit=true`);
        return;
      }
      const failed = (error_code: string) =>
        trackCreation("draft_recovery_failed", { step: "browser", error_code }, { draft: d });
      if (res.status === "deleted") {
        failed("event_deleted");
        settleCreation(d, res.same ? fields : null);
        window.location.replace("/app");
        return;
      }
      failed("other_account");
      lost.current = d.id;
      setTrouble("unavailable");
    } catch (e) {
      console.error("[creation] enregistrement", e);
      trackCreation(
        "draft_recovery_failed",
        { step: "browser", error_code: "request_failed" },
        { draft: d },
      );
      setTrouble("retry");
    }
    running.current = false;
  }, [navigate]);

  useEffect(() => {
    if (signedIn === false) void navigate({ to: "/creer/compte", replace: true });
    else if (signedIn) void save();
  }, [signedIn, save, navigate]);

  const draft = shown.current;
  return (
    <div className="flex flex-1 flex-col items-center justify-center pb-16 text-center">
      {draft?.theme ? <MiniInvite draft={draft} /> : null}
      {trouble === null ? (
        <div role="status" className="mt-9">
          <h1 className="text-[26px] leading-[1.1] font-bold tracking-[-0.025em]">
            Nous enregistrons votre invitation
          </h1>
          <p className="mt-2 text-[15px] text-v3-muted">L'éditeur s'ouvre dans un instant.</p>
          <span className="mx-auto mt-6 block h-1 w-40 overflow-hidden rounded-full bg-v3-border-soft">
            <span className="block h-full w-1/2 animate-[mi-slide_1.1s_ease-in-out_infinite_alternate] rounded-full bg-v3-ink motion-reduce:animate-none" />
          </span>
          <style>
            {"@keyframes mi-slide{from{transform:translateX(0)}to{transform:translateX(100%)}}"}
          </style>
        </div>
      ) : trouble === "retry" ? (
        <div role="alert" className="mt-9 w-full max-w-sm">
          <h1 className="text-[26px] leading-[1.1] font-bold tracking-[-0.025em]">
            L'enregistrement n'a pas abouti
          </h1>
          <p className="mt-2 text-[15px] leading-[1.45] text-v3-muted">
            Votre invitation est toujours sur cet appareil. Vérifiez votre connexion, puis
            réessayez.
          </p>
          <button
            type="button"
            onClick={() => void save()}
            className="mt-6 h-14 w-full rounded-pilule bg-v3-ink text-[16px] font-bold text-white"
          >
            Réessayer
          </button>
        </div>
      ) : (
        <div role="alert" className="mt-9 w-full max-w-sm">
          <h1 className="text-[26px] leading-[1.1] font-bold tracking-[-0.025em]">
            Invitation déjà enregistrée ailleurs
          </h1>
          <p className="mt-2 text-[15px] leading-[1.45] text-v3-muted">
            Elle appartient à un autre compte. Connectez-vous avec celui-ci pour la retrouver, ou
            créez-en une nouvelle.
          </p>
          <Link
            to="/app"
            onClick={() => {
              // Seulement celle de ce message : une autre a pu être commencée depuis.
              if (readCreation()?.id === lost.current) clearCreation();
            }}
            className="mt-6 flex h-14 w-full items-center justify-center rounded-pilule bg-v3-ink text-[16px] font-bold text-white"
          >
            Aller à mes événements
          </Link>
        </div>
      )}
    </div>
  );
}
