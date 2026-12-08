import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, Circle } from "lucide-react";
import {
  configProgress,
  confirmedHeadcount,
  daysUntil,
  formatFrenchDate,
  isPastEvent,
  useWedding,
} from "@/lib/wedding-store";
import { useAllGuests } from "@/hooks/use-all-guests";
import { useCountUp } from "@/hooks/use-count-up";
import { BasicInfoSheet } from "@/components/dashboard/BasicInfoSheet";
import { formatXof } from "@/lib/pricing";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({ meta: [{ title: "Tableau de bord — MonInvit.com" }] }),
  component: DashboardHome,
});

function DashboardHome() {
  const { couple, ceremonies, eventId, events } = useWedding();
  const navigate = useNavigate();
  const [infoSheetOpen, setInfoSheetOpen] = useState(false);
  const { allGuests, loading: guestsLoading } = useAllGuests();

  useEffect(() => {
    if (eventId) {
      navigate({ to: "/app/e/$id/accueil", params: { id: eventId }, replace: true });
    }
  }, [eventId, navigate]);

  const isPast = isPastEvent(couple.eventDate);
  const isPublished = !!couple.isPublished;
  const { flags, done, total } = configProgress({ couple, ceremonies });
  const confirmed = useMemo(() => confirmedHeadcount(allGuests), [allGuests]);
  const guestCount = allGuests.length;
  const quota = couple.rsvpQuota && couple.rsvpQuota > 0 ? couple.rsvpQuota : null;
  const days = couple.eventDate ? daysUntil(couple.eventDate) : null;
  const animatedDays = useCountUp(days && !isPast ? days : 0);
  const animatedGuests = useCountUp(guestCount);
  const animatedConfirmed = useCountUp(guestsLoading ? 0 : confirmed);

  const canPublish = flags.infos;
  const tierLabel = "Standard";
  const tierPrice = 9_900;

  const premiumFeatures: string[] = [];
  if (couple.theme) premiumFeatures.push("Thème " + couple.theme.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "));
  if (couple.storyEnabled) premiumFeatures.push("Notre histoire");
  if (couple.hasGuestbook) premiumFeatures.push("Livre d'or");

  const checklist = [
    { key: "programme", label: `Programme : ${ceremonies.length} étape${ceremonies.length > 1 ? "s" : ""}`, done: flags.programme, to: "/dashboard/ceremonies" as const },
    { key: "invites", label: `${guestCount} invité${guestCount > 1 ? "s" : ""} ajouté${guestCount > 1 ? "s" : ""}`, done: flags.invites, to: "/dashboard/guests" as const },
    { key: "publish", label: "Publier et partager le lien", done: isPublished, to: "/publish" as const },
  ];

  return (
    <div className="flex flex-col gap-3 pt-1">
      {/* Date card */}
      <div className="card flex items-start justify-between gap-3 rounded-carte border border-encre-100 bg-white p-4 shadow-[0_1px_2px_rgba(32,26,28,.05)]">
        <div className="flex flex-col gap-0.5">
          {couple.eventDate && !isPast ? (
            <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-[#7A6D70]">
              Dans {animatedDays} jour{(days ?? 0) > 1 ? "s" : ""}
            </span>
          ) : isPast ? (
            <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-[#7A6D70]">
              Événement passé
            </span>
          ) : (
            <button type="button" onClick={() => setInfoSheetOpen(true)} className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-[#7A6D70] underline underline-offset-2">
              Date à définir
            </button>
          )}
          <span className="font-titre text-[22px] font-semibold leading-7">
            {couple.eventDate ? formatFrenchDate(couple.eventDate) : "—"}
          </span>
          {couple.rsvpDeadline ? (
            <span className="text-[12px] text-[#7A6D70]">
              Réponses attendues avant le {new Date(couple.rsvpDeadline).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
            </span>
          ) : null}
        </div>
        <span className={
          "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pilule px-2.5 py-1 text-[12px] font-extrabold " +
          (isPublished
            ? "bg-emerald-50 text-emerald-700"
            : "bg-[#EEF3F9] text-[#24476E]")
        }>
          <span className={"size-1.5 rounded-full " + (isPublished ? "bg-emerald-500" : "bg-[#3A6EA5]")} />
          {isPublished ? "En ligne" : "Brouillon"}
        </span>
      </div>

      {/* 3 stat cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="flex flex-col gap-0.5 rounded-carte border border-encre-100 bg-white p-3 shadow-[0_1px_2px_rgba(32,26,28,.05)]">
          <span className="text-[12px] text-[#7A6D70]">Invités</span>
          <span className="font-titre text-[26px] font-semibold leading-[30px] tabular-nums">{animatedGuests}</span>
          {quota ? (
            <>
              <div className="mt-1 h-1 overflow-hidden rounded-pilule bg-encre-100">
                <div className="h-full rounded-pilule bg-champagne-500 transition-[width] duration-700" style={{ width: Math.min(100, Math.round((guestCount / quota) * 100)) + "%" }} />
              </div>
              <span className="text-[11px] text-[#7A6D70]">sur {quota} en {tierLabel}</span>
            </>
          ) : null}
        </div>
        <div className="flex flex-col gap-0.5 rounded-carte border border-encre-100 bg-white p-3 shadow-[0_1px_2px_rgba(32,26,28,.05)]">
          <span className="text-[12px] text-[#7A6D70]">Réponses</span>
          {isPublished || confirmed > 0 ? (
            <span className="font-titre text-[26px] font-semibold leading-[30px] tabular-nums">{animatedConfirmed}</span>
          ) : (
            <>
              <span className="font-titre text-[26px] font-semibold leading-[30px] text-[#7A6D70]">—</span>
              <span className="text-[11px] text-[#7A6D70]">dès la publication</span>
            </>
          )}
        </div>
        <div className="flex flex-col gap-0.5 rounded-carte border border-encre-100 bg-white p-3 shadow-[0_1px_2px_rgba(32,26,28,.05)]">
          <span className="text-[12px] text-[#7A6D70]">Aperçus</span>
          <span className="font-titre text-[26px] font-semibold leading-[30px] tabular-nums">0</span>
          <span className="text-[11px] text-[#7A6D70]">lien de relecture</span>
        </div>
      </div>

      {/* Offer card */}
      <div className="flex flex-col gap-3 rounded-carte border border-[#EADBBE] bg-white p-4 shadow-[0_1px_2px_rgba(32,26,28,.05)]">
        <div className="flex items-center justify-between">
          <h2 className="font-titre text-[20px] font-semibold leading-[26px]">Votre offre</h2>
          <span className="text-[13px] font-extrabold">{tierLabel} · {formatXof(tierPrice)}</span>
        </div>
        {premiumFeatures.length > 0 ? (
          <>
            <p className="text-[14px] leading-5 text-[#5A4F52]">
              Votre brouillon utilise {premiumFeatures.length} élément{premiumFeatures.length > 1 ? "s" : ""} Premium. En Standard, ils seront retirés à la publication.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {premiumFeatures.map((f) => (
                <span key={f} className="inline-flex items-center rounded-pilule bg-[#F1E3C6] px-2.5 py-1 text-[12px] font-bold text-[#6B5730]">{f}</span>
              ))}
            </div>
          </>
        ) : null}
        <div className="flex items-center justify-between gap-3 border-t border-encre-100 pt-3">
            <span className="text-[13px] leading-[18px] text-[#5A4F52]">
            Premium : <strong className="text-encre-900">{formatXof(14_900)}</strong>
          </span>
          <Link
            to="/dashboard/billing"
            className="flex h-11 items-center rounded-bouton border-[1.5px] border-encre-200 bg-white px-4 text-[14px] font-bold text-encre-900 transition active:scale-95"
          >
            Comparer les offres
          </Link>
        </div>
      </div>

      {/* Checklist */}
      <div className="flex flex-col rounded-carte border border-encre-100 bg-white px-4 py-2 shadow-[0_1px_2px_rgba(32,26,28,.05)]">
        {checklist.map((item) => (
          <Link
            key={item.key}
            to={item.to}
            className="flex min-h-[36px] items-center gap-3 py-2 text-[14px] leading-5"
          >
            {item.done ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0">
                <circle cx="12" cy="12" r="9" stroke="#2E9E6B" strokeWidth="2" />
                <path d="m8.5 12 2.5 2.5 4.5-5" stroke="#2E9E6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <Circle size={20} strokeWidth={1.75} className="shrink-0 text-encre-900" />
            )}
            <span className={item.done ? "text-[#7A6D70] line-through" : "font-bold"}>
              {item.label}
            </span>
          </Link>
        ))}
      </div>

      {/* CTA */}
      {!isPast && !isPublished ? (
        canPublish ? (
          <Link
            to="/publish"
            className="flex h-[52px] items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition active:scale-[0.98]"
          >
            Publier ma page
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setInfoSheetOpen(true)}
            className="flex h-[52px] items-center justify-center rounded-bouton bg-encre-200 text-[16px] font-extrabold text-encre-500"
          >
            Renseignez d'abord les prénoms et la date
          </button>
        )
      ) : isPublished ? (
        <Link
          to="/dashboard/share"
          className="flex h-[52px] items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition active:scale-[0.98]"
        >
          Partager ma page
        </Link>
      ) : null}

      <BasicInfoSheet open={infoSheetOpen} onOpenChange={setInfoSheetOpen} />
    </div>
  );
}
