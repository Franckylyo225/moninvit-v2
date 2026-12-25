import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { toast } from "sonner";
import { mainCeremony } from "@/lib/page-model";
import { useWedding } from "@/lib/wedding-store";
import { ceremonyMeta } from "@/lib/ceremony-meta";
import {
  onboardingNextDestination,
  onboardingStepAfter,
  onboardingStepNumber,
  onboardingStepTitle,
  ONBOARDING_STEPS,
} from "@/lib/onboarding-steps";
import {
  InkButton,
  WizardDock,
  WizardTitle,
  WizardTop,
  isWizardFamily,
  wizardQuery,
  type WizardFamily,
} from "@/components/onboarding/wizard-ui";
import { cn } from "@/lib/utils";

const STEP = "/onboarding/dates";

export const Route = createFileRoute("/onboarding/dates")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Quand et où ?") }] }),
  component: StepDates,
});

const TIMES = ["10:00", "12:00", "15:00", "18:00", "20:00"];
const WEEKDAYS = ["L", "M", "M", "J", "V", "S", "D"];

/** Le nom de la première étape du programme, créée si l'événement n'en a aucune. */
const FIRST_STEP_NAME: Record<WizardFamily, string> = {
  mariage: "Cérémonie",
  anniversaire: "La fête",
  bapteme: "Le baptême",
  entreprise: "L'événement",
  autres: "La soirée",
  hommage: "La cérémonie",
};

const LEAD: Record<WizardFamily, string> = {
  mariage: "La date principale. Dot, mairie ou réception s'ajoutent ensuite dans le programme.",
  anniversaire: "La date de la fête. Les autres moments s'ajoutent ensuite dans le programme.",
  bapteme: "La date principale. La messe ou la réception s'ajoutent ensuite dans le programme.",
  entreprise: "La date principale. Les autres temps forts s'ajoutent ensuite dans le programme.",
  autres: "La date principale. Les autres moments s'ajoutent ensuite dans le programme.",
  hommage: "La date principale. Les autres moments s'ajoutent ensuite dans le programme.",
};

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function parseIso(v: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function addDays(v: string, days: number): string {
  const d = parseIso(v);
  if (!d) return "";
  d.setDate(d.getDate() + days);
  return iso(d);
}

const hourLabel = (t: string) => {
  const [h, m] = t.split(":");
  return m === "00" ? `${Number(h)} h` : `${Number(h)} h ${m}`;
};

/** La date principale, l'heure et le lieu (maquette V3.04). */
function StepDates() {
  const {
    eventId,
    couple,
    ceremonies,
    updateCouple,
    addCeremony,
    updateCeremony,
    setOnboardingStep,
  } = useWedding();
  const navigate = useNavigate();
  const wizard = useQuery({ ...wizardQuery(eventId ?? ""), enabled: !!eventId });
  const family: WizardFamily = isWizardFamily(wizard.data?.family) ? wizard.data.family : "mariage";
  // L'étape du jour principal : une dot la veille garde sa date.
  const first = mainCeremony(couple, ceremonies);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    return d;
  }, []);
  const [date, setDate] = useState(couple.eventDate ?? "");
  const [time, setTime] = useState(first?.timeStart ?? "");
  const [venue, setVenue] = useState(first?.venue ?? "");
  const [month, setMonth] = useState(() => {
    const d = parseIso(couple.eventDate ?? "") ?? today;
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [saving, setSaving] = useState(false);

  const monthLabel = month.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const isCurrentMonth =
    month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();
  const lead = (month.getDay() + 6) % 7; // lundi en premier
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();

  const picked = parseIso(date);
  const until = picked ? Math.round((picked.getTime() - today.getTime()) / 86_400_000) : null;
  const summary = picked
    ? `${picked.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}${
        until === 0
          ? " · aujourd'hui"
          : until === 1
            ? " · demain"
            : until && until > 1
              ? ` · dans ${until} jours`
              : ""
      }`
    : null;

  const save = async (withDate: boolean) => {
    if (saving) return;
    setSaving(true);
    try {
      const d = withDate ? date : "";
      await updateCouple({
        eventDate: d,
        rsvpDeadline: d ? couple.rsvpDeadline || addDays(d, -30) : couple.rsvpDeadline,
      });
      const v = venue.trim();
      if (first) {
        await updateCeremony(first.id, { date: d, timeStart: time, venue: v });
      } else if (time || v || (d && ceremonies.length === 0)) {
        await addCeremony({
          type: "autre",
          label: FIRST_STEP_NAME[family],
          name: FIRST_STEP_NAME[family],
          date: d,
          timeStart: time,
          venue: v,
          color: ceremonyMeta.autre.color,
          status: "publiée",
        });
      }
      await setOnboardingStep(onboardingStepAfter(STEP));
      navigate({ to: onboardingNextDestination(STEP) });
    } catch {
      setSaving(false);
      toast.error("La date n'a pas pu être enregistrée. Réessayez dans un instant.");
    }
  };

  const prevIndex = ONBOARDING_STEPS.indexOf(STEP) - 1;

  return (
    <>
      <WizardTop step={onboardingStepNumber(STEP)} back={ONBOARDING_STEPS[prevIndex] ?? null} />
      <WizardTitle title="Quand et où ?" lead={LEAD[family]} />

      <div className="mt-[18px] rounded-[24px] border border-v3-border bg-white px-3.5 pt-4 pb-3">
        <div className="flex items-center justify-between px-1 pb-2.5">
          <button
            type="button"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
            disabled={isCurrentMonth}
            aria-label="Mois précédent"
            className="grid size-11 place-items-center rounded-full border border-v3-border bg-white disabled:opacity-35"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <b className="text-[16px] first-letter:uppercase" aria-live="polite">
            {monthLabel}
          </b>
          <button
            type="button"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
            aria-label="Mois suivant"
            className="grid size-11 place-items-center rounded-full border border-v3-border bg-white"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((w, i) => (
            <span
              key={i}
              className="py-1 text-[11.5px] font-bold text-v3-muted-light"
              aria-hidden="true"
            >
              {w}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={`v${i}`} aria-hidden="true" />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const d = new Date(month.getFullYear(), month.getMonth(), i + 1, 12);
            const value = iso(d);
            const past = d < today;
            const on = value === date;
            return (
              <button
                key={value}
                type="button"
                disabled={past}
                onClick={() => setDate(value)}
                aria-pressed={on}
                aria-label={d.toLocaleDateString("fr-FR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
                className={cn(
                  "h-11 rounded-full text-[14px] font-semibold transition disabled:text-v3-border-soft",
                  on ? "bg-v3-ink text-white" : "hover:bg-v3-bg",
                )}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="-mx-5 mt-3.5 flex gap-2 overflow-x-auto px-5" role="group" aria-label="Heure">
        {TIMES.map((t) => {
          const on = time === t;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={on}
              onClick={() => setTime(on ? "" : t)}
              className={cn(
                "flex h-11 shrink-0 items-center rounded-pilule border px-4 text-[14px] font-semibold",
                on ? "border-v3-ink bg-v3-ink text-white" : "border-v3-border-soft bg-white",
              )}
            >
              {hourLabel(t)}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-2 pb-4">
        <label htmlFor="lieu" className="text-[13px] font-bold text-[#4A423E]">
          Lieu
        </label>
        <div className="relative">
          <MapPin
            size={20}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-framboise-500"
            aria-hidden="true"
          />
          <input
            id="lieu"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            maxLength={120}
            placeholder="Salle, église, quartier…"
            autoComplete="off"
            className="h-[58px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white pr-[18px] pl-12 text-[17px] font-semibold outline-none placeholder:font-medium placeholder:text-v3-muted-light focus:border-v3-ink"
          />
        </div>
      </div>

      <WizardDock>
        {summary ? (
          <p className="mb-2.5 flex items-center justify-center gap-1.5 text-[13px] font-semibold text-v3-muted first-letter:uppercase">
            <CalendarDays size={15} aria-hidden="true" />
            <span className="first-letter:uppercase">{summary}</span>
          </p>
        ) : null}
        <InkButton onClick={() => void save(true)} busy={saving} disabled={!picked}>
          Continuer
        </InkButton>
        {!picked ? (
          <button
            type="button"
            onClick={() => void save(false)}
            disabled={saving}
            className="mt-1.5 flex h-11 w-full items-center justify-center text-[14.5px] font-bold text-v3-muted"
          >
            Je n'ai pas encore la date
          </button>
        ) : null}
      </WizardDock>
    </>
  );
}
