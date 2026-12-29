import { useMemo, useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { V3Field, v3Input, v3Primary, v3Secondary } from "@/components/app/v3-form";
import { Chip } from "@/components/editor/v3/ui";
import {
  createOwnCeremonyFn,
  deleteOwnCeremonyFn,
  saveOwnCeremony,
} from "@/lib/dashboard.functions";
import { ceremonyMeta } from "@/lib/ceremony-meta";
import type { EditorCeremony } from "@/lib/event.functions";
import type { Ceremony, CeremonyType, ProgramItem } from "@/lib/wedding-store";
import type { EventFamily } from "@/server/types";
import { cn } from "@/lib/utils";

/** Types d'étape proposés, par famille d'événement. `label` est l'étiquette affichée. */
type Kind = { key: string; type: CeremonyType; label: string; name: string };

const KINDS_MARIAGE: Kind[] = [
  { key: "dot", type: "dot", label: "Dot", name: "Mariage traditionnel" },
  { key: "civil", type: "civil", label: "Civil", name: "Mariage civil" },
  { key: "religieux", type: "religieux", label: "Religieux", name: "Mariage religieux" },
  { key: "benediction", type: "benediction", label: "Bénédiction", name: "Bénédiction nuptiale" },
  { key: "diner", type: "diner", label: "Réception", name: "Dîner et soirée" },
  { key: "dejeuner", type: "dejeuner", label: "Déjeuner", name: "Déjeuner" },
  { key: "autre", type: "autre", label: "Autre", name: "" },
];

const KINDS_PRO: Kind[] = [
  { key: "accueil", type: "autre", label: "Accueil", name: "Accueil des invités" },
  { key: "conference", type: "autre", label: "Conférence", name: "Conférence" },
  { key: "atelier", type: "autre", label: "Atelier", name: "Atelier" },
  { key: "cocktail", type: "autre", label: "Cocktail", name: "Cocktail" },
  { key: "dejeuner", type: "dejeuner", label: "Déjeuner", name: "Déjeuner" },
  { key: "diner", type: "diner", label: "Dîner", name: "Dîner" },
  { key: "autre", type: "autre", label: "Autre", name: "" },
];

const KINDS_FETE: Kind[] = [
  { key: "ceremonie", type: "autre", label: "Cérémonie", name: "Cérémonie" },
  { key: "reception", type: "diner", label: "Réception", name: "Réception" },
  { key: "dejeuner", type: "dejeuner", label: "Déjeuner", name: "Déjeuner" },
  { key: "diner", type: "diner", label: "Dîner", name: "Dîner" },
  { key: "autre", type: "autre", label: "Autre", name: "" },
];

export function kindsFor(family: EventFamily): Kind[] {
  if (family === "mariage") return KINDS_MARIAGE;
  if (family === "entreprise" || family === "inauguration") return KINDS_PRO;
  return KINDS_FETE;
}

/** Mot utilisé pour une étape, selon la famille. */
export function stepWord(family: EventFamily): { one: string; many: string; article: string } {
  if (family === "mariage") return { one: "cérémonie", many: "cérémonies", article: "une" };
  if (family === "entreprise") return { one: "session", many: "sessions", article: "une" };
  return { one: "étape", many: "étapes", article: "une" };
}

type StepRow = {
  type: CeremonyType;
  label: string;
  name: string;
  date: string | null;
  time_start: string;
  time_end: string | null;
  venue: string;
  maps_url: string | null;
  color: string | null;
  program: ProgramItem[];
};

type Draft = {
  kind: string;
  name: string;
  date: string;
  timeStart: string;
  timeEnd: string;
  venue: string;
  mapsUrl: string;
  program: ProgramItem[];
};

const newId = () => Math.random().toString(36).slice(2, 10);

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

/** Colonnes enregistrées → champs d'une étape, tels que l'aperçu les lit. */
function fieldsOfRow(row: Partial<StepRow>): Partial<Ceremony> {
  const out: Partial<Ceremony> = {};
  if (row.type !== undefined) out.type = row.type;
  if (row.label !== undefined) out.label = row.label;
  if (row.name !== undefined) out.name = row.name;
  if (row.date !== undefined) out.date = row.date ?? "";
  if (row.time_start !== undefined) out.timeStart = row.time_start;
  if (row.time_end !== undefined) out.timeEnd = row.time_end ?? undefined;
  if (row.venue !== undefined) out.venue = row.venue;
  if (row.maps_url !== undefined) out.mapsUrl = row.maps_url ?? undefined;
  if (row.color) out.color = row.color;
  if (row.program !== undefined) out.program = row.program;
  return out;
}

function asProgram(v: unknown): ProgramItem[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => ({
      id: typeof x.id === "string" ? x.id : newId(),
      time: typeof x.time === "string" ? x.time : "",
      title: typeof x.title === "string" ? x.title : "",
      description: typeof x.description === "string" ? x.description : undefined,
      location: typeof x.location === "string" ? x.location : undefined,
      mapsUrl: typeof x.mapsUrl === "string" ? x.mapsUrl : undefined,
    }));
}

/** Ce qu'une écriture réussie a changé, pour mettre l'aperçu à jour sans tout relire. */
export interface StepChange {
  /** L'étape ajoutée (complète) ou modifiée (seulement ce qui a changé). */
  step?: Partial<Ceremony> & { id: string };
  removedId?: string;
  /** La date principale de la page, si l'écriture a pu la déplacer. */
  eventDate?: string | null;
  /** La date limite de réponse, quand elle a suivi la date principale. */
  rsvpDeadline?: string | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  /** Étape modifiée ; absente pour un ajout. */
  initial:
    | (Pick<EditorCeremony, "id" | "type" | "label" | "name" | "date" | "timeStart" | "venue"> & {
        timeEnd?: string | null;
        mapsUrl?: string | null;
        program?: unknown;
      })
    | null;
  eventId: string;
  family: EventFamily;
  defaultDate: string;
  nextSortOrder: number;
  isPublished: boolean;
  /** Attendu avant toute écriture : un autre enregistrement du programme est en cours. */
  beforeWrite?: () => Promise<void>;
  /** Appelé après une écriture réussie. */
  onSaved: (change: StepChange) => void | Promise<void>;
}

export function StepSheet(props: Props) {
  // Remonte le formulaire à chaque ouverture : le brouillon repart de l'étape choisie.
  if (!props.open) return null;
  return <StepSheetInner key={props.initial?.id ?? "new"} {...props} />;
}

function StepSheetInner({
  onClose,
  initial,
  eventId,
  family,
  defaultDate,
  nextSortOrder,
  isPublished,
  beforeWrite,
  onSaved,
}: Props) {
  const kinds = kindsFor(family);
  const word = stepWord(family);

  const initialKind = useMemo(() => {
    if (!initial) return "";
    const byLabel = kinds.find((k) => k.type === initial.type && k.label === initial.label);
    const byType = kinds.find((k) => k.type === initial.type && k.key === initial.type);
    return (byLabel ?? byType ?? kinds[kinds.length - 1]).key;
  }, [initial, kinds]);

  const baseline = useRef<Draft>({
    kind: initialKind,
    name: initial?.name ?? "",
    // La date proposée ne sert qu'à un ajout : une étape sans date le montre.
    date: initial ? (initial.date ?? "") : defaultDate,
    timeStart: initial?.timeStart ?? "",
    timeEnd: initial?.timeEnd ?? "",
    venue: initial?.venue ?? "",
    mapsUrl: initial?.mapsUrl ?? "",
    program: asProgram(initial?.program),
  });
  const [d, setD] = useState<Draft>(baseline.current);
  const [nameTouched, setNameTouched] = useState(!!initial);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const patch = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const dirty = JSON.stringify(d) !== JSON.stringify(baseline.current);
  const kind = kinds.find((k) => k.key === d.kind) ?? null;
  const canSave = !!kind && d.name.trim().length > 0 && !saving && (dirty || !initial);

  const pickKind = (k: Kind) => {
    setD((x) => ({ ...x, kind: k.key, name: nameTouched && x.name.trim() ? x.name : k.name }));
  };

  const close = () => {
    if (dirty && !saving) setConfirmDiscard(true);
    else onClose();
  };

  const save = async () => {
    if (!canSave || !kind) return;
    setSaving(true);
    // Le déroulé suit l'heure ; les temps forts sans heure restent à la fin, dans leur ordre.
    const program = d.program
      .map((it) => ({ ...it, time: it.time.trim(), title: it.title.trim() }))
      .filter((it) => it.title.length > 0)
      .sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
    const row: StepRow = {
      type: kind.type,
      label: kind.label,
      name: d.name.trim(),
      date: d.date || null,
      time_start: d.timeStart,
      time_end: d.timeEnd || null,
      venue: d.venue.trim(),
      maps_url: d.mapsUrl.trim() || null,
      color: ceremonyMeta[kind.type]?.color ?? null,
      program,
    };
    let change: StepChange;
    try {
      await beforeWrite?.();
      if (initial) {
        // Seulement ce qui a changé ici : la date ou le lieu réglés entre-temps
        // dans l'éditeur ne sont pas remis à leur ancienne valeur.
        const was = baseline.current;
        const changed: Record<keyof typeof row, boolean> = {
          type: d.kind !== was.kind,
          label: d.kind !== was.kind,
          color: d.kind !== was.kind,
          name: d.name !== was.name,
          date: d.date !== was.date,
          time_start: d.timeStart !== was.timeStart,
          time_end: d.timeEnd !== was.timeEnd,
          venue: d.venue !== was.venue,
          maps_url: d.mapsUrl !== was.mapsUrl,
          program: JSON.stringify(d.program) !== JSON.stringify(was.program),
        };
        const patch = Object.fromEntries(
          Object.entries(row).filter(([k]) => changed[k as keyof typeof row]),
        ) as Partial<typeof row>;
        const res = await saveOwnCeremony({ data: { ceremonyId: initial.id, patch } });
        if (!res?.ok) throw new Error("not-saved");
        change = {
          step: { id: initial.id, ...fieldsOfRow(patch) },
          eventDate: res.eventDate,
          rsvpDeadline: res.rsvpDeadline,
        };
      } else {
        const publicSlug = slugify(d.name) || newId();
        const res = await createOwnCeremonyFn({
          data: {
            eventId,
            row: {
              ...row,
              status: "publiée",
              public_slug: publicSlug,
              sort_order: nextSortOrder,
            },
          },
        });
        if (!res?.ceremony) throw new Error("not-saved");
        change = {
          step: {
            id: String(res.ceremony.id),
            ...fieldsOfRow(row),
            status: "publiée",
            publicSlug,
            sortOrder: nextSortOrder,
          },
          eventDate: res.eventDate,
          rsvpDeadline: res.rsvpDeadline,
        };
      }
      await onSaved(change);
      toast.success(initial ? "Modifications enregistrées" : `${capitalize(word.one)} ajoutée`);
      onClose();
    } catch (e) {
      console.error("[programme] save", e);
      toast.error("L'enregistrement n'a pas abouti. Vérifiez votre connexion puis réessayez.");
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!initial) return;
    setSaving(true);
    try {
      await beforeWrite?.();
      const res = await deleteOwnCeremonyFn({ data: { ceremonyId: initial.id } });
      if (!res?.ok) throw new Error("not-deleted");
      await onSaved({ removedId: initial.id });
      toast.success(`${capitalize(word.one)} supprimée`);
      onClose();
    } catch (e) {
      console.error("[programme] delete", e);
      toast.error("La suppression n'a pas abouti. Réessayez.");
      setSaving(false);
    }
  };

  const updateItem = (id: string, p: Partial<ProgramItem>) =>
    patch({ program: d.program.map((it) => (it.id === id ? { ...it, ...p } : it)) });

  return (
    <>
      <ConfirmDialog
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        title="Abandonner les modifications ?"
        description="Ce que vous avez saisi ne sera pas enregistré."
        confirmLabel="Abandonner"
        cancelLabel="Continuer"
        destructive
        onConfirm={onClose}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Supprimer cette ${word.one} ?`}
        description={
          (isPublished ? "Elle disparaîtra aussi de votre page en ligne. " : "") +
          "Les réponses des invités pour cette " +
          word.one +
          " seront retirées. Cette action est définitive."
        }
        confirmLabel="Supprimer"
        destructive
        onConfirm={() => void remove()}
      />
      <BottomSheet
        open
        onOpenChange={(o) => !o && close()}
        title={initial ? `Modifier la ${word.one}` : `Nouvelle ${word.one}`}
        hideAction
        footer={
          <>
            {initial ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={saving}
                aria-label={`Supprimer cette ${word.one}`}
                className="grid size-12 shrink-0 place-items-center rounded-pilule border-[1.5px] border-v3-border-soft text-[#B3261E] transition active:scale-95 disabled:opacity-40"
              >
                <Trash2 size={19} strokeWidth={1.9} />
              </button>
            ) : null}
            <button type="button" onClick={close} className={cn(v3Secondary, "flex-1")}>
              Annuler
            </button>
            <button
              type="button"
              onClick={() => void save()}
              disabled={!canSave}
              className={cn(v3Primary, "flex-[1.4]")}
            >
              {saving ? "Enregistrement…" : initial ? "Enregistrer" : "Ajouter"}
            </button>
          </>
        }
      >
        <div className="space-y-5 pb-2">
          <div>
            <p className="mb-2 text-[13px] font-bold">Type</p>
            <div className="flex flex-wrap gap-2">
              {kinds.map((k) => (
                <Chip key={k.key} active={d.kind === k.key} onClick={() => pickKind(k)}>
                  {k.label}
                </Chip>
              ))}
            </div>
          </div>

          <V3Field label="Nom affiché" htmlFor="step-name">
            <input
              id="step-name"
              value={d.name}
              maxLength={120}
              onChange={(e) => {
                setNameTouched(true);
                patch({ name: e.target.value });
              }}
              placeholder={family === "mariage" ? "Ex. Mariage civil" : "Ex. Accueil des invités"}
              className={v3Input}
            />
          </V3Field>

          <V3Field label="Date" htmlFor="step-date">
            <input
              id="step-date"
              type="date"
              value={d.date}
              onChange={(e) => patch({ date: e.target.value })}
              className={v3Input}
            />
          </V3Field>

          <div className="grid grid-cols-2 gap-2.5">
            <V3Field label="Début" htmlFor="step-start">
              <input
                id="step-start"
                type="time"
                value={d.timeStart}
                onChange={(e) => patch({ timeStart: e.target.value })}
                className={v3Input}
              />
            </V3Field>
            <V3Field
              label="Fin"
              htmlFor="step-end"
              aside={<span className="text-[12px] font-semibold text-v3-muted">facultatif</span>}
            >
              <input
                id="step-end"
                type="time"
                value={d.timeEnd}
                onChange={(e) => patch({ timeEnd: e.target.value })}
                className={v3Input}
              />
            </V3Field>
          </div>

          <V3Field label="Lieu" htmlFor="step-venue">
            <input
              id="step-venue"
              value={d.venue}
              maxLength={160}
              onChange={(e) => patch({ venue: e.target.value })}
              placeholder="Ex. Mairie de Cocody"
              className={v3Input}
            />
          </V3Field>

          <V3Field
            label="Lien Google Maps"
            htmlFor="step-maps"
            aside={<span className="text-[12px] font-semibold text-v3-muted">facultatif</span>}
            hint="Sans lien, l'itinéraire est calculé à partir du lieu."
          >
            <input
              id="step-maps"
              type="url"
              inputMode="url"
              value={d.mapsUrl}
              onChange={(e) => patch({ mapsUrl: e.target.value })}
              placeholder="https://maps.app.goo.gl/…"
              className={v3Input}
            />
          </V3Field>

          <div className="rounded-[20px] border border-v3-border bg-v3-bg/60 p-3.5">
            <div className="mb-2.5 flex items-baseline justify-between gap-3 px-0.5">
              <p className="text-[13px] font-bold">
                Déroulé
                {d.program.length > 0 ? (
                  <span className="text-v3-muted"> · {d.program.length}</span>
                ) : null}
              </p>
              <span className="text-[12px] font-semibold text-v3-muted">
                classé par heure, facultatif
              </span>
            </div>
            {d.program.length > 0 ? (
              <ul className="mb-2.5 space-y-2">
                {d.program.map((it) => (
                  <li key={it.id} className="flex items-center gap-1.5">
                    <input
                      type="time"
                      aria-label="Heure"
                      value={it.time}
                      onChange={(e) => updateItem(it.id, { time: e.target.value })}
                      className={cn(v3Input, "w-[112px] shrink-0 px-3 text-[15px]")}
                    />
                    <input
                      aria-label="Temps fort"
                      value={it.title}
                      maxLength={120}
                      onChange={(e) => updateItem(it.id, { title: e.target.value })}
                      placeholder="Ex. Discours"
                      className={cn(v3Input, "min-w-0 flex-1 px-3 text-[15px]")}
                    />
                    <button
                      type="button"
                      aria-label="Retirer ce temps fort"
                      onClick={() => patch({ program: d.program.filter((x) => x.id !== it.id) })}
                      className="grid size-11 shrink-0 place-items-center rounded-pilule text-v3-muted transition hover:text-[#B3261E] active:scale-95"
                    >
                      <X size={18} strokeWidth={2} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            <button
              type="button"
              onClick={() =>
                patch({ program: [...d.program, { id: newId(), time: "", title: "" }] })
              }
              className="flex h-11 w-full items-center justify-center gap-2 rounded-pilule border-[1.5px] border-dashed border-v3-hover bg-white text-[14px] font-bold transition active:scale-[0.99]"
            >
              <Plus size={17} strokeWidth={2.2} />
              Ajouter un temps fort
            </button>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
