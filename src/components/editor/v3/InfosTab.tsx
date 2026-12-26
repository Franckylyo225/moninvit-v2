import { useMemo } from "react";
import { Check, ChevronRight } from "lucide-react";
import { useWedding } from "@/lib/wedding-store";
import { invitationChecklist } from "@/lib/invitation-checklist";
import { cn } from "@/lib/utils";
import { Card, GroupLabel } from "./ui";
import type { EditorApi } from "./types";

/**
 * « Votre invitation » : l'essentiel de la page, avec ce qu'il reste à faire.
 * Chaque ligne ouvre directement le bon réglage.
 */
export function InfosTab({ api }: { api: EditorApi }) {
  const { couple, openSheet, family } = api;
  const { ceremonies } = useWedding();
  const items = useMemo(
    () => invitationChecklist(couple, ceremonies, family),
    [couple, ceremonies, family],
  );
  const done = items.filter((i) => i.done).length;
  const ready = done === items.length;

  return (
    <section>
      <GroupLabel
        aside={
          <span
            className={cn(
              "text-[12.5px] font-bold tabular-nums",
              ready ? "text-[#1F8A55]" : "text-v3-muted",
            )}
          >
            {ready ? "Tout est prêt" : `${done} sur ${items.length}`}
          </span>
        }
      >
        Votre invitation
      </GroupLabel>
      <Card>
        {items.map((i) => (
          <button
            key={i.key}
            type="button"
            data-item={i.key}
            onClick={() => openSheet(i.target)}
            className="flex min-h-[56px] w-full items-center gap-3 px-3.5 py-2 text-left transition active:bg-v3-bg"
          >
            <span
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-pilule",
                i.done
                  ? "bg-[#E6F6EC] text-[#1F8A55]"
                  : "border-[1.5px] border-dashed border-[#C98A2B]",
              )}
            >
              {i.done && <Check size={14} strokeWidth={3} aria-hidden="true" />}
              <span className="sr-only">{i.done ? "Fait" : "À compléter"}</span>
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-[14.5px] leading-tight">{i.title}</b>
              <span
                className={cn(
                  "mt-0.5 block truncate text-[13px] font-semibold",
                  i.done ? "text-v3-muted" : "text-[#9A5B00]",
                )}
              >
                {i.value}
              </span>
            </span>
            <ChevronRight size={18} className="shrink-0 text-v3-muted-light" aria-hidden="true" />
          </button>
        ))}
      </Card>
    </section>
  );
}
