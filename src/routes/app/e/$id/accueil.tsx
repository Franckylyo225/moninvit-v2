import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronRight, Eye, Sparkles, Pencil, BookOpen, Share2, QrCode, MoreHorizontal } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { dashboardQuery, offerQuery } from "@/lib/event-queries";
import { formatPrice } from "@/lib/offer.functions";
import { ChecklistSkeleton, SkeletonRegion, StatTilesSkeleton } from "@/components/app/skeletons";

export const Route = createFileRoute("/app/e/$id/accueil")({
  head: () => ({ meta: [{ title: "Tableau de bord — MonInvit" }] }),
  // Préchargé dès le toucher du lien : les chiffres arrivent avec la page.
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(dashboardQuery(params.id));
  },
  component: DashboardPage,
});

const SeatingIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="4" /><circle cx="12" cy="3.5" r="1.5" /><circle cx="12" cy="20.5" r="1.5" /><circle cx="3.5" cy="12" r="1.5" /><circle cx="20.5" cy="12" r="1.5" />
  </svg>
);

function DashboardPage() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  // L'en-tête vient du gabarit (déjà chargé) : seuls les chiffres attendent.
  const { data, isPending: loading } = useQuery(dashboardQuery(id));

  const isMariage = event.family === "mariage";
  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "Mon événement";

  const eventDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "";

  const eventCity = event.city || "";

  const daysUntil = event.eventDate
    ? Math.max(0, Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / 86_400_000))
    : null;

  const isPremium = event.tier === "premium";
  // Prix lus dans la grille tarifaire : Premium, ou la différence si Standard
  // est déjà acquis.
  const { data: offer } = useQuery(offerQuery(id));
  const premiumPrice = formatPrice(
    offer ? (offer.tier === "standard" ? offer.upgradePrice : offer.prices.premium) : null,
  );

  const checklistSteps = data?.checklistSteps || [];
  const doneCount = checklistSteps.filter((s) => s.done).length;

  const shortcuts = [
    { label: "Plan de table", Icon: SeatingIcon, to: `/app/e/${id}/plan-de-table`, premium: true },
    { label: "Livre d'or", Icon: BookOpen, to: `/app/e/${id}/livre-or`, premium: true },
    { label: "Modifier", Icon: Pencil, to: `/app/e/${id}/edition` },
    { label: "QR code", Icon: QrCode, to: `/app/e/${id}/partage` },
    { label: "Plus", Icon: MoreHorizontal, to: `/app/e/${id}/organisation` },
  ];

  return (
    <div className="px-5">
      {/* Hero photo card */}
      <div
        className="relative mt-3 overflow-hidden rounded-[30px]"
        style={{
          height: 280,
          // Sans couverture : fond sombre, pour que les textes blancs restent lisibles.
          background: event.heroImageUrl ? "#16110F" : "linear-gradient(160deg,#4A3B35 0%,#16110F 100%)",
        }}
      >
        {event.heroImageUrl && (
          <img
            src={event.heroImageUrl}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
        )}
        {/* Voile de lisibilité : léger en haut (pastilles), plus dense en bas (titre et date). */}
        <div
          className="absolute inset-0"
          style={{
            background: event.heroImageUrl
              ? "linear-gradient(180deg,rgba(22,17,15,.45) 0%,rgba(22,17,15,.12) 30%,rgba(22,17,15,.18) 50%,rgba(22,17,15,.82) 100%)"
              : "radial-gradient(120% 80% at 85% 0%,rgba(232,32,80,.22),rgba(232,32,80,0) 60%)",
          }}
        />

        {/* Status pill */}
        <span className="absolute left-4 top-4 inline-flex h-[26px] items-center rounded-pilule bg-white/92 px-2.5 text-[12px] font-bold text-v3-ink">
          {event.isPublished ? "En ligne" : "Brouillon"}
        </span>

        {/* Countdown badge */}
        {daysUntil !== null && (
          <span
            className="absolute right-3.5 top-3.5 flex size-16 flex-col items-center justify-center rounded-[20px] text-white"
            style={{ background: "rgba(22,17,15,.55)", backdropFilter: "blur(8px)" }}
          >
            <b className="text-[24px] leading-none">{daysUntil}</b>
            <span className="mt-0.5 text-[10px] font-semibold opacity-85">jours</span>
          </span>
        )}

        {/* Bottom content */}
        <div className="absolute inset-x-4.5 bottom-4 flex items-end gap-3">
          <div className="min-w-0 flex-1 text-white">
            <span className="block font-titre text-[29px] font-bold leading-[1.05]" style={{ textShadow: "0 2px 14px rgba(0,0,0,.35)" }}>
              {title}
            </span>
            <span className="text-[13px] opacity-90">
              {eventDate ? `${eventDate.charAt(0).toUpperCase()}${eventDate.slice(1)}` : ""}
              {eventCity ? ` · ${eventCity}` : ""}
            </span>
          </div>
          <Link
            to="/app/e/$id/page"
            params={{ id }}
            className="grid size-11 shrink-0 place-items-center rounded-pilule bg-white"
            aria-label="Voir ma page"
          >
            <Eye size={20} strokeWidth={1.8} className="text-v3-ink" />
          </Link>
        </div>
      </div>

      {/* Next step CTA banner */}
      {!event.isPublished && (
        <div className="relative mt-3.5 overflow-hidden rounded-[26px] bg-framboise-500 px-4.5 py-4.5 text-white">
          <div className="pointer-events-none absolute -top-[30px] -right-[30px] size-[140px] rounded-pilule border-[22px] border-white/12" />
          <span className="text-[12px] font-bold tracking-wider opacity-90">PROCHAINE ÉTAPE</span>
          <b className="mt-1.5 block text-[21px] leading-[1.15] tracking-tight">
            Publiez pour recevoir{"\n"}les réponses
          </b>
          <div className="mt-4 flex items-center gap-2.5">
            <div className="h-1.5 flex-1 overflow-hidden rounded-pilule bg-white/30">
              <div
                className="h-full rounded-pilule bg-white transition-all"
                style={{ width: `${checklistSteps.length > 0 ? (doneCount / checklistSteps.length) * 100 : 0}%` }}
              />
            </div>
            {!loading && <span className="text-[12.5px] font-bold">{doneCount}/{checklistSteps.length}</span>}
            <Link
              to="/app/e/$id/offre"
              params={{ id }}
              search={{ intent: "publish", from: `/app/e/${id}/accueil` }}
              className="ml-1 inline-flex h-[44px] items-center rounded-pilule bg-v3-ink px-4.5 text-[14px] font-bold text-white"
            >
              Publier
            </Link>
          </div>
        </div>
      )}

      {/* Stats tiles */}
      {loading && (
        <SkeletonRegion className="mt-3.5">
          <StatTilesSkeleton />
        </SkeletonRegion>
      )}
      {data && (
        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          <Link
            to="/app/e/$id/invites"
            params={{ id }}
            className="flex flex-col gap-0.5 rounded-feuille border border-v3-border bg-white px-3.5 py-3.5"
          >
            <span className="text-[12.5px] font-semibold text-v3-muted">Invités</span>
            <b className="mt-2 text-[26px] leading-none tracking-tight">{data.guestCount}</b>
            <span className="text-[11.5px] text-v3-muted">ajoutés</span>
          </Link>
          <Link
            to="/app/e/$id/statistiques"
            params={{ id }}
            className="flex flex-col gap-0.5 rounded-feuille border border-v3-border bg-white px-3.5 py-3.5"
          >
            <span className="text-[12.5px] font-semibold text-v3-muted">Réponses</span>
            <b className="mt-2 text-[26px] leading-none tracking-tight">
              {data.responseCount > 0 ? data.confirmedCount + data.declinedCount : "—"}
            </b>
            <span className="text-[11.5px] text-v3-muted">
              {data.responseCount > 0 ? "reçues" : "après publication"}
            </span>
          </Link>
          <Link
            to="/app/e/$id/partage"
            params={{ id }}
            className="flex flex-col gap-0.5 rounded-feuille border border-v3-border bg-white px-3.5 py-3.5"
          >
            <span className="text-[12.5px] font-semibold text-v3-muted">Aperçus</span>
            <b className="mt-2 text-[26px] leading-none tracking-tight">
              {data.pageViews || "—"}
            </b>
            <span className="text-[11.5px] text-v3-muted">
              {data.pageViews > 0 ? "visites" : "lien de relecture"}
            </span>
          </Link>
        </div>
      )}

      {/* Shortcuts */}
      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-[18px] font-bold tracking-tight">Raccourcis</h2>
        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-v3-muted">
          <span className="grid size-[18px] place-items-center rounded-pilule bg-v3-gold text-v3-ink">
            <Sparkles size={10} strokeWidth={2.4} />
          </span>
          {isPremium ? "Premium actif" : premiumPrice ? `Premium · ${premiumPrice}` : "Premium"}
        </span>
      </div>
      <div className="-mx-5 mt-2 flex gap-1.5 overflow-x-auto px-5 pb-1.5 scrollbar-none" style={{ scrollSnapType: "x mandatory", scrollPadding: "0 20px" }}>
        {shortcuts.map((s) => (
          <Link
            key={s.label}
            to={s.to}
            params={{ id }}
            className="flex w-[72px] shrink-0 snap-start flex-col items-center gap-2 text-center"
          >
            <span className="relative grid size-[60px] place-items-center rounded-pilule border border-v3-border bg-white">
              <s.Icon className="size-[22px]" strokeWidth={1.8} />
              {s.premium && (
                <span className="absolute -bottom-1 -right-1 grid size-[22px] place-items-center rounded-pilule border-2 border-v3-bg bg-v3-gold text-v3-ink">
                  <Sparkles size={11} strokeWidth={2.4} />
                </span>
              )}
            </span>
            <span className="text-[12px] font-semibold">{s.label}</span>
          </Link>
        ))}
      </div>

      {/* Preparation checklist */}
      {loading && <ChecklistSkeleton />}
      {checklistSteps.length > 0 && (
        <>
          <div className="mt-6 flex items-center justify-between">
            <h2 className="text-[18px] font-bold tracking-tight">Votre préparation</h2>
            <span className="text-[13px] font-semibold text-v3-muted">{doneCount} sur {checklistSteps.length}</span>
          </div>
          <div className="mt-2.5 rounded-feuille border border-v3-border bg-white px-4">
            {checklistSteps.map((step, i) => (
              <div
                key={step.key}
                className={`flex items-center gap-3 py-3.5 ${i > 0 ? "border-t border-[#F1ECE8]" : ""}`}
              >
                <span className={`grid size-7 shrink-0 place-items-center rounded-pilule ${
                  step.done ? "bg-v3-ink text-white" : "border-2 border-dashed border-v3-border-soft"
                }`}>
                  {step.done && <Check size={14} strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block text-[15px]">{step.label}</b>
                  {(step as any).subtitle && (
                    <span className="text-[12.5px] text-v3-muted">{(step as any).subtitle}</span>
                  )}
                </span>
                <ChevronRight size={18} strokeWidth={1.8} className="shrink-0 text-v3-hover" />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
