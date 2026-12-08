import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  CalendarClock,
  CircleCheck,
  LayoutList,
  PartyPopper,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  configProgress,
  confirmedHeadcount,
  daysUntil,
  formatFrenchDate,
  isPastEvent,
  useWedding,
} from "@/lib/wedding-store";
import { useAllGuests, type PublicRsvpRow } from "@/hooks/use-all-guests";
import { useCountUp } from "@/hooks/use-count-up";
import { Skeleton } from "@/components/ui/skeleton";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function confirmedThisWeek(rsvps: PublicRsvpRow[]): number {
  const since = Date.now() - WEEK_MS;
  const perGuest = new Map<string, number>();
  for (const r of rsvps) {
    if (!r.attending || new Date(r.created_at).getTime() < since) continue;
    const key = `${r.guest_name.trim().toLowerCase()}|${(r.guest_phone ?? "").trim()}`;
    perGuest.set(key, Math.max(perGuest.get(key) ?? 0, 1 + (r.companions ?? 0)));
  }
  let total = 0;
  for (const n of perGuest.values()) total += n;
  return total;
}

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return mounted;
}

export function StatusPanel({ onEditDate }: { onEditDate?: () => void }) {
  const { couple, ceremonies, events } = useWedding();
  const { allGuests, publicRsvps, loading } = useAllGuests();

  const confirmed = useMemo(() => confirmedHeadcount(allGuests), [allGuests]);
  const weekly = useMemo(() => confirmedThisWeek(publicRsvps), [publicRsvps]);
  const { done, total } = configProgress({ couple, ceremonies });
  const quota = couple.rsvpQuota && couple.rsvpQuota > 0 ? couple.rsvpQuota : null;

  return (
    <section
      aria-label="Vue d'ensemble de votre événement"
      className="rounded-carte border border-encre-100 bg-gradient-to-b from-rose-poudre/50 to-white px-3 pb-4 pt-5"
    >
      <header className="px-1 text-center">
        <p className="text-balance font-titre text-[26px] font-semibold leading-tight text-encre-900">
          {couple.partner1Name || "Prénom A"}
          <span className="mx-1 text-framboise-500">&amp;</span>
          {couple.partner2Name || "Prénom B"}
        </p>
        {couple.eventDate ? (
          <p className="mt-1.5 text-[12px] text-encre-500">
            {formatFrenchDate(couple.eventDate)}
            {couple.city ? <> · {couple.city}</> : null}
          </p>
        ) : (
          <button
            type="button"
            onClick={onEditDate}
            className="mt-1.5 text-[12px] text-encre-400 underline underline-offset-2"
          >
            Date à définir
          </button>
        )}
        {events.length > 1 ? (
          <Link
            to="/dashboard/events"
            className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-encre-400 transition hover:text-encre-900"
          >
            <LayoutList size={11} strokeWidth={1.75} />
            <span>Mes événements</span>
          </Link>
        ) : null}
      </header>

      <div className="mt-4 grid grid-cols-3 divide-x divide-encre-100 border-t border-encre-100 pt-4">
        <Countdown eventDate={couple.eventDate} />
        <Confirmations
          confirmed={confirmed}
          quota={quota}
          weekly={weekly}
          loading={loading}
          rsvpEnabled={!!couple.rsvpEnabled}
        />
        <SetupRing done={done} total={total} />
      </div>
    </section>
  );
}

function Stat({
  value,
  icon,
  label,
  extra,
}: {
  value: ReactNode;
  icon: ReactNode;
  label: string;
  extra?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center px-1.5 text-center">
      <div className="flex h-12 w-full flex-col items-center justify-center">{value}</div>
      <p className="mt-1.5 flex items-center gap-1 text-[11px] text-encre-400">
        {icon}
        {label}
      </p>
      {extra}
    </div>
  );
}

function Countdown({ eventDate }: { eventDate?: string | null }) {
  const past = isPastEvent(eventDate);
  const days = eventDate ? daysUntil(eventDate) : 0;
  const animated = useCountUp(past || !eventDate ? 0 : days);
  const icon = <CalendarClock className="size-3 shrink-0" />;

  if (eventDate && past) {
    return (
      <Stat
        value={<PartyPopper className="size-7 text-framboise-500" strokeWidth={1.75} />}
        icon={icon}
        label="grand jour passé"
      />
    );
  }
  if (eventDate && days === 0) {
    return (
      <Stat
        value={<span className="text-[17px] font-bold text-framboise-500">Aujourd'hui</span>}
        icon={icon}
        label="c'est le grand jour"
      />
    );
  }
  return (
    <Stat
      value={
        <span className="text-2xl font-bold leading-none tabular-nums text-framboise-500">
          {eventDate ? animated : "—"}
        </span>
      }
      icon={icon}
      label={days === 1 ? "jour restant" : "jours restants"}
    />
  );
}

function Confirmations({
  confirmed,
  quota,
  weekly,
  loading,
  rsvpEnabled,
}: {
  confirmed: number;
  quota: number | null;
  weekly: number;
  loading: boolean;
  rsvpEnabled: boolean;
}) {
  const animated = useCountUp(loading ? 0 : confirmed);
  const mounted = useMounted();
  const pct = quota ? Math.min(100, Math.round((confirmed / quota) * 100)) : 0;
  const icon = <Users className="size-3 shrink-0" />;
  const label = confirmed > 1 ? "confirmés" : "confirmé";

  if (loading) {
    return <Stat value={<Skeleton className="h-7 w-14" />} icon={icon} label="confirmés" />;
  }

  if (!rsvpEnabled && confirmed === 0) {
    return (
      <Stat
        value={
          <Link
            to="/dashboard/guests"
            className="text-[12px] leading-snug text-encre-400 underline underline-offset-2"
          >
            Activer les RSVP
          </Link>
        }
        icon={icon}
        label="confirmés"
      />
    );
  }

  if (quota) {
    return (
      <Stat
        value={
          <>
            <p className="whitespace-nowrap leading-none tabular-nums">
              <span className="text-2xl font-bold text-framboise-500">{animated}</span>
              <span className="ml-1 text-[12px] text-encre-400">/ {quota}</span>
            </p>
            <div
              role="progressbar"
              aria-label={`${confirmed} confirmés sur ${quota} invités`}
              aria-valuemin={0}
              aria-valuemax={quota}
              aria-valuenow={Math.min(confirmed, quota)}
              className="mt-2 h-1.5 w-full max-w-[5.5rem] overflow-hidden rounded-pilule bg-encre-100"
            >
              <div
                className="h-full rounded-pilule bg-framboise-500 transition-[width] duration-700 ease-out motion-reduce:transition-none"
                style={{ width: (mounted ? pct : 0) + "%" }}
              />
            </div>
          </>
        }
        icon={icon}
        label={label}
      />
    );
  }

  return (
    <Stat
      value={
        <span className="text-2xl font-bold leading-none tabular-nums text-framboise-500">
          {animated}
        </span>
      }
      icon={icon}
      label={label}
      extra={
        weekly > 0 ? (
          <p className="mt-1 inline-flex items-center gap-0.5 whitespace-nowrap text-[11px] font-bold text-emerald-700">
            <TrendingUp className="size-3" />+{weekly} cette semaine
          </p>
        ) : null
      }
    />
  );
}

const RING_R = 20;
const RING_C = 2 * Math.PI * RING_R;

function SetupRing({ done, total }: { done: number; total: number }) {
  const mounted = useMounted();
  const frac = total > 0 ? done / total : 0;
  const complete = done === total;

  return (
    <Stat
      value={
        <div
          role="img"
          aria-label={`${done} étapes sur ${total} terminées`}
          className="relative size-12"
        >
          <svg viewBox="0 0 48 48" className="size-full -rotate-90">
            <circle
              cx="24"
              cy="24"
              r={RING_R}
              fill="none"
              strokeWidth="5"
              className="stroke-encre-100"
            />
            <circle
              cx="24"
              cy="24"
              r={RING_R}
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={RING_C}
              strokeDashoffset={RING_C * (1 - (mounted ? frac : 0))}
              className={
                (complete ? "stroke-emerald-600" : "stroke-framboise-500") +
                " transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none"
              }
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center text-[12px] font-bold tabular-nums text-encre-900">
            {done}/{total}
          </span>
        </div>
      }
      icon={<CircleCheck className="size-3 shrink-0" />}
      label={complete ? "tout est prêt" : "configuration"}
    />
  );
}
