import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronRight, Clock, Eye, ListOrdered, MapPin, Plus } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import type { EditorCeremony } from "@/lib/event.functions";
import { compareCeremonies, readProgram, useWedding, type Ceremony } from "@/lib/wedding-store";
import { BackLink } from "@/components/app/back-link";
import { StepSheet, stepWord } from "@/components/app/StepSheet";

export const Route = createFileRoute("/app/e/$id/programme")({
  head: () => ({ meta: [{ title: "Programme — MonInvit" }] }),
  component: ProgrammePage,
});

/** Couleur de l'étiquette, par type d'étape enregistré en base. */
const TAG: Record<string, { bg: string; text: string }> = {
  civil: { bg: "bg-[#E6F6EC]", text: "text-[#1F8A55]" },
  religieux: { bg: "bg-[#EEF1FB]", text: "text-[#3E66B0]" },
  benediction: { bg: "bg-[#EEF1FB]", text: "text-[#3E66B0]" },
  dot: { bg: "bg-[#FFF4E0]", text: "text-[#9A6512]" },
  traditionnel: { bg: "bg-[#FFF4E0]", text: "text-[#9A6512]" },
  diner: { bg: "bg-[#FDF0F3]", text: "text-[#A3163A]" },
  dejeuner: { bg: "bg-[#FFF4E0]", text: "text-[#9A6512]" },
  autre: { bg: "bg-v3-bg", text: "text-v3-muted" },
};

type Step = EditorCeremony & { program?: unknown; status?: string };

/** Ordre de la page publique : le même calcul (voir `compareCeremonies`). */
function chronological(a: Step, b: Step) {
  const read = (c: Step) =>
    ({
      ...c,
      date: c.date ?? "",
      timeStart: c.timeStart ?? "",
      program: readProgram(c.program),
    }) as unknown as Ceremony;
  return compareCeremonies(read(a), read(b));
}

function ProgrammePage() {
  const { event, ceremonies, reload } = useEditorEvent();
  const { id } = Route.useParams();
  const { eventId: storeEventId, refreshActiveWedding } = useWedding();
  const [editing, setEditing] = useState<Step | null>(null);
  const [adding, setAdding] = useState(false);

  const word = stepWord(event.family);
  const steps = useMemo(() => (ceremonies as Step[]).slice().sort(chronological), [ceremonies]);

  const afterWrite = async () => {
    await reload();
    // L'éditeur de la page lit ses étapes dans le store : on le relit aussi.
    if (storeEventId === id) refreshActiveWedding();
  };

  return (
    <div className="px-5 pt-2 pb-12">
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="organisation" />
        <h1 className="flex-1 text-[26px] font-bold tracking-tight">Programme</h1>
        <Link
          to="/app/e/$id/page"
          params={{ id }}
          className="inline-flex h-11 items-center gap-1.5 rounded-pilule border border-v3-border-soft bg-white px-4 text-[14px] font-semibold transition active:scale-[0.97]"
        >
          <Eye size={16} strokeWidth={1.8} />
          Aperçu
        </Link>
      </div>
      <p className="mb-4 text-[14px] font-medium text-v3-muted">
        {steps.length === 0
          ? `Aucune ${word.one} pour l'instant.`
          : `${steps.length} ${steps.length > 1 ? word.many : word.one}, dans l'ordre chronologique de votre page. Touchez une carte pour la modifier.`}
      </p>

      <div className="relative flex flex-col gap-3">
        {steps.length > 1 && (
          <span
            aria-hidden="true"
            className="absolute top-[30px] left-[21px] w-0.5 bg-v3-border-soft"
            style={{ bottom: 86 }}
          />
        )}

        {steps.map((c) => (
          <StepCard key={c.id} step={c} onOpen={() => setEditing(c)} />
        ))}

        {steps.length === 0 && (
          <div className="ml-14 rounded-feuille border border-v3-border bg-white px-5 py-8 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-pilule bg-v3-bg">
              <ListOrdered size={22} strokeWidth={1.8} />
            </span>
            <p className="mt-3 text-[15px] font-bold">Construisez votre programme</p>
            <p className="mt-1 text-[13.5px] leading-snug text-v3-muted">
              {event.family === "mariage"
                ? "Dot, civil, religieux, réception : chaque cérémonie a sa date, son heure et son lieu."
                : event.family === "entreprise"
                  ? "Accueil, conférences, déjeuner : chaque session a son heure et son lieu."
                  : "Chaque étape a sa date, son heure et son lieu."}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setAdding(true)}
          className="ml-14 flex h-14 items-center justify-center gap-2 rounded-[20px] border-[1.5px] border-dashed border-v3-hover bg-transparent text-[15px] font-bold transition hover:bg-white active:scale-[0.99]"
        >
          <Plus size={18} strokeWidth={2.2} />
          Ajouter {word.article} {word.one}
        </button>
      </div>

      <StepSheet
        open={adding || !!editing}
        initial={editing}
        onClose={() => {
          setAdding(false);
          setEditing(null);
        }}
        eventId={event.id}
        family={event.family}
        defaultDate={steps[steps.length - 1]?.date ?? event.eventDate ?? ""}
        nextSortOrder={steps.length}
        isPublished={event.isPublished}
        onSaved={afterWrite}
      />
    </div>
  );
}

function StepCard({ step, onOpen }: { step: Step; onOpen: () => void }) {
  const tag = TAG[step.type] ?? TAG.autre;
  const dateStr = step.date
    ? new Date(`${step.date}T12:00:00`).toLocaleDateString("fr-FR", {
        weekday: "short",
        day: "numeric",
        month: "short",
      })
    : "";
  const time = [step.timeStart, step.timeEnd]
    .filter(Boolean)
    .map((t) => t!.replace(":", " h "))
    .join(" – ");
  const items = Array.isArray(step.program) ? step.program.length : 0;

  return (
    <div className="relative flex items-start gap-3">
      <span className="flex w-11 shrink-0 flex-col items-center pt-[22px]">
        <span
          className="size-3.5 rounded-pilule bg-v3-ink"
          style={{ border: "3px solid #F6F3EF", boxShadow: "0 0 0 2px #16110F" }}
        />
      </span>

      <button
        type="button"
        onClick={onOpen}
        className="group min-w-0 flex-1 rounded-feuille border border-v3-border bg-white px-4 py-3.5 text-left transition hover:border-v3-border-soft hover:shadow-[0_6px_18px_rgba(22,17,15,.06)] active:scale-[0.99]"
      >
        <span className="flex items-center gap-2">
          <span
            className={`inline-flex h-[26px] items-center rounded-pilule px-2.5 text-[12px] font-bold ${tag.bg} ${tag.text}`}
          >
            {step.label || "Étape"}
          </span>
          {items > 0 && (
            <span className="text-[12px] font-semibold text-v3-muted">
              {items} temps fort{items > 1 ? "s" : ""}
            </span>
          )}
          <ChevronRight
            size={18}
            className="ml-auto shrink-0 text-v3-muted-light transition group-hover:translate-x-0.5"
          />
        </span>
        <b className="mt-2 block text-[16px] leading-snug">{step.name || "Sans nom"}</b>
        {(dateStr || time) && (
          <span className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-semibold text-v3-muted">
            <Clock size={14} strokeWidth={1.8} />
            {[dateStr, time].filter(Boolean).join(" · ")}
          </span>
        )}
        {step.venue ? (
          <span className="mt-1 flex items-center gap-1.5 text-[12.5px] text-v3-muted">
            <MapPin size={14} strokeWidth={1.8} />
            <span className="truncate">{step.venue}</span>
          </span>
        ) : (
          <span className="mt-1 block text-[12.5px] font-semibold text-[#9A6512]">
            Lieu à préciser
          </span>
        )}
      </button>
    </div>
  );
}
