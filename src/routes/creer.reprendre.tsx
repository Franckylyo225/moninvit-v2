import { trackCreation } from "@/lib/creation-analytics";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { openCreationDraft } from "@/lib/creation.functions";
import { hasStarted, readCreation, startCreation } from "@/lib/creation-draft";
import { eventName } from "@/lib/event-family";
import { unpackKey } from "@/lib/creation-fields";

export const Route = createFileRoute("/creer/reprendre")({ component: RecoverScreen });

/**
 * L'invitation commencée dans Facebook ou Instagram, rouverte dans le vrai
 * navigateur. La clé est après le « # » : elle ne part ni au serveur du site,
 * ni à la mesure d'audience, et quitte la barre d'adresse aussitôt.
 */
function RecoverScreen() {
  const navigate = useNavigate();
  const [lost, setLost] = useState(false);
  const [choice, setChoice] = useState<{ open: () => void; theirs: string; ours: string } | null>(
    null,
  );
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // Mise de côté par le tout premier script de la page (voir `__root`).
    const w = window as Window & { __cleReprise?: string };
    const key = unpackKey(w.__cleReprise ?? "");
    delete w.__cleReprise;
    const fail = (error_code: string) => {
      trackCreation("draft_recovery_failed", { step: "link", error_code });
      setLost(true);
    };
    void (async () => {
      if (!key) return fail("link_invalid");
      if (readCreation()?.id === key.id) {
        void navigate({ to: "/creer/compte", replace: true });
        return;
      }
      try {
        const { fields } = await openCreationDraft({ data: { key } });
        if (!fields) return fail("link_expired");
        const open = () => {
          startCreation({ ...fields, look: fields.theme, dated: true, revealed: true }, key);
          void navigate({ to: "/creer/compte", replace: true });
        };
        // Une autre invitation est en cours ici : on ne la remplace pas sans demander.
        const here = readCreation();
        if (hasStarted(here))
          setChoice({
            open,
            theirs: eventName(fields.family, fields.first, fields.second),
            ours: eventName(here.family, here.first, here.second),
          });
        else open();
      } catch (e) {
        console.error("[creation] reprise", e);
        fail("request_failed");
      }
    })();
  }, [navigate]);

  if (choice)
    return (
      <div className="flex flex-1 flex-col items-center justify-center pb-16 text-center">
        <h1 className="text-[28px] leading-[1.08] font-bold tracking-[-0.025em]">
          Deux invitations en cours
        </h1>
        <p className="mt-2.5 max-w-[36ch] text-[15px] leading-[1.45] break-words text-v3-muted">
          Cet appareil garde déjà {choice.ours}. Ouvrir {choice.theirs} la remplacera.
        </p>
        <button
          type="button"
          onClick={choice.open}
          className="mt-6 flex h-14 w-full max-w-sm items-center justify-center rounded-pilule bg-v3-ink px-5 text-[16px] font-bold text-white"
        >
          Ouvrir celle du lien
        </button>
        <Link
          to="/creer/apercu"
          className="mt-1.5 flex min-h-11 items-center text-[14.5px] font-bold text-v3-muted"
        >
          Garder celle de cet appareil
        </Link>
      </div>
    );
  if (!lost)
    return (
      <div className="grid flex-1 place-items-center" role="status">
        <Loader2 className="size-6 animate-spin text-v3-muted" aria-label="Chargement" />
      </div>
    );
  return (
    <div className="flex flex-1 flex-col items-center justify-center pb-16 text-center">
      <h1 className="text-[28px] leading-[1.08] font-bold tracking-[-0.025em]">
        Ce lien ne fonctionne plus
      </h1>
      <p className="mt-2.5 max-w-[36ch] text-[15px] leading-[1.45] text-v3-muted">
        Il s'arrête au bout de 7 jours, ou dès que l'invitation est enregistrée. Si votre invitation
        est déjà enregistrée, elle est dans votre compte.
      </p>
      <Link
        to="/login"
        className="mt-6 flex h-14 w-full max-w-sm items-center justify-center rounded-pilule bg-v3-ink text-[16px] font-bold text-white"
      >
        Se connecter
      </Link>
      <Link
        to="/creer"
        className="mt-1.5 flex min-h-11 items-center text-[14.5px] font-bold text-v3-muted"
      >
        Créer une invitation
      </Link>
    </div>
  );
}
