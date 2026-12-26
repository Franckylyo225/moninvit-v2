import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Eye, Plus } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import type { EditorCeremony } from "@/lib/event.functions";
import { compareCeremonies, readProgram, useWedding, type Ceremony } from "@/lib/wedding-store";
import { BackLink } from "@/components/app/back-link";
import {
  AsideCard,
  AsideLine,
  Columns,
  HeaderButton,
  pageClass,
} from "@/components/app/desktop-columns";
import { useIsDesktop } from "@/hooks/use-desktop";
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
  const desktop = useIsDesktop();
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
    <div className={`${pageClass} pb-12`}>
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="organisation" />
        <h1 className="flex-1 text-[26px] font-bold lg:text-[30px] tracking-tight">Programme</h1>
        <Link
          to="/app/e/$id/page"
          params={{ id }}
          className="inline-flex h-11 items-center gap-1.5 rounded-pilule border border-v3-border-soft bg-white px-4 text-[14px] font-semibold transition active:scale-[0.97]"
        >
          <Eye size={16} strokeWidth={1.8} />
          Aperçu
        </Link>
        <HeaderButton onClick={() => setAdding(true)}>
          <Plus size={18} strokeWidth={2.2} aria-hidden="true" />
          Ajouter {word.article} {word.one}
        </HeaderButton>
      </div>
      <p className="mb-4 text-[14px] font-medium text-v3-muted">
        {steps.length === 0
          ? `Aucune ${word.one} pour l'instant.`
          : `${steps.length} ${steps.length > 1 ? word.many : word.one}, dans l'ordre chronologique de votre page. Touchez une carte pour la modifier.`}
      </p>

      <Columns
        desktop={desktop}
        label="Résumé du programme"
        aside={<ProgrammeAside steps={steps} word={word} onEdit={setEditing} id={id} />}
      >
        <ProgrammeList
          steps={steps}
          family={event.kind}
          onEdit={setEditing}
          onAdd={() => setAdding(true)}
        />
      </Columns>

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

/** Le programme en bref, et ce qui manque encore à chaque étape. */
function ProgrammeAside({
  steps,
  word,
  onEdit,
  id,
}: {
  steps: Step[];
  word: ReturnType<typeof stepWord>;
  onEdit: (s: Step) => void;
  id: string;
}) {
  const days = [...new Set(steps.map((s) => s.date).filter((d): d is string => !!d))].sort();
  const missing = steps
    .map((s) => ({
      step: s,
      what: [!s.date && "la date", !s.timeStart && "l'heure", !s.venue && "le lieu"].filter(
        (x): x is string => !!x,
      ),
    }))
    .filter((m) => m.what.length > 0);
  const long = (d: string) =>
    new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  return (
    <>
      <AsideCard title="En bref">
        <dl>
          <AsideLine label={word.many.replace(/^./, (c) => c.toUpperCase())} value={steps.length} />
          <AsideLine label={days.length > 1 ? "Jours" : "Jour"} value={days.length || "À fixer"} />
          {days.length > 0 && (
            <AsideLine
              label="Dates"
              value={
                days.length === 1
                  ? long(days[0])
                  : `${long(days[0])} au ${long(days[days.length - 1])}`
              }
            />
          )}
        </dl>
      </AsideCard>
      {missing.length > 0 && (
        <AsideCard title="À préciser">
          <ul className="-mx-2">
            {missing.map(({ step, what }) => (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => onEdit(step)}
                  className="flex min-h-[52px] w-full flex-col justify-center rounded-[12px] px-2 py-1.5 text-left transition hover:bg-v3-bg"
                >
                  <b className="text-[14px] leading-snug">{step.name || step.label || "Étape"}</b>
                  <span className="text-[12.5px] font-semibold text-[#9A5B00]">
                    Ajoutez {what.join(", ").replace(/, ([^,]*)$/, " et $1")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </AsideCard>
      )}
      <AsideCard title="Sur votre page">
        <p className="text-[13.5px] leading-snug text-v3-muted">
          Vos invités voient ce programme dans le même ordre, avec l'heure et le lieu de chaque{" "}
          {word.one}.
        </p>
        <Link
          to="/app/e/$id/page"
          params={{ id }}
          search={{ edit: true, sheet: "programme" }}
          className="mt-3 inline-flex h-11 items-center rounded-pilule border border-v3-border-soft px-4 text-[13.5px] font-bold transition hover:bg-v3-bg"
        >
          Voir dans l'éditeur
        </Link>
      </AsideCard>
    </>
  );
}
