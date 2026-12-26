import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import type { EditorCeremony } from "@/lib/event.functions";
import { compareCeremonies, readProgram, useWedding, type Ceremony } from "@/lib/wedding-store";
import { BackLink } from "@/components/app/back-link";
import { ProgrammeList } from "@/components/app/ProgrammeList";
import { StepSheet, stepWord } from "@/components/app/StepSheet";

export const Route = createFileRoute("/app/e/$id/programme")({
  head: () => ({ meta: [{ title: "Programme — MonInvit" }] }),
  component: ProgrammePage,
});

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

  const word = stepWord(event.kind);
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

      <ProgrammeList
        steps={steps}
        family={event.kind}
        onEdit={setEditing}
        onAdd={() => setAdding(true)}
      />

      <StepSheet
        open={adding || !!editing}
        initial={editing}
        onClose={() => {
          setAdding(false);
          setEditing(null);
        }}
        eventId={event.id}
        family={event.kind}
        defaultDate={steps[steps.length - 1]?.date ?? event.eventDate ?? ""}
        nextSortOrder={steps.length}
        isPublished={event.isPublished}
        onSaved={afterWrite}
      />
    </div>
  );
}
