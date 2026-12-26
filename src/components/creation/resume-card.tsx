import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { hasStarted, useCreation } from "@/lib/creation-draft";
import { firstMissing } from "@/lib/creation-flow";
import { eventName } from "@/lib/event-family";

/** Dans « Mes événements » : une invitation commencée sur le site, pas encore enregistrée. */
export function CreationResumeCard() {
  const draft = useCreation();
  if (!hasStarted(draft)) return null;
  return (
    <Link
      to={firstMissing(draft) ?? "/creer/apercu"}
      className="mb-4 flex min-h-[76px] items-center gap-3 rounded-[22px] bg-v3-ink px-4 py-3 text-white transition active:scale-[0.99]"
    >
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[15.5px]">
          {eventName(draft.family, draft.first, draft.second)}
        </b>
        <span className="text-[13px] opacity-80">
          Commencée sur cet appareil, pas encore enregistrée
        </span>
      </span>
      <span className="text-[14px] font-bold">Reprendre</span>
      <ArrowRight size={17} aria-hidden="true" />
    </Link>
  );
}
