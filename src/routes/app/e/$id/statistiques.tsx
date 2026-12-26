import { eventName } from "@/lib/event-family";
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
import { Columns, pageClass } from "@/components/app/desktop-columns";
import { useIsDesktop } from "@/hooks/use-desktop";

export const Route = createFileRoute("/app/e/$id/statistiques")({
  head: () => ({ meta: [{ title: "Statistiques — MonInvit" }] }),
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(statsQuery(params.id));
  },
  component: StatistiquesPage,
});

function StatistiquesPage() {
  const desktop = useIsDesktop();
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
  const title = eventName(event.kind, event.partner1Name, event.partner2Name) || "Événement";

  const daysUntil = event.eventDate
    ? Math.max(0, Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / 86_400_000))
    : null;

  if (loading) {
    return <StatsSkeleton />;
  }

  if (!data) return null;

  // Un refus par le lien personnel est enregistré sans date : il compte dans les
  // totaux, mais la courbe ne peut pas le placer.
  const undated = data.responseCount - (data.responseCurve.at(-1)?.cumul ?? 0);

  const responseDate = event.eventDate
    ? new Date(new Date(event.eventDate).getTime() - 21 * 86_400_000).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
      })
    : null;

  // À droite sur ordinateur, à la suite de la courbe sur mobile.
  // Le groupe où la part de confirmés est la plus faible, s'il y en a un seul.
  const rates = data.byGroup
    .filter((g) => g.total > 0)
    .map((g) => ({ group: g.group, rate: g.confirmed / g.total }))
    .sort((a, b) => a.rate - b.rate);
  const lowest = rates.length > 1 && rates[0].rate < rates[1].rate ? rates[0].group : null;
  const groupsBlock = isPremium && data.byGroup.length > 0 && (
    <div className="mt-6 lg:mt-0 lg:rounded-[26px] lg:border lg:border-v3-border lg:bg-white lg:p-5">
      <h2 className="text-[18px] font-bold lg:text-[17px] tracking-tight">Par groupe</h2>
      <div className="mt-3 flex flex-col gap-3">
        {data.byGroup.map((g) => {
          const pct = g.total > 0 ? (g.confirmed / g.total) * 100 : 0;
          return (
            <div key={g.group}>
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-bold">{guestGroupLabel(g.group) ?? g.group}</span>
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
          Confirmés sur invités du groupe.
          {lowest && ` Le moins de confirmations : ${guestGroupLabel(lowest) ?? lowest}.`}
        </p>
      )}
    </div>
  );
  const viewsBlock = isPremium && (
    <div className="mt-6 lg:mt-0 lg:rounded-[26px] lg:border lg:border-v3-border lg:bg-white lg:p-5">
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
  );
  const standardBlock = !isPremium && (
    <div className="mt-6 flex items-center lg:mt-0 gap-3 rounded-feuille border border-v3-border bg-white px-4 py-3">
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
  );
  const actionsBlock = (
    <div className="mt-6 flex items-center gap-2.5 lg:mt-0 lg:flex-col lg:items-stretch">
      {isPremium && (
        <button
          type="button"
          onClick={() => void exportList()}
          disabled={exporting}
          className="flex h-14 flex-1 lg:h-12 lg:flex-none items-center justify-center gap-2.5 rounded-pilule bg-framboise-500 text-[16px] lg:text-[14.5px] font-bold text-white transition active:scale-[0.98] disabled:opacity-60"
        >
          <Download size={18} />
          {exporting ? "Export…" : "Exporter la liste"}
        </button>
      )}
      <Link
        to="/app/e/$id/invites"
        params={{ id }}
        className="flex h-14 flex-1 lg:h-12 lg:flex-none items-center justify-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] lg:text-[14.5px] font-bold"
      >
        {desktop ? "Voir la liste d'invités" : "Tableau"}
      </Link>
      {!isPremium && (
        <Link
          to="/app/e/$id/offre"
          params={{ id }}
          search={{ target: "premium", from: `/app/e/${id}/statistiques` }}
          className="flex h-14 flex-1 lg:h-12 lg:flex-none items-center justify-center rounded-pilule bg-framboise-500 text-[16px] lg:text-[14.5px] font-bold text-white transition active:scale-[0.98]"
        >
          Passer en Premium
        </Link>
      )}
    </div>
  );

  return (
    <div className={`${pageClass} pb-12`}>
      {/* Header */}
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="accueil" />
        <div className="min-w-0 flex-1">
          <span className="block truncate text-[12px] font-bold uppercase tracking-wider text-v3-muted-light">
            {title.toUpperCase()} {daysUntil !== null ? `· J-${daysUntil}` : ""}
          </span>
          <h1 className="text-[26px] leading-tight lg:text-[30px] font-bold tracking-tight">
            Réponses
          </h1>
        </div>
      </div>

      <p className="text-[13px] text-v3-muted">
        {data.unlistedCount > 0
          ? `${data.responseCount} réponse${data.responseCount > 1 ? "s" : ""}, dont ${data.unlistedCount} hors de votre liste de ${data.totalGuests} invité${data.totalGuests > 1 ? "s" : ""}.`
          : `${data.responseCount} réponse${data.responseCount > 1 ? "s" : ""} sur ${data.totalGuests} invité${data.totalGuests > 1 ? "s" : ""}.`}
        {responseDate ? ` Date limite : ${responseDate}.` : ""}
      </p>

      <Columns
        desktop={desktop}
        label="Groupes, visites et export"
        className="mt-4"
        aside={
          <>
            {actionsBlock}
            {groupsBlock}
            {viewsBlock}
            {standardBlock}
          </>
        }
      >
        {/* Summary tiles */}
        <div className="mt-4 grid grid-cols-3 gap-2 lg:mt-0 lg:gap-3">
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
        <div className="relative mt-6 lg:mt-5 lg:rounded-[26px] lg:border lg:border-v3-border lg:bg-white lg:p-6">
          <h2 className="text-[18px] font-bold tracking-tight">Réponses reçues</h2>
          {data.responseCurve.length > 0 && (
            <span className="absolute right-0 top-0.5 lg:right-6 lg:top-6.5 text-[13px] text-v3-muted">
              cumul{" "}
              <strong className="text-v3-ink">
                {data.responseCurve[data.responseCurve.length - 1]?.cumul ?? 0}
              </strong>
            </span>
          )}

          {isPremium ? (
            <div
              className={`mt-3 w-full ${data.responseCurve.length > 1 ? "h-[180px] lg:h-[240px]" : "h-[130px]"}`}
            >
              {data.responseCurve.length > 1 ? (
                <ResponseCurve points={data.responseCurve} wide={desktop} />
              ) : data.responseCurve.length === 1 ? (
                // Un seul jour de réponses : une courbe n'aurait qu'un point.
                <div className="flex h-full flex-col items-center justify-center rounded-feuille bg-v3-bg px-5 text-center">
                  <p className="text-[15px] font-bold">
                    Vos premières réponses datent du{" "}
                    {new Date(data.responseCurve[0].date).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      timeZone: "UTC",
                    })}
                  </p>
                  <p className="mt-1 text-[13px] text-v3-muted">
                    La courbe se dessine dès le deuxième jour de réponses.
                  </p>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center rounded-feuille bg-v3-border text-[13px] text-v3-muted">
                  {undated > 0 ? "Aucune réponse datée" : "Aucune réponse pour le moment"}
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

        {isPremium && undated > 0 && (
          <p className="mt-2 text-[13px] text-v3-muted">
            {undated === 1
              ? "1 réponse reçue sans date n'apparaît pas sur la courbe."
              : `${undated} réponses reçues sans date n'apparaissent pas sur la courbe.`}
          </p>
        )}

        {!desktop && groupsBlock}
        {!desktop && viewsBlock}
        {!desktop && standardBlock}
        {!desktop && actionsBlock}
      </Columns>
    </div>
  );
}

function ResponseCurve({
  points,
  wide,
}: {
  points: Array<{ date: string; cumul: number }>;
  wide: boolean;
}) {
  if (points.length === 0) return null;
  const max = Math.max(...points.map((p) => p.cumul), 1);
  // Des proportions proches du cadre, pour ne pas étirer le trait.
  const W = wide ? 640 : 320;
  const H = wide ? 240 : 160;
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
        vectorEffect="non-scaling-stroke"
      />
      {points.length > 0 &&
        (() => {
          const last = points[points.length - 1];
          const x = pad + ((points.length - 1) / Math.max(points.length - 1, 1)) * (W - pad * 2);
          const y = H - pad - (last.cumul / max) * (H - pad * 2);
          // Un trait nul à bouts ronds : le point reste rond quand le cadre s'étire.
          return (
            <path
              d={`M${x},${y} h0.01`}
              stroke="#E82050"
              strokeWidth="9"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        })()}
    </svg>
  );
}
