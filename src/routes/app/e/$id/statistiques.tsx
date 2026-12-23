import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { guestsQuery } from "@/lib/event-queries";
import { guestsCsv, downloadText } from "@/lib/guests-csv";
import { guestGroupLabel } from "@/components/guests/GuestSheet";
import { Download, Lock } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { statsQuery } from "@/lib/event-queries";
import { StatsSkeleton } from "@/components/app/skeletons";
import { BackLink } from "@/components/app/back-link";

export const Route = createFileRoute("/app/e/$id/statistiques")({
  head: () => ({ meta: [{ title: "Statistiques — MonInvit" }] }),
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(statsQuery(params.id));
  },
  component: StatistiquesPage,
});

function StatistiquesPage() {
  const { event, ceremonies } = useEditorEvent();
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const [exporting, setExporting] = useState(false);

  const exportList = async () => {
    setExporting(true);
    try {
      const { guests, rsvps } = await queryClient.fetchQuery(guestsQuery(id));
      const name = (event.slug || "invites").replace(/[^a-z0-9-]/gi, "");
      downloadText(`${name}-invites.csv`, guestsCsv(guests, rsvps, ceremonies, guestGroupLabel));
    } catch (e) {
      console.error("[stats] export", e);
      toast.error("L'export n'a pas abouti. Réessayez.");
    } finally {
      setExporting(false);
    }
  };

  const { data, isPending: loading } = useQuery(statsQuery(id));

  const isPremium = event.tier === "premium";
  const title =
    event.partner1Name && event.partner2Name
      ? `${event.partner1Name} & ${event.partner2Name}`
      : event.partner1Name || "Événement";

  const daysUntil = event.eventDate
    ? Math.max(0, Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / 86_400_000))
    : null;

  if (loading) {
    return <StatsSkeleton />;
  }

  if (!data) return null;

  const responseDate = event.eventDate
    ? new Date(new Date(event.eventDate).getTime() - 21 * 86_400_000).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
      })
    : null;

  return (
    <div className="px-5 pt-2 pb-12">
      {/* Header */}
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="accueil" />
        <div className="min-w-0 flex-1">
          <span className="block truncate text-[12px] font-bold uppercase tracking-wider text-v3-muted-light">
            {title.toUpperCase()} {daysUntil !== null ? `· J-${daysUntil}` : ""}
          </span>
          <h1 className="text-[26px] leading-tight font-bold tracking-tight">Réponses</h1>
        </div>
      </div>

      <p className="text-[13px] text-v3-muted">
        {data.confirmedCount + data.declinedCount} réponses sur {data.totalGuests} invités.
        {responseDate ? ` Date limite : ${responseDate}.` : ""}
      </p>

      {/* Summary tiles */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-feuille border border-v3-border bg-white px-3 py-3">
          <p className="text-[11px] font-semibold text-v3-muted">Viennent</p>
          <p className="mt-1 text-[28px] font-extrabold leading-none tabular-nums">
            {data.confirmedCount}
          </p>
          <p className="mt-1 text-[11px] text-v3-muted">{data.confirmedHeads} personnes</p>
        </div>
        <div className="rounded-feuille border border-v3-border bg-white px-3 py-3">
          <p className="text-[11px] font-semibold text-v3-muted">En attente</p>
          <p className="mt-1 text-[28px] font-extrabold leading-none tabular-nums">
            {data.pendingCount}
          </p>
          <p className="mt-1 text-[11px] text-v3-muted">{data.pendingRelanced} déjà relancés</p>
        </div>
        <div className="rounded-feuille border border-v3-border bg-white px-3 py-3">
          <p className="text-[11px] font-semibold text-v3-muted">Ne viennent pas</p>
          <p className="mt-1 text-[28px] font-extrabold leading-none tabular-nums">
            {data.declinedCount}
          </p>
        </div>
      </div>

      {/* Response curve — Premium only */}
      <div className="relative mt-6">
        <h2 className="text-[18px] font-bold tracking-tight">Réponses reçues</h2>
        {data.responseCurve.length > 0 && (
          <span className="absolute right-0 top-0.5 text-[13px] text-v3-muted">
            cumul{" "}
            <strong className="text-v3-ink">
              {data.responseCurve[data.responseCurve.length - 1]?.cumul ?? 0}
            </strong>
          </span>
        )}

        {isPremium ? (
          <div className="mt-3 h-[180px] w-full">
            {data.responseCurve.length > 0 ? (
              <ResponseCurve points={data.responseCurve} />
            ) : (
              <div className="flex h-full items-center justify-center rounded-feuille bg-v3-border text-[13px] text-v3-muted">
                Aucune réponse pour le moment
              </div>
            )}
          </div>
        ) : (
          <div className="relative mt-3 overflow-hidden rounded-feuille">
            <div className="h-[180px] bg-v3-border blur-sm" />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70">
              <span className="rounded-pilule bg-v3-gold/15 px-3 py-1 text-[11px] font-bold text-[#9A6512]">
                Inclus dans Premium
              </span>
              <p className="mt-2 max-w-[260px] text-center text-[14px] font-bold">
                La courbe des réponses, le détail par groupe et l'export de la liste
              </p>
              <p className="mt-1 text-[12px] text-v3-muted">
                Vos {data.totalGuests} invités et leurs réponses, calculés pour votre fête.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* By group — Premium only */}
      {isPremium && data.byGroup.length > 0 && (
        <div className="mt-6">
          <h2 className="text-[18px] font-bold tracking-tight">Par groupe</h2>
          <div className="mt-3 flex flex-col gap-3">
            {data.byGroup.map((g) => {
              const pct = g.total > 0 ? (g.confirmed / g.total) * 100 : 0;
              return (
                <div key={g.group}>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-bold">{g.group}</span>
                    <span className="text-[14px] tabular-nums text-v3-muted">
                      {g.confirmed} / {g.total}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-pilule bg-v3-border">
                    <div
                      className="h-full rounded-pilule bg-framboise-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {data.byGroup.length > 1 && (
            <p className="mt-3 text-[12px] text-v3-muted">
              Confirmés sur invités du groupe. {data.byGroup[data.byGroup.length - 1]?.group}{" "}
              répondent le moins : une relance ciblée est prête.
            </p>
          )}
        </div>
      )}

      {/* Page views */}
      {isPremium && (
        <div className="mt-6">
          <div className="flex items-baseline justify-between">
            <span className="text-[12px] font-bold uppercase tracking-wider text-v3-muted-light">
              Visites de la page
            </span>
            <Link
              to="/app/e/$id/partage"
              params={{ id }}
              className="text-[13px] font-bold text-framboise-500"
            >
              Voir le partage
            </Link>
          </div>
          <p className="mt-1">
            <span className="text-[28px] font-extrabold tabular-nums">
              {data.pageViews.toLocaleString("fr-FR")}
            </span>
            {data.firstViewDate && (
              <span className="ml-2 text-[13px] text-v3-muted">
                depuis le{" "}
                {new Date(data.firstViewDate).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
            )}
          </p>
        </div>
      )}

      {/* Standard upsell */}
      {!isPremium && (
        <div className="mt-6 flex items-center gap-3 rounded-feuille border border-v3-border bg-white px-4 py-3">
          <Lock className="size-4 shrink-0 text-v3-muted" />
          <p className="text-[13px] text-v3-muted">
            En Standard, votre page reste en ligne jusqu'au{" "}
            <strong className="text-v3-ink">
              {event.eventDate
                ? new Date(new Date(event.eventDate).getTime() + 7 * 86_400_000).toLocaleDateString(
                    "fr-FR",
                    { day: "numeric", month: "long" },
                  )
                : "7 jours après l'événement"}
            </strong>
            . En Premium, 12 mois.
          </p>
        </div>
      )}

      {/* Bottom actions */}
      <div className="mt-6 flex items-center gap-2.5">
        {isPremium && (
          <button
            type="button"
            onClick={() => void exportList()}
            disabled={exporting}
            className="flex h-14 flex-1 items-center justify-center gap-2.5 rounded-pilule bg-framboise-500 text-[16px] font-bold text-white transition active:scale-[0.98] disabled:opacity-60"
          >
            <Download size={18} />
            {exporting ? "Export…" : "Exporter la liste"}
          </button>
        )}
        <Link
          to="/app/e/$id/invites"
          params={{ id }}
          className="flex h-14 flex-1 items-center justify-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] font-bold"
        >
          Tableau
        </Link>
        {!isPremium && (
          <Link
            to="/app/e/$id/offre"
            params={{ id }}
            search={{ target: "premium", from: `/app/e/${id}/statistiques` }}
            className="flex h-14 flex-1 items-center justify-center rounded-pilule bg-framboise-500 text-[16px] font-bold text-white transition active:scale-[0.98]"
          >
            Passer en Premium
          </Link>
        )}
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
    const y = H - pad - (p.cumul / max) * (H - pad * 2);
    return `${x},${y}`;
  });

  const d = `M${pathPoints.join(" L")}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="size-full" preserveAspectRatio="none">
      <path
        d={d}
        fill="none"
        stroke="#E82050"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.length > 0 &&
        (() => {
          const last = points[points.length - 1];
          const x = pad + ((points.length - 1) / Math.max(points.length - 1, 1)) * (W - pad * 2);
          const y = H - pad - (last.cumul / max) * (H - pad * 2);
          return <circle cx={x} cy={y} r="4" fill="#E82050" />;
        })()}
    </svg>
  );
}
