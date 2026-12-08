import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { ChevronLeft, Download, Lock } from "lucide-react";
import { useEditorEvent } from "../$id";
import { getStatsData } from "@/lib/event.functions";
import type { StatsData } from "@/lib/event.functions";

export const Route = createFileRoute("/app/e/$id/statistiques")({
  head: () => ({ meta: [{ title: "Statistiques — MonInvit" }] }),
  component: StatistiquesPage,
});

function StatistiquesPage() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await getStatsData({ data: { eventId: id } });
    setData(res as StatsData | null);
    setLoading(false);
  }, [id]);

  useState(() => { load(); });

  const isPremium = event.tier === "premium";
  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "Événement";

  const daysUntil = event.eventDate
    ? Math.max(0, Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / 86_400_000))
    : null;

  if (loading) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-framboise-500 border-t-transparent" />
      </div>
    );
  }

  if (!data) return null;

  const responseDate = event.eventDate
    ? new Date(new Date(event.eventDate).getTime() - 21 * 86_400_000).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })
    : null;

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-encre-100 px-4 py-3">
        <Link
          to="/app/e/$id/accueil"
          params={{ id }}
          className="grid size-9 place-items-center rounded-full text-encre-500 hover:bg-encre-50"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <div className="flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-encre-500">
            {title.toUpperCase()} · {daysUntil !== null ? `J-${daysUntil}` : ""}
          </p>
          <h1 className="font-titre text-[24px] font-semibold">Réponses</h1>
        </div>
      </div>

      <div className="px-4 pt-4">
        <p className="text-[13px] text-encre-500">
          {data.confirmedCount + data.declinedCount} réponses sur {data.totalGuests} invités.
          {responseDate ? ` Date limite : ${responseDate}.` : ""}
        </p>

        {/* Summary tiles */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-carte bg-white px-3 py-3 ring-1 ring-encre-100">
            <p className="text-[11px] text-encre-500">Viennent</p>
            <p className="mt-1 text-[28px] font-extrabold leading-none tabular-nums text-encre-900">{data.confirmedCount}</p>
            <p className="mt-1 text-[11px] text-encre-500">{data.confirmedHeads} personnes</p>
          </div>
          <div className="rounded-carte bg-white px-3 py-3 ring-1 ring-encre-100">
            <p className="text-[11px] text-encre-500">En attente</p>
            <p className="mt-1 text-[28px] font-extrabold leading-none tabular-nums text-encre-900">{data.pendingCount}</p>
            <p className="mt-1 text-[11px] text-encre-500">{data.pendingRelanced} déjà relancés</p>
          </div>
          <div className="rounded-carte bg-white px-3 py-3 ring-1 ring-encre-100">
            <p className="text-[11px] text-encre-500">Ne viennent pas</p>
            <p className="mt-1 text-[28px] font-extrabold leading-none tabular-nums text-encre-900">{data.declinedCount}</p>
          </div>
        </div>

        {/* Response curve — Premium only */}
        <div className="relative mt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-titre text-[18px] font-semibold">Réponses reçues</h2>
            {data.responseCurve.length > 0 && (
              <span className="text-[13px] text-encre-500">
                cumul <strong className="text-encre-900">{data.responseCurve[data.responseCurve.length - 1]?.cumul ?? 0}</strong>
              </span>
            )}
          </div>

          {isPremium ? (
            <div className="mt-3 h-[180px] w-full">
              {data.responseCurve.length > 0 ? (
                <ResponseCurve points={data.responseCurve} />
              ) : (
                <div className="flex h-full items-center justify-center rounded-carte bg-encre-50 text-[13px] text-encre-400">
                  Aucune réponse pour le moment
                </div>
              )}
            </div>
          ) : (
            <div className="relative mt-3 overflow-hidden rounded-carte">
              <div className="h-[180px] bg-encre-50 blur-sm" />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70">
                <span className="rounded-pilule bg-champagne-500/10 px-3 py-1 text-[11px] font-bold text-champagne-700">
                  Inclus dans Premium
                </span>
                <p className="mt-2 max-w-[260px] text-center text-[14px] font-bold">
                  La courbe des réponses, le détail par groupe et l'export de la liste
                </p>
                <p className="mt-1 text-[12px] text-encre-500">
                  Vos {data.totalGuests} invités et leurs réponses, calculés pour votre fête.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* By group — Premium only */}
        {isPremium && data.byGroup.length > 0 && (
          <div className="mt-6">
            <h2 className="font-titre text-[18px] font-semibold">Par groupe</h2>
            <div className="mt-3 flex flex-col gap-3">
              {data.byGroup.map((g) => {
                const pct = g.total > 0 ? (g.confirmed / g.total) * 100 : 0;
                return (
                  <div key={g.group}>
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-bold">{g.group}</span>
                      <span className="text-[14px] tabular-nums text-encre-500">{g.confirmed} / {g.total}</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-encre-100">
                      <div
                        className="h-full rounded-full bg-framboise-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            {data.byGroup.length > 1 && (
              <p className="mt-3 text-[12px] text-encre-500">
                Confirmés sur invités du groupe. {data.byGroup[data.byGroup.length - 1]?.group} répondent le moins : une relance ciblée est prête.
              </p>
            )}
          </div>
        )}

        {/* Page views */}
        {isPremium && (
          <div className="mt-6">
            <div className="flex items-baseline justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-encre-500">Visites de la page</p>
              <Link
                to="/app/e/$id/partage"
                params={{ id }}
                className="text-[13px] font-bold text-framboise-500"
              >
                Voir le partage
              </Link>
            </div>
            <p className="mt-1">
              <span className="text-[28px] font-extrabold tabular-nums">{data.pageViews.toLocaleString("fr-FR")}</span>
              {data.firstViewDate && (
                <span className="ml-2 text-[13px] text-encre-500">
                  depuis le {new Date(data.firstViewDate).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                </span>
              )}
            </p>
          </div>
        )}

        {/* Standard upsell at bottom */}
        {!isPremium && (
          <div className="mt-6 flex items-center gap-3 rounded-carte bg-encre-50 px-4 py-3">
            <Lock className="size-4 shrink-0 text-encre-400" />
            <p className="text-[13px] text-encre-500">
              En Standard, votre page reste en ligne jusqu'au{" "}
              <strong className="text-encre-900">
                {event.eventDate
                  ? new Date(new Date(event.eventDate).getTime() + 7 * 86_400_000).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })
                  : "7 jours après l'événement"}
              </strong>. En Premium, 12 mois.
            </p>
          </div>
        )}
      </div>

      {/* Bottom actions */}
      <div className="fixed inset-x-0 bottom-16 z-20 px-4" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="mx-auto flex max-w-xl items-center gap-2.5">
          {isPremium && (
            <button
              type="button"
              className="flex h-[48px] flex-1 items-center justify-center gap-2 rounded-bouton bg-framboise-500 text-[14px] font-extrabold text-white transition hover:bg-framboise-600"
            >
              <Download className="size-4" />
              Exporter la liste
            </button>
          )}
          <Link
            to="/app/e/$id/invites"
            params={{ id }}
            className="flex h-[48px] flex-1 items-center justify-center rounded-bouton border border-encre-200 bg-white text-[14px] font-bold transition hover:bg-encre-50"
          >
            Tableau
          </Link>
          {!isPremium && (
            <button
              type="button"
              className="flex h-[48px] flex-1 items-center justify-center gap-2 rounded-bouton bg-framboise-500 text-[14px] font-extrabold text-white transition hover:bg-framboise-600"
            >
              Passer en Premium
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ResponseCurve({ points }: { points: Array<{ date: string; cumul: number }> }) {
  if (points.length === 0) return null;
  const max = Math.max(...points.map((p) => p.cumul), 1);
  const W = 320;
  const H = 160;
  const pad = 24;

  const pathPoints = points.map((p, i) => {
    const x = pad + (i / Math.max(points.length - 1, 1)) * (W - pad * 2);
    const y = H - pad - ((p.cumul / max) * (H - pad * 2));
    return `${x},${y}`;
  });

  const d = `M${pathPoints.join(" L")}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="size-full" preserveAspectRatio="none">
      <path d={d} fill="none" stroke="#E82050" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.length > 0 && (() => {
        const last = points[points.length - 1];
        const x = pad + ((points.length - 1) / Math.max(points.length - 1, 1)) * (W - pad * 2);
        const y = H - pad - ((last.cumul / max) * (H - pad * 2));
        return <circle cx={x} cy={y} r="4" fill="#E82050" />;
      })()}
    </svg>
  );
}
