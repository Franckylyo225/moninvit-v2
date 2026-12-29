import { randomId } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { useAutosaveContext } from "@/lib/autosave-context";
import { ceremonyMeta } from "@/lib/ceremony-meta";
import { followedRsvpDeadline } from "@/lib/creation-fields";
import { createOwnCeremonyFn, saveOwnCeremony, saveOwnWedding } from "@/lib/dashboard.functions";
import { familyCopy } from "@/lib/family-copy";
import { followMainDateInList, mainCeremony, mainDate, pageProgramme } from "@/lib/page-model";
import {
  ceremonyTimeStart,
  ceremonyVenue,
  slugify,
  useWedding,
  type Ceremony,
} from "@/lib/wedding-store";

const input =
  "h-[50px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 text-[16px] outline-none focus:border-v3-ink";
const labelCls = "mb-2 block text-[13px] font-bold text-[#4A423E]";

const shortDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
};

interface PageState {
  eventDate: string;
  rsvpDeadline: string;
  ceremonies: Ceremony[];
}
/** Un changement, rejouable sur n'importe quel état de la page. */
type Change = (s: PageState) => PageState;
type StepDraft = Record<"timeStart" | "venue" | "mapsUrl", string>;

const setMainDate =
  (next: string): Change =>
  (s) => ({
    eventDate: next,
    // Même calcul que le serveur à l'enregistrement.
    rsvpDeadline: followedRsvpDeadline(
      { deadline: s.rsvpDeadline, saved: s.eventDate, shown: mainDate(s, s.ceremonies) },
      next,
      new Date().toISOString().slice(0, 10),
    ),
    ceremonies: followMainDateInList(s.ceremonies, mainDate(s, s.ceremonies), next),
  });
const patchStep =
  (id: string, patch: Partial<Ceremony>): Change =>
  (s) => ({ ...s, ceremonies: s.ceremonies.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
const fieldsOf = (c: Ceremony | undefined): StepDraft => ({
  timeStart: c ? ceremonyTimeStart(c).slice(0, 5) : "",
  venue: c ? ceremonyVenue(c) : "",
  mapsUrl: c?.mapsUrl ?? "",
});

/** Ce que la fenêtre retient tant que l'éditeur est ouvert, même refermée. */
interface Session {
  /** Le dernier état confirmé par le serveur ; `null` quand rien n'est en cours. */
  confirmed: PageState | null;
  /** Les changements envoyés, sans réponse. */
  sending: Change[];
  /** Requêtes pas encore terminées, y compris celles d'avant un abandon. */
  inflight: number;
  dateDraft: string | null;
  stepDraft: Partial<StepDraft>;
  /** L'étape réglée ici, fixée à l'ouverture : changer l'heure peut changer l'ordre. */
  target: string | null;
  /** L'étape en cours de création : une nouvelle saisie la complète, sans en créer une autre. */
  creating: string | null;
  /** Les envois partent l'un après l'autre (une étape est créée avant d'être modifiée). */
  chain: Promise<void>;
  /** Met l'aperçu et les champs à jour après une réponse. */
  refresh: () => void;
}
const newSession = (): Session => ({
  confirmed: null,
  sending: [],
  inflight: 0,
  dateDraft: null,
  stepDraft: {},
  target: null,
  creating: null,
  chain: Promise.resolve(),
  refresh: () => {},
});

/**
 * Attend que « Date, heure et lieu » ait fini d'enregistrer : les deux fenêtres
 * modifient les mêmes étapes, et une réponse tardive remettrait l'ancienne liste.
 */
export function useMainDateIdle() {
  const { session } = useAutosaveContext();
  return () => session("main-date", newSession).chain;
}

/** Une date complète et plausible (pas l'an 0202 d'une saisie en cours). */
const isRealDate = (v: string) => /^2[01]\d{2}-\d{2}-\d{2}$/.test(v) && v <= "2100-12-31";

/**
 * « Date, heure et lieu » : la date principale de la page, et l'heure et le
 * lieu de l'étape principale du programme (voir `page-model`). Changer la date
 * déplace les étapes de ce jour-là ; les autres gardent la leur.
 */
export function MainDateSheet({
  open,
  onOpenChange,
  family,
  onOpenProgramme,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  family: string;
  onOpenProgramme: () => void;
}) {
  const { couple, ceremonies, eventId, previewCeremonies, previewCouple, refreshActiveWedding } =
    useWedding();
  const { persistCouple, track, beginOp, registerDraft, session, isShown } = useAutosaveContext();
  const copy = familyCopy(family);
  const day = mainDate(couple, ceremonies);

  /* ---- L'aperçu = le dernier état confirmé par le serveur, puis les envois en
     cours, puis la saisie. Recalculé à chaque réponse : un échec ne retire que
     son propre changement. */

  const [s] = useState(() => session("main-date", newSession));

  const saved = (): PageState => ({
    eventDate: couple.eventDate,
    rsvpDeadline: (couple.rsvpDeadline ?? "").slice(0, 10),
    ceremonies,
  });
  const begin = () => {
    s.confirmed ??= saved();
  };
  const current = (withDrafts = true): PageState => {
    let p = s.confirmed ?? saved();
    for (const change of s.sending) p = change(p);
    if (!withDrafts) return p;
    if (s.dateDraft && isRealDate(s.dateDraft)) p = setMainDate(s.dateDraft)(p);
    if (s.target) p = patchStep(s.target, s.stepDraft)(p);
    return p;
  };
  const show = () => {
    const p = current();
    previewCouple({ eventDate: p.eventDate, rsvpDeadline: p.rsvpDeadline });
    previewCeremonies(() => p.ceremonies);
  };
  const settle = () => {
    const idle = s.inflight === 0 && s.dateDraft === null && Object.keys(s.stepDraft).length === 0;
    if (idle) s.confirmed = null;
    if (s.inflight === 0) s.creating = null;
  };

  const [dateInput, setDateInput] = useState(day);
  const [step, setStep] = useState<StepDraft>(fieldsOf(undefined));
  const [stepName, setStepName] = useState("");
  const [hasMaps, setHasMaps] = useState(false);

  /** Remplit les champs à partir de l'état affiché ; une saisie en cours reste. */
  const load = (pickStep: boolean) => {
    const p = current();
    if (s.dateDraft === null) setDateInput(mainDate(p, p.ceremonies));
    // L'étape visée n'existe pas (sa création a échoué) : on en vise une vraie.
    const missing = s.target !== null && !p.ceremonies.some((c) => c.id === s.target);
    if (pickStep || missing) s.target = mainCeremony(p, p.ceremonies)?.id ?? null;
    const c = p.ceremonies.find((x) => x.id === s.target);
    setStep({ ...fieldsOf(c), ...s.stepDraft });
    setStepName(c?.name || c?.label || "");
    // Un lien vidé garde son champ tant que la fenêtre reste ouverte.
    setHasMaps((had) => !!c?.mapsUrl || (had && !pickStep && !missing));
  };

  /* ---- Envois. */

  // Toujours la version du dernier affichage, même pour une réponse tardive.
  s.refresh = () => {
    if (!isShown()) return;
    show();
    // Les champs suivent la réponse ; une saisie en cours reste.
    load(s.target === null);
  };
  const send = (what: string, change: Change, request: () => Promise<boolean>) => {
    s.sending.push(change);
    s.inflight += 1;
    const alive = beginOp();
    const run = s.chain.then(async () => {
      // « Quitter sans enregistrer » entre-temps : rien ne part.
      if (!alive()) return false;
      if (!(await request())) throw new Error(`${what} : non enregistré`);
      return true;
    });
    const done = (saved: boolean, failed: boolean) => {
      s.inflight -= 1;
      s.sending = s.sending.filter((c) => c !== change);
      // Enregistré, même après un abandon : le serveur l'a, l'aperçu aussi.
      // Une modification plus récente reste par-dessus.
      if (saved && s.confirmed) s.confirmed = change(s.confirmed);
      if (failed && alive()) {
        toast.error(`${what} : l'enregistrement n'a pas abouti. L'ancienne valeur est revenue.`);
      }
      s.refresh();
      // L'éditeur est déjà fermé : l'événement en mémoire est relu.
      if (saved && !isShown()) refreshActiveWedding();
      settle();
    };
    s.chain = run.then(
      (saved) => done(saved, false),
      () => done(false, true),
    );
    // Un échec est aussi signalé à la sortie de l'éditeur (voir `track`).
    void track(run).catch(() => undefined);
  };

  /* ---- Date : un seul envoi, quand le champ est quitté. Le sélecteur d'un
     téléphone passe par plusieurs dates ; les suivre une à une entraînerait
     les étapes prévues ces jours-là. */

  const onDateInput = (next: string) => {
    begin();
    setDateInput(next);
    s.dateDraft = next;
    show();
  };

  const commitDate = () => {
    const next = s.dateDraft;
    if (next === null || !eventId) return;
    s.dateDraft = null;
    const before = current(false);
    const shownDay = mainDate(before, before.ceremonies);
    const manyDated = before.ceremonies.filter((c) => c.date).length > 1;
    if (next === shownDay || (next === "" ? manyDated : !isRealDate(next))) {
      if (next !== shownDay) {
        toast.error(
          next === ""
            ? "Plusieurs étapes ont déjà une date. Pour retirer la date, videz-les dans le programme."
            : "Cette date n'est pas valable. L'ancienne date est gardée.",
        );
      }
      show();
      load(false);
      settle();
      return;
    }
    send(copy.dateLabel, setMainDate(next), async () => {
      const res = await saveOwnWedding({ data: { eventId, patch: { event_date: next || null } } });
      return !!res?.ok;
    });
    show();
    // Aucune étape réglée jusque-là : il y en a peut-être une ce nouveau jour.
    load(s.target === null);
  };

  /* ---- Heure, lieu et lien Maps de l'étape. */

  const onStepInput = (key: keyof StepDraft, value: string) => {
    begin();
    setStep((d) => ({ ...d, [key]: value }));
    s.stepDraft = { ...s.stepDraft, [key]: value };
    show();
  };

  const commitStep = () => {
    const draft = s.stepDraft;
    if (Object.keys(draft).length === 0 || !eventId) return;
    s.stepDraft = {};
    const id = s.target;

    if (id) {
      const patch: Record<string, string | null> = {};
      if (draft.timeStart !== undefined) patch.time_start = draft.timeStart;
      if (draft.venue !== undefined) patch.venue = draft.venue.trim();
      if (draft.mapsUrl !== undefined) patch.maps_url = draft.mapsUrl.trim() || null;
      send("Heure et lieu", patchStep(id, draft), async () => {
        const res = await saveOwnCeremony({ data: { ceremonyId: id, patch } });
        return !!res?.ok;
      });
      show();
      return;
    }

    // Aucune étape ce jour-là : on crée la première, comme le parcours de création.
    const timeStart = draft.timeStart ?? "";
    const venue = (draft.venue ?? "").trim();
    if (!timeStart && !venue) {
      settle();
      return;
    }
    // Une création sans réponse (abandonnée puis reprise) garde son identité : si
    // elle aboutit, on complète cette étape au lieu d'en ajouter une seconde.
    const newId = s.creating ?? randomId();
    s.creating = newId;
    const exists = (p: PageState) => p.ceremonies.some((c) => c.id === newId);
    const patch = {
      ...(draft.timeStart !== undefined ? { time_start: timeStart } : {}),
      ...(draft.venue !== undefined ? { venue } : {}),
    };
    const create = (date: string): Ceremony => ({
      id: newId,
      type: "autre",
      label: copy.firstStep,
      name: copy.firstStep,
      date,
      timeStart,
      venue,
      color: ceremonyMeta.autre.color,
      status: "publiée",
      publicSlug: slugify(copy.firstStep) || newId.slice(0, 6),
    });
    s.target = newId;
    setStepName(copy.firstStep);
    send(
      "Heure et lieu",
      (p) =>
        exists(p)
          ? patchStep(newId, draft)(p)
          : {
              ...p,
              ceremonies: [
                ...p.ceremonies,
                { ...create(mainDate(p, p.ceremonies)), sortOrder: p.ceremonies.length },
              ],
            },
      async () => {
        // Les envois précédents ont répondu : la date confirmée est la bonne.
        const now = s.confirmed ?? saved();
        if (exists(now)) {
          const done = await saveOwnCeremony({ data: { ceremonyId: newId, patch } });
          return !!done?.ok;
        }
        const c = create(mainDate(now, now.ceremonies));
        const res = await createOwnCeremonyFn({
          data: {
            eventId,
            row: {
              id: c.id,
              type: c.type,
              label: c.label,
              name: c.name,
              date: c.date || null,
              time_start: c.timeStart,
              venue: c.venue,
              color: c.color,
              status: c.status,
              public_slug: c.publicSlug,
              sort_order: now.ceremonies.length,
            },
          },
        });
        return !!res?.ceremony;
      },
    );
    show();
  };

  // Champ encore actif quand on ferme la fenêtre ou quitte l'éditeur : la
  // saisie est enregistrée quand même.
  const commitAll = useRef(() => {});
  commitAll.current = () => {
    commitDate();
    commitStep();
  };
  // « Quitter sans enregistrer » : l'aperçu revient à la version du serveur.
  const dropAll = useRef(() => {});
  dropAll.current = () => {
    if (s.confirmed === null) return;
    s.sending = [];
    s.dateDraft = null;
    s.stepDraft = {};
    show();
    load(false);
    settle();
  };
  useEffect(() => {
    const forget = registerDraft({
      commit: () => commitAll.current(),
      discard: () => dropAll.current(),
    });
    return () => {
      // Saisi pendant que la page suivante se charge : enregistré aussi.
      commitAll.current();
      forget();
    };
  }, [registerDraft]);

  // Les champs reprennent les valeurs de la page à chaque ouverture.
  useEffect(() => {
    if (open) load(true);
    else commitAll.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const others = pageProgramme(ceremonies).filter((c) => c.date && c.date.slice(0, 10) !== day);

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Date, heure et lieu">
      <div className="space-y-4">
        <div>
          <label htmlFor="main-date" className={labelCls}>
            {copy.dateLabel}
          </label>
          <input
            id="main-date"
            type="date"
            min="2000-01-01"
            max="2100-12-31"
            value={dateInput}
            onChange={(e) => onDateInput(e.target.value)}
            onBlur={commitDate}
            className={input}
          />
          {couple.rsvpEnabled !== false && couple.rsvpDeadline && (
            <p className="mt-2 text-[12.5px] leading-snug font-semibold text-v3-muted">
              Réponses des invités attendues avant le {shortDay(couple.rsvpDeadline.slice(0, 10))}.
            </p>
          )}
        </div>

        <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,10fr)] gap-3">
          <div>
            <label htmlFor="main-time" className={labelCls}>
              Heure
            </label>
            <input
              id="main-time"
              type="time"
              value={step.timeStart}
              onChange={(e) => onStepInput("timeStart", e.target.value)}
              onBlur={commitStep}
              className={input}
            />
          </div>
          <div>
            <label htmlFor="main-city" className={labelCls}>
              Ville
            </label>
            <input
              id="main-city"
              type="text"
              value={couple.city}
              onChange={(e) => persistCouple({ city: e.target.value })}
              className={input}
            />
          </div>
        </div>

        <div>
          <label htmlFor="main-venue" className={labelCls}>
            Lieu
          </label>
          <input
            id="main-venue"
            type="text"
            value={step.venue}
            placeholder="Nom de la salle, de l'église, du jardin…"
            onChange={(e) => onStepInput("venue", e.target.value)}
            onBlur={commitStep}
            className={input}
          />
          {stepName && (
            <p className="mt-2 text-[12.5px] leading-snug font-semibold text-v3-muted">
              L'heure et le lieu sont ceux de l'étape « {stepName} » du programme.
            </p>
          )}
        </div>

        {/* Un lien enregistré continue de mener à l'ancien lieu : on le montre. */}
        {hasMaps && (
          <div>
            <label htmlFor="main-maps" className={labelCls}>
              Lien Google Maps
            </label>
            <input
              id="main-maps"
              type="url"
              value={step.mapsUrl}
              onChange={(e) => onStepInput("mapsUrl", e.target.value)}
              onBlur={commitStep}
              className={input}
            />
            <p className="mt-2 text-[12.5px] leading-snug font-semibold text-v3-muted">
              Si le lieu change, changez aussi ce lien, ou videz-le.
            </p>
          </div>
        )}

        {others.length > 0 && (
          <p className="flex items-start gap-2.5 rounded-[16px] bg-v3-bg px-4 py-3 text-[13px] leading-snug font-semibold text-v3-muted">
            <CalendarDays className="mt-0.5 size-4 shrink-0" />
            <span>
              {others.length > 1 ? "Ces étapes gardent leur date" : "Cette étape garde sa date"} :{" "}
              {others
                .slice(0, 3)
                .map((c) => `${c.name || c.label} (${shortDay(c.date.slice(0, 10))})`)
                .join(", ")}
              {others.length > 3 ? "…" : ""}.
            </span>
          </p>
        )}

        <button
          type="button"
          onClick={() => {
            commitAll.current();
            onOpenProgramme();
          }}
          className="flex h-11 w-full items-center justify-center rounded-pilule border-[1.5px] border-v3-border text-[14px] font-bold"
        >
          {pageProgramme(ceremonies).length > 0
            ? "Voir tout le programme"
            : "Ajouter des étapes au programme"}
        </button>
      </div>
    </BottomSheet>
  );
}
