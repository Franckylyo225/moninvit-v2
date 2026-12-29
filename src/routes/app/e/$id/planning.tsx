import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Info, ListChecks, Plus, Sparkles } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { useOrganisation } from "@/lib/use-organisation";
import {
  addDays,
  daysBetween,
  newId,
  suggestedTasks,
  summarizeBudget,
  todayIso,
} from "@/lib/organisation";
import type { PlanningData, PlanningTask, TaskAssignee } from "@/lib/organisation";
import { organisationCopy, taskCategories } from "@/lib/organisation-copy";
import { milestoneLink, milestones, type Milestone } from "@/lib/preparation";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import {
  ChoiceChips,
  Dock,
  DockButton,
  ErrorState,
  Field,
  LoadingState,
  SaveErrorBanner,
  SubPageHeader,
  inputClass,
} from "@/components/organisation/ui";
import { organisationQuery } from "@/lib/event-queries";
import { PremiumGate } from "@/components/app/premium-gate";
import {
  AsideCard,
  AsideLine,
  Columns,
  HeaderButton,
  pageClass,
} from "@/components/app/desktop-columns";
import { useIsDesktop } from "@/hooks/use-desktop";

export const Route = createFileRoute("/app/e/$id/planning")({
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(organisationQuery(params.id));
  },
  head: () => ({ meta: [{ title: "Planning — MonInvit" }] }),
  component: GatedPlanningPage,
});

type Filter = "toutes" | "moi" | "partenaire" | "moninvit";

/** Ligne affichée : tâche saisie ou étape « MonInvit » (lib/preparation). */
type Row = { kind: "user"; task: PlanningTask } | { kind: "auto"; task: Milestone };

function initialsOf(name: string | null | undefined): string {
  return (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function GatedPlanningPage() {
  return (
    <PremiumGate feature="planning" back="organisation">
      <PlanningPage />
    </PremiumGate>
  );
}

function PlanningPage() {
  const { id } = Route.useParams();
  const { event, ceremonies } = useEditorEvent();
  const org = useOrganisation(id, event.kind);
  const desktop = useIsDesktop();
  const [filter, setFilter] = useState<Filter>("toutes");
  const [sheet, setSheet] = useState<{ taskId?: string } | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [nonce, setNonce] = useState(0);

  if (org.status === "loading") return <LoadingState />;

  const isPremium = event.tier === "premium";
  const today = todayIso();
  const copy = organisationCopy(event.kind);
  const planning = org.planning;
  const stats = org.stats;
  // Les étapes MonInvit, les mêmes que sur le tableau de bord. « Créer votre
  // planning » n'a pas sa place ici : on y est. Une étape en retard se lit « à
  // faire maintenant », pas « en retard ».
  const auto = milestones({
    eventDate: event.eventDate,
    family: event.kind,
    tier: event.tier,
    isPublished: event.isPublished,
    ceremonyCount: ceremonies.length,
    guestCount: stats?.guestCount ?? 0,
    pendingCount: stats?.pendingCount ?? 0,
    confirmedCount: stats?.confirmedCount ?? 0,
    budgetPlanned: isPremium ? summarizeBudget(org.budget).planned : 0,
    planningTaskCount: isPremium ? planning.tasks.length : 0,
    tableCount: stats?.tableCount ?? 0,
    confirmedUnplaced: stats?.confirmedUnplaced ?? 0,
  })
    // « Fixer le budget global » de la liste conseillée dit déjà la même chose.
    .filter(
      (m) =>
        m.target !== "planning" &&
        !(m.id === "budget" && planning.tasks.some((t) => t.category === "Budget")),
    )
    .map((m) => (!m.done && m.dueDate && m.dueDate < today ? { ...m, dueDate: today } : m));
  // L'anneau ne compte que vos tâches : les étapes ont leur avancement sur le tableau de bord.
  const myDone = planning.tasks.filter((t) => t.done).length;
  const progress = {
    done: myDone,
    total: planning.tasks.length,
    pct: planning.tasks.length > 0 ? Math.round((myDone / planning.tasks.length) * 100) : 0,
  };
  const daysLeft = event.eventDate ? daysBetween(today, event.eventDate) : null;
  const lateCount = planning.tasks.filter((t) => !t.done && t.dueDate && t.dueDate < today).length;

  const hasPartner = event.kind === "mariage" && !!event.partner2Name;
  // Seul un mariage a pour premier nom celui d'un organisateur : ailleurs c'est
  // l'enfant, l'entreprise ou la personne à qui l'on rend hommage.
  const myName = event.kind === "mariage" ? event.partner1Name : null;
  const people = {
    moi: { initials: initialsOf(myName) || "M", bg: "#E82050" },
    partenaire: { initials: initialsOf(event.partner2Name) || "P", bg: "#3E66B0" },
  };

  const rows: Row[] = [
    ...(filter === "toutes" || filter === "moninvit"
      ? auto.map((t) => ({ kind: "auto" as const, task: t }))
      : []),
    ...(filter === "moninvit"
      ? []
      : planning.tasks
          .filter((t) => filter === "toutes" || t.assignee === filter)
          .map((t) => ({ kind: "user" as const, task: t }))),
  ];
  const groups = groupRows(rows, today, event.eventDate, copy.lastDays);

  const openSheet = (taskId?: string) => {
    setSheet({ taskId });
    setSheetOpen(true);
    setNonce((n) => n + 1);
  };

  const toggle = (taskId: string) =>
    org.setPlanning({
      tasks: planning.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    });

  const status =
    daysLeft === null
      ? "Ajoutez la date de l'événement pour dater les tâches."
      : `${daysLeft > 0 ? copy.dayIn(`${daysLeft} jour${daysLeft > 1 ? "s" : ""}`) : daysLeft === 0 ? copy.dayToday : "L'événement est passé."} ${
          lateCount > 0 ? `${lateCount} tâche${lateCount > 1 ? "s" : ""} en retard.` : copy.onTime
        }`;

  // Colonne de droite, sur ordinateur : les mêmes tâches, comptées par échéance
  // (mêmes bornes que les groupes de la liste) et par personne.
  const todo = planning.tasks.filter((t) => !t.done);
  const weekCount = todo.filter(
    (t) => t.dueDate && t.dueDate >= today && daysBetween(today, t.dueDate) <= 7,
  ).length;
  const undatedCount = todo.filter((t) => !t.dueDate).length;
  const laterCount = todo.length - lateCount - weekCount - undatedCount;
  const shares = (
    [
      { key: "moi", name: myName || "Moi", ...people.moi },
      ...(hasPartner
        ? [{ key: "partenaire", name: event.partner2Name, ...people.partenaire }]
        : []),
      { key: null, name: "À attribuer", initials: "?", bg: "#6B625E" },
    ] as Array<{ key: TaskAssignee; name: string; initials: string; bg: string }>
  )
    .map((p) => {
      const own = planning.tasks.filter((t) => (t.assignee ?? null) === p.key);
      return { ...p, total: own.length, done: own.filter((t) => t.done).length };
    })
    .filter((p) => p.total > 0);

  const progressCard = (
    <section className="mt-1.5 flex items-center lg:mt-0 lg:rounded-[26px] gap-4 rounded-feuille border border-v3-border bg-white p-4.5">
      <ProgressRing pct={progress.pct} />
      <div className="min-w-0 flex-1">
        <b className="text-[17px]">
          {progress.total > 0
            ? `${progress.done} tâche${progress.done > 1 ? "s" : ""} faite${progress.done > 1 ? "s" : ""} sur ${progress.total}`
            : "Aucune tâche pour l'instant"}
        </b>
        <p className="mt-1 text-[13px] text-v3-muted">{status}</p>
      </div>
    </section>
  );
  const autoNote = (
    <p className="mt-3.5 flex items-center lg:mt-0 lg:items-start gap-1.5 text-[12.5px] text-v3-muted">
      <Info size={14} strokeWidth={1.8} className="shrink-0" />
      Les tâches « MonInvit » se cochent seules quand l'action est faite dans l'app.
    </p>
  );

  return (
    <div className={`${pageClass} pb-24 lg:pb-12`}>
      <SubPageHeader
        id={id}
        title="Planning"
        premium={!isPremium}
        action={
          org.status !== "error" && (
            <HeaderButton onClick={() => openSheet()}>
              <Plus size={18} strokeWidth={2.2} aria-hidden="true" />
              Ajouter une tâche
            </HeaderButton>
          )
        }
      />

      {org.status === "error" ? (
        <ErrorState onRetry={org.reload} />
      ) : (
        <>
          <SaveErrorBanner show={org.saveError} />

          {!desktop && progressCard}

          <Columns
            desktop={desktop}
            label="Avancement du planning"
            className="mt-1.5"
            aside={
              <>
                {progressCard}
                {todo.length > 0 && (
                  <AsideCard title="Échéances">
                    <dl>
                      {lateCount > 0 && (
                        <AsideLine label="En retard" value={lateCount} tone="text-framboise-700" />
                      )}
                      <AsideLine label="Dans les 7 jours" value={weekCount} />
                      <AsideLine label="Plus tard" value={laterCount} />
                      {undatedCount > 0 && <AsideLine label="Sans date" value={undatedCount} />}
                    </dl>
                  </AsideCard>
                )}
                {shares.length > 0 && (
                  <AsideCard title="Qui s'en occupe">
                    <ul className="grid gap-3.5">
                      {shares.map((p) => (
                        <li key={p.key} className="text-[14px]">
                          <span className="flex items-center gap-2.5">
                            <span
                              className="grid size-7 shrink-0 place-items-center rounded-pilule text-[10.5px] font-bold text-white"
                              style={{ background: p.bg }}
                              aria-hidden="true"
                            >
                              {p.initials}
                            </span>
                            <b className="min-w-0 flex-1 truncate">{p.name}</b>
                            <span className="text-v3-muted tabular-nums">
                              {p.done} / {p.total}
                            </span>
                          </span>
                          <span className="mt-2 block h-1.5 overflow-hidden rounded-pilule bg-[#F1ECE8]">
                            <span
                              className="block h-full rounded-pilule"
                              style={{ width: `${(p.done / p.total) * 100}%`, background: p.bg }}
                            />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </AsideCard>
                )}
                {autoNote}
              </>
            }
          >
            {/* Filtres */}
            <div
              className="-mx-5 mt-3.5 flex gap-2 overflow-x-auto px-5 scrollbar-none lg:mx-0 lg:mt-0 lg:flex-wrap lg:px-0"
              role="tablist"
              aria-label="Filtrer les tâches"
            >
              {(
                [
                  { key: "toutes", label: "Toutes" },
                  { key: "moi", label: "Moi" },
                  ...(hasPartner ? [{ key: "partenaire", label: event.partner2Name }] : []),
                  { key: "moninvit", label: "MonInvit" },
                ] as Array<{ key: Filter; label: string }>
              ).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.key}
                  onClick={() => setFilter(f.key)}
                  className={`h-11 shrink-0 rounded-pilule border-[1.5px] px-4 text-[14px] font-semibold transition ${
                    filter === f.key
                      ? "border-v3-ink bg-v3-ink text-white"
                      : "border-v3-border-soft bg-white"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Liste conseillée */}
            {planning.tasks.length === 0 && filter !== "moninvit" && (
              <div className="mt-4 rounded-feuille border border-v3-border bg-white p-4">
                <span className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-v3-bg">
                    <ListChecks size={20} strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block text-[14.5px]">Partir d'une liste conseillée</b>
                    <span className="text-[12.5px] text-v3-muted">
                      {copy.tasksIntro} Les dates se calculent à partir de celle de l'événement.
                      Vous pourrez tout modifier.
                    </span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    org.setPlanning({ tasks: suggestedTasks(event.kind, event.eventDate) })
                  }
                  className="mt-3 flex h-11 w-full items-center justify-center rounded-pilule border-[1.5px] border-v3-ink text-[14.5px] font-bold"
                >
                  Ajouter la liste conseillée
                </button>
              </div>
            )}

            {groups.length === 0 && filter !== "toutes" && (
              <p className="mt-6 text-center text-[13.5px] text-v3-muted">
                Aucune tâche pour ce filtre.
              </p>
            )}

            {groups.map((g) => (
              <section key={g.key}>
                <h2
                  className={`mt-5 mb-1 text-[16px] font-bold ${g.key === "late" ? "text-framboise-700" : ""}`}
                >
                  {g.label}
                </h2>
                <div className="rounded-feuille border border-v3-border bg-white px-3.5">
                  {g.rows.map((r, i) =>
                    r.kind === "user" ? (
                      <UserTaskRow
                        key={r.task.id}
                        task={r.task}
                        first={i === 0}
                        today={today}
                        person={r.task.assignee ? people[r.task.assignee] : null}
                        onToggle={() => toggle(r.task.id)}
                        onOpen={() => openSheet(r.task.id)}
                      />
                    ) : (
                      <AutoTaskRow
                        key={r.task.id}
                        id={id}
                        task={r.task}
                        first={i === 0}
                        today={today}
                      />
                    ),
                  )}
                </div>
              </section>
            ))}

            {!desktop && autoNote}
          </Columns>

          <Dock>
            <DockButton onClick={() => openSheet()}>
              <Plus size={20} strokeWidth={2} />
              Ajouter une tâche
            </DockButton>
          </Dock>

          <TaskSheet
            key={`t-${nonce}`}
            open={sheetOpen}
            onClose={() => setSheetOpen(false)}
            planning={planning}
            task={sheet?.taskId ? planning.tasks.find((t) => t.id === sheet.taskId) : undefined}
            family={event.kind}
            partnerName={hasPartner ? event.partner2Name : null}
            onSave={org.setPlanning}
          />
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Regroupement par échéance
// ---------------------------------------------------------------------------

function longDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
}

function groupRows(rows: Row[], today: string, eventDate: string | null, lastDays: string) {
  const buckets = new Map<string, { key: string; label: string; order: number; rows: Row[] }>();
  const put = (key: string, label: string, order: number, r: Row) => {
    if (!buckets.has(key)) buckets.set(key, { key, label, order, rows: [] });
    buckets.get(key)!.rows.push(r);
  };
  const j30 = eventDate ? addDays(eventDate, -30) : null;
  const j7 = eventDate ? addDays(eventDate, -7) : null;

  for (const r of rows) {
    const due = r.task.dueDate;
    // Ce qui est fait rejoint « Terminées », quelle que soit sa date.
    if (r.task.done) put("done", "Terminées", 99, r);
    else if (!due) put("nodate", "Sans date", 90, r);
    else if (due < today) put("late", "En retard", 0, r);
    else if (daysBetween(today, due) <= 7) put("week", "Cette semaine", 1, r);
    else if (j30 && j7) {
      if (due <= j30) put("j30", `Avant le ${longDate(j30)} · J-30`, 2, r);
      else if (due <= j7) put("j7", `Avant le ${longDate(j7)} · J-7`, 3, r);
      else put("last", `${lastDays} · J-7`, 4, r);
    } else put("later", "Plus tard", 5, r);
  }

  return [...buckets.values()]
    .sort((a, b) => a.order - b.order)
    .map((b) => ({
      ...b,
      rows: b.rows.sort((x, y) => (x.task.dueDate ?? "").localeCompare(y.task.dueDate ?? "")),
    }));
}

function dateLabel(iso: string | null, today: string): string {
  if (!iso) return "Sans date";
  const d = daysBetween(today, iso);
  if (d === 0) return "Aujourd'hui";
  if (d === 1) return "Demain";
  const label = new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: Math.abs(d) <= 7 ? "short" : undefined,
    day: "numeric",
    month: "short",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

// ---------------------------------------------------------------------------
// Lignes
// ---------------------------------------------------------------------------

function CheckCircle({ done }: { done: boolean }) {
  return (
    <span
      className={`grid size-[26px] place-items-center rounded-pilule border-2 transition ${
        done ? "border-v3-ink bg-v3-ink text-white" : "border-[#CFC6C0] bg-white text-transparent"
      }`}
    >
      <Check size={14} strokeWidth={3} />
    </span>
  );
}

function UserTaskRow({
  task,
  first,
  today,
  person,
  onToggle,
  onOpen,
}: {
  task: PlanningTask;
  first: boolean;
  today: string;
  person: { initials: string; bg: string } | null;
  onToggle: () => void;
  onOpen: () => void;
}) {
  const late = !task.done && !!task.dueDate && task.dueDate < today;
  return (
    <div className={`flex items-start gap-1.5 py-1.5 ${first ? "" : "border-t border-[#F1ECE8]"}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={task.done}
        aria-label={`${task.done ? "Marquer comme à faire" : "Marquer comme fait"} : ${task.title}`}
        className="-ml-2 grid size-11 shrink-0 place-items-center"
      >
        <CheckCircle done={task.done} />
      </button>
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-start gap-2 py-2 text-left"
      >
        <span className="min-w-0 flex-1">
          <b className={`block text-[14.5px] ${task.done ? "text-v3-muted line-through" : ""}`}>
            {task.title}
          </b>
          <span className="mt-1.5 flex items-center gap-2">
            <span
              className={`text-[12px] font-semibold ${late ? "text-framboise-700" : "text-v3-muted"}`}
            >
              {dateLabel(task.dueDate, today)}
            </span>
            {task.category && (
              <span className="inline-flex h-[22px] items-center rounded-pilule bg-[#F1ECE8] px-2 text-[11.5px] font-bold text-v3-muted">
                {task.category}
              </span>
            )}
          </span>
        </span>
        {person && (
          <span
            className="grid size-[26px] shrink-0 place-items-center rounded-pilule text-[10px] font-bold text-white"
            style={{ background: person.bg }}
            aria-label={`Confiée à ${person.initials}`}
          >
            {person.initials}
          </span>
        )}
      </button>
    </div>
  );
}

function AutoTaskRow({
  id,
  task,
  first,
  today,
}: {
  id: string;
  task: Milestone;
  first: boolean;
  today: string;
}) {
  const link = milestoneLink(task, id);
  const title = task.done ? task.doneLabel : task.title;
  return (
    <Link
      to={link.to}
      params={{ id }}
      search={link.search as never}
      className={`flex items-start gap-1.5 py-1.5 ${first ? "" : "border-t border-[#F1ECE8]"}`}
      aria-label={`${title}${task.done ? ", fait" : ", à faire"}. Ouvrir.`}
    >
      <span className="-ml-2 grid size-11 shrink-0 place-items-center">
        <CheckCircle done={task.done} />
      </span>
      <span className="flex min-w-0 flex-1 items-start gap-2 py-2">
        <span className="min-w-0 flex-1">
          <b className={`block text-[14.5px] ${task.done || task.blocked ? "text-v3-muted" : ""}`}>
            {title}
          </b>
          <span className="mt-1.5 flex items-center gap-2">
            <span className="text-[12px] font-semibold text-v3-muted">
              {task.blocked && !task.done
                ? (task.blockedLabel ?? "Plus tard")
                : dateLabel(task.dueDate, today)}
            </span>
            <span className="inline-flex h-[22px] items-center rounded-pilule bg-[#FDF0F3] px-2 text-[11.5px] font-bold text-framboise-700">
              MonInvit
            </span>
          </span>
        </span>
        <span
          className="grid size-[26px] shrink-0 place-items-center rounded-pilule bg-[#F1ECE8] text-v3-muted"
          aria-hidden="true"
        >
          <Sparkles size={13} strokeWidth={2} />
        </span>
      </span>
    </Link>
  );
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 32;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-[76px] shrink-0">
      <svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true">
        <circle cx="38" cy="38" r={r} fill="none" stroke="#F1ECE8" strokeWidth="8" />
        <circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          stroke="#E82050"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(100, pct) / 100)}
          transform="rotate(-90 38 38)"
        />
      </svg>
      <b className="absolute inset-0 grid place-items-center text-[17px]">{pct} %</b>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Feuille tâche
// ---------------------------------------------------------------------------

function TaskSheet({
  open,
  onClose,
  planning,
  task,
  family,
  partnerName,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  planning: PlanningData;
  task?: PlanningTask;
  family: string;
  partnerName: string | null;
  onSave: (p: PlanningData) => void;
}) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [category, setCategory] = useState(task?.category ?? "Autre");
  const [assignee, setAssignee] = useState<TaskAssignee>(task?.assignee ?? "moi");
  const valid = title.trim().length > 0;

  const save = () => {
    if (!valid) return;
    const next: PlanningTask = {
      id: task?.id ?? newId("t"),
      title: title.trim(),
      dueDate: dueDate || null,
      category,
      assignee,
      done: task?.done ?? false,
    };
    onSave({
      tasks: task
        ? planning.tasks.map((t) => (t.id === task.id ? next : t))
        : [...planning.tasks, next],
    });
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title={task ? "Modifier la tâche" : "Nouvelle tâche"}
      actionLabel="Enregistrer"
      actionDisabled={!valid}
      onAction={save}
    >
      <Field label="Tâche">
        <input
          className={inputClass}
          value={title}
          maxLength={120}
          placeholder={organisationCopy(family).taskPlaceholder}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>
      <Field label="Échéance">
        <input
          type="date"
          className={inputClass}
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </Field>
      <ChoiceChips
        label="Qui s'en occupe"
        value={assignee}
        onChange={setAssignee}
        options={[
          { value: "moi" as TaskAssignee, label: "Moi" },
          ...(partnerName ? [{ value: "partenaire" as TaskAssignee, label: partnerName }] : []),
          { value: null as TaskAssignee, label: "Personne" },
        ]}
      />
      <ChoiceChips
        label="Catégorie"
        value={category}
        onChange={setCategory}
        options={taskCategories(family, task?.category).map((c) => ({ value: c, label: c }))}
      />
      {task && (
        <button
          type="button"
          onClick={() => {
            onSave({ tasks: planning.tasks.filter((t) => t.id !== task.id) });
            onClose();
          }}
          className="mt-5 flex h-12 w-full items-center justify-center text-[14.5px] font-bold text-framboise-700"
        >
          Supprimer cette tâche
        </button>
      )}
    </BottomSheet>
  );
}
