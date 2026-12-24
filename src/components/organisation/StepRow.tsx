import { Link } from "@tanstack/react-router";
import { Check, ChevronRight } from "lucide-react";
import { dueLabel, milestoneLink, type Milestone } from "@/lib/preparation";

/** Une étape de « Votre préparation » : toute la ligne mène à l'outil concerné. */
export function StepRow({
  id,
  m,
  first,
  today,
}: {
  id: string;
  m: Milestone;
  first: boolean;
  today: string;
}) {
  const link = milestoneLink(m, id);
  const due = m.done
    ? null
    : m.blocked
      ? (m.blockedLabel ?? "Plus tard")
      : dueLabel(m.dueDate, today);
  const urgent =
    !m.blocked && (due === "À faire dès maintenant" || due === "Aujourd'hui" || due === "Demain");
  return (
    <Link
      to={link.to}
      params={{ id }}
      search={link.search as never}
      className={`flex min-h-[60px] items-center gap-3 px-4 py-3 transition active:bg-v3-bg ${
        first ? "" : "border-t border-[#F1ECE8]"
      }`}
    >
      <span
        className={`grid size-7 shrink-0 place-items-center rounded-pilule ${
          m.done ? "bg-v3-ink text-white" : "border-2 border-dashed border-v3-border-soft"
        }`}
      >
        {m.done && <Check size={14} strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <b
          className={`block text-[15px] leading-snug ${m.done || m.blocked ? "text-v3-muted" : ""}`}
        >
          {m.done ? m.doneLabel : m.title}
        </b>
        {due && (
          <span
            className={`text-[12.5px] ${urgent ? "font-semibold text-framboise-600" : "text-v3-muted"}`}
          >
            {due}
          </span>
        )}
      </span>
      <ChevronRight size={18} strokeWidth={1.8} className="shrink-0 text-v3-hover" />
    </Link>
  );
}
