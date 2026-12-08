import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { CheckCircle2, Circle, ChevronRight, Sparkles } from "lucide-react";
import { useEditorEvent } from "../$id";
import { getDashboardData } from "@/lib/event.functions";
import type { DashboardData } from "@/lib/event.functions";

export const Route = createFileRoute("/app/e/$id/accueil")({
  head: () => ({ meta: [{ title: "Tableau de bord — MonInvit" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await getDashboardData({ data: { eventId: id } });
    setData(res as DashboardData | null);
    setLoading(false);
  }, [id]);

  useState(() => { load(); });

  const isMariage = event.family === "mariage";
  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "Mon événement";

  const eventDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const daysUntil = event.eventDate
    ? Math.max(0, Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / 86_400_000))
    : null;

  const tier = event.tier || "standard";
  const isPremium = tier === "premium";
  const price = isMariage
    ? (isPremium ? "14 900" : "9 900")
    : (isPremium ? "6 900" : "3 900");

  if (loading) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-framboise-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="pb-24">
      <div className="px-4 pt-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-encre-500">
          {event.family === "entreprise" ? "Entreprise" : isMariage ? "Mariage" : event.family}
          {eventDate ? ` · ${eventDate}` : ""}
        </p>
        <h1 className="font-titre text-[24px] font-semibold">Tableau de bord</h1>
      </div>

      {/* Date card */}
      <div className="mx-4 mt-4 rounded-carte bg-white px-4 py-4 ring-1 ring-encre-100">
        <div className="flex items-start justify-between">
          <div>
            {daysUntil !== null && (
              <p className="text-[11px] font-bold uppercase tracking-wider text-framboise-500">
                Dans {daysUntil} jour{daysUntil > 1 ? "s" : ""}
              </p>
            )}
            <p className="mt-1 font-titre text-[20px] font-semibold">{eventDate || "Date à définir"}</p>
            <p className="mt-0.5 text-[13px] text-encre-500">
              Réponses attendues avant le {event.eventDate
                ? new Date(new Date(event.eventDate).getTime() - 21 * 86_400_000).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })
                : "—"}
            </p>
          </div>
          <span className={`flex items-center gap-1 rounded-pilule border px-2.5 py-1 text-[11px] font-bold ${
            event.isPublished
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-encre-200 text-encre-500"
          }`}>
            <span className={`size-1.5 rounded-full ${event.isPublished ? "bg-green-500" : "bg-champagne-500"}`} />
            {event.isPublished ? "En ligne" : "Brouillon"}
          </span>
        </div>
      </div>

      {/* Stats tiles */}
      {data && (
        <div className="mx-4 mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-carte bg-white px-3 py-3 ring-1 ring-encre-100">
            <p className="text-[11px] text-encre-500">Invités</p>
            <p className="mt-1 text-[28px] font-extrabold leading-none tabular-nums">{data.guestCount}</p>
            {data.guestCap && (
              <>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-encre-100">
                  <div
                    className="h-full rounded-full bg-framboise-500 transition-all"
                    style={{ width: `${Math.min(100, (data.guestCount / data.guestCap) * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-encre-500">sur {data.guestCap} en Standard</p>
              </>
            )}
          </div>
          <div className="rounded-carte bg-white px-3 py-3 ring-1 ring-encre-100">
            <p className="text-[11px] text-encre-500">Réponses</p>
            <p className="mt-1 text-[28px] font-extrabold leading-none tabular-nums">
              {data.responseCount > 0 ? data.confirmedCount + data.declinedCount : "—"}
            </p>
            <p className="mt-1 text-[11px] text-encre-500">
              {data.responseCount > 0 ? `${data.confirmedHeads} personnes` : "dès la publication"}
            </p>
          </div>
          <div className="rounded-carte bg-white px-3 py-3 ring-1 ring-encre-100">
            <p className="text-[11px] text-encre-500">Aperçus</p>
            <p className="mt-1 text-[28px] font-extrabold leading-none tabular-nums">
              {data.pageViews || "—"}
            </p>
            <p className="mt-1 text-[11px] text-encre-500">
              {data.pageViews > 0 ? "visites" : "lien de relecture"}
            </p>
          </div>
        </div>
      )}

      {/* Offer card */}
      <div className="mx-4 mt-3 rounded-carte bg-champagne-500/5 px-4 py-4 ring-1 ring-champagne-500/20">
        <div className="flex items-start justify-between">
          <h2 className="font-titre text-[18px] font-semibold">Votre offre</h2>
          <span className="text-[14px] font-bold text-encre-700">
            {isPremium ? "Premium" : "Standard"} · {price} F
          </span>
        </div>
        {data && data.premiumFeatures.length > 0 && !isPremium && (
          <>
            <p className="mt-2 text-[13px] text-encre-500">
              Votre brouillon utilise {data.premiumFeatures.length} élément{data.premiumFeatures.length > 1 ? "s" : ""} Premium. En Standard, {data.premiumFeatures.length > 1 ? "ils" : "il"} seront retirés à la publication.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {data.premiumFeatures.map((f) => (
                <span key={f} className="rounded-pilule border border-champagne-500/30 bg-champagne-500/10 px-2.5 py-1 text-[12px] font-bold text-champagne-700">
                  {f}
                </span>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-[13px] text-encre-500">
                Premium : <strong className="text-encre-900">{isMariage ? "14 900" : "6 900"} F</strong>
                , soit {isMariage ? "5 000" : "3 000"} F de plus
              </p>
              <button
                type="button"
                className="rounded-bouton border border-encre-200 bg-white px-3 py-2 text-[13px] font-bold text-encre-900 transition hover:bg-encre-50"
              >
                Comparer les offres
              </button>
            </div>
          </>
        )}
      </div>

      {/* Checklist */}
      {data && (
        <div className="mx-4 mt-3 flex flex-col gap-2">
          {data.checklistSteps.map((step) => (
            <div key={step.key} className="flex items-center gap-3 px-1 py-1.5">
              {step.done ? (
                <CheckCircle2 className="size-5 shrink-0 text-green-500" />
              ) : (
                <Circle className="size-5 shrink-0 text-encre-300" />
              )}
              <span className={`text-[14px] ${step.done ? "text-encre-400 line-through" : "font-bold"}`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Publish CTA */}
      {!event.isPublished && (
        <div className="mx-4 mt-4">
          <button
            type="button"
            className="flex h-[52px] w-full items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600"
          >
            Publier ma page
          </button>
        </div>
      )}
    </div>
  );
}
