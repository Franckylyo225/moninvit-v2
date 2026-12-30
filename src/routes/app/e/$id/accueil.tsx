import { eventName } from "@/lib/event-family";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  Sparkles,
  Pencil,
  BookOpen,
  QrCode,
  MoreHorizontal,
  X,
} from "lucide-react";
import { ReturningNotices } from "@/components/legacy/ReturningNotices";
import { StepRow } from "@/components/organisation/StepRow";
import { useEditorEvent } from "@/lib/event-editor-context";
import { dashboardQuery, offerQuery } from "@/lib/event-queries";
import { formatPrice } from "@/lib/offer.functions";
import { ChecklistSkeleton, SkeletonRegion, StatTilesSkeleton } from "@/components/app/skeletons";
import { daysBetween, todayIso } from "@/lib/organisation";
import { familyCopy } from "@/lib/family-copy";
import { useIsDesktop } from "@/hooks/use-desktop";
import { DesktopDashboard } from "@/components/dashboard/DesktopDashboard";
import { ErrorState } from "@/components/organisation/ui";
import {
  dueLabel,
  isPast,
  milestoneLink,
  milestoneProgress,
  milestones,
  nextMilestones,
  premiumFirstStep,
  premiumSuggestion,
  TOOL_LABEL,
  type Milestone,
  type PrepFacts,
  type PremiumTool,
} from "@/lib/preparation";

export const Route = createFileRoute("/app/e/$id/accueil")({
  head: () => ({ meta: [{ title: "Tableau de bord — MonInvit" }] }),
  // Préchargé dès le toucher du lien : les chiffres arrivent avec la page.
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(dashboardQuery(params.id));
  },
  component: DashboardPage,
});

const SeatingIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="12" r="4" />
    <circle cx="12" cy="3.5" r="1.5" />
    <circle cx="12" cy="20.5" r="1.5" />
    <circle cx="3.5" cy="12" r="1.5" />
    <circle cx="20.5" cy="12" r="1.5" />
  </svg>
);

function DashboardPage() {
  const { event, ceremonies, themes } = useEditorEvent();
  const desktop = useIsDesktop();
  const { id } = Route.useParams();

  // L'en-tête vient du gabarit (déjà chargé) : seuls les chiffres attendent.
  const { data, isPending: loading, refetch } = useQuery(dashboardQuery(id));

  const isMariage = event.kind === "mariage";
  const title = eventName(event.kind, event.partner1Name, event.partner2Name) || "Mon événement";

  const eventDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "";

  const eventCity = event.city || "";

  const daysUntil = event.eventDate ? daysBetween(todayIso(), event.eventDate) : null;

  const isPremium = event.tier === "premium";
  // Prix lus dans la grille tarifaire : Premium, ou la différence si Standard
  // est déjà acquis.
  const { data: offer } = useQuery(offerQuery(id));
  const premiumPrice = formatPrice(
    offer ? (offer.tier === "standard" ? offer.upgradePrice : offer.prices.premium) : null,
  );

  // « Votre préparation » : mêmes étapes et même avancement que la page
  // Organisation (lib/preparation.ts).
  const today = todayIso();
  const facts: PrepFacts | null = data
    ? {
        eventDate: event.eventDate ?? null,
        family: event.kind,
        tier: (event.tier ?? null) as PrepFacts["tier"],
        isPublished: !!event.isPublished,
        ceremonyCount: ceremonies.length,
        guestCount: data.guestCount,
        pendingCount: data.pendingCount,
        // Le plan de table ne concerne que les invités de la liste.
        confirmedCount: data.confirmedCount - data.unlistedConfirmed,
        ...data.prep,
      }
    : null;
  const steps = facts ? milestones(facts) : [];
  const progress = milestoneProgress(steps);
  // Avant publication, le bandeau rouge porte déjà « Publier » : la liste montre
  // la suite, avec ce que chaque étape attend.
  const unpublished = !event.isPublished;
  const upNext = unpublished
    ? [
        ...nextMilestones(steps, facts?.eventDate ?? null, today, 4).filter(
          (m) => m.id !== "publier",
        ),
        ...(isPast(event.eventDate ?? null, today)
          ? []
          : steps.filter((m) => m.blocked && !m.done)),
      ].slice(0, 3)
    : nextMilestones(steps, facts?.eventDate ?? null, today);
  const doneSteps = steps.filter((m) => m.done);
  const past = isPast(event.eventDate ?? null, today);
  const firstStep = facts ? premiumFirstStep(facts, today) : null;
  const suggestion = facts ? premiumSuggestion(facts, today) : null;
  const [dismissed, dismiss] = useDismissed(id);
  const [showDone, setShowDone] = useState(false);

  const shortcuts = [
    { label: "Plan de table", Icon: SeatingIcon, to: `/app/e/${id}/plan-de-table`, premium: true },
    {
      label: familyCopy(event.kind).guestbookTitle,
      Icon: BookOpen,
      to: `/app/e/${id}/livre-or`,
      premium: true,
    },
    { label: "Modifier", Icon: Pencil, to: `/app/e/${id}/edition` },
    { label: "QR code", Icon: QrCode, to: `/app/e/${id}/partage` },
    { label: "Plus", Icon: MoreHorizontal, to: `/app/e/${id}/organisation` },
  ];

  if (desktop) {
    return (
      <>
        <div className="px-8 pt-4 empty:hidden xl:px-10">
          <ReturningNotices eventId={id} />
        </div>
        <DesktopDashboard
          event={event}
          title={title}
          dateLabel={
            event.eventDate
              ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : ""
          }
          themeName={themes.find((t) => t.id === event.theme)?.name ?? null}
          today={today}
          past={past}
          data={data}
          loading={loading}
          onRetry={() => void refetch()}
          offer={offer}
          steps={steps}
          firstStep={firstStep}
        />
      </>
    );
  }

  return (
    <div className="px-5">
      <div className="mt-3 empty:hidden">
        <ReturningNotices eventId={id} />
      </div>
      {/* Hero photo card */}
      <div
        className="relative mt-3 overflow-hidden rounded-[30px]"
        style={{
          height: 280,
          // Sans couverture : fond sombre, pour que les textes blancs restent lisibles.
          background: event.heroImageUrl
            ? "#16110F"
            : "linear-gradient(160deg,#4A3B35 0%,#16110F 100%)",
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
            {daysUntil > 0 ? (
              <>
                <b className="text-[24px] leading-none">{daysUntil}</b>
                <span className="mt-0.5 text-[10px] font-semibold opacity-85">
                  {daysUntil > 1 ? "jours" : "jour"}
                </span>
              </>
            ) : (
              <b className="text-[12px]">{daysUntil === 0 ? "Jour J" : "Terminé"}</b>
            )}
          </span>
        )}

        {/* Bottom content */}
        <div className="absolute inset-x-4.5 bottom-4 flex items-end gap-3">
          <div className="min-w-0 flex-1 text-white">
            <span
              className="block font-titre text-[29px] font-bold leading-[1.05]"
              style={{ textShadow: "0 2px 14px rgba(0,0,0,.35)" }}
            >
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
                style={{ width: `${progress.pct}%` }}
              />
            </div>
            {!loading && progress.total > 0 && (
              <span className="text-[12.5px] font-bold">
                {progress.done}/{progress.total}
              </span>
            )}
            <Link
              to="/app/e/$id/offre"
              params={{ id }}
              search={{ intent: "publish", from: `/app/e/${id}/accueil` }}
              className="ml-1 inline-flex h-[44px] items-center rounded-pilule bg-v3-ink px-4.5 text-[14px] font-bold text-white"
            >
              Publier
            </Link>
          </div>
          {isPremium && (
            <p className="mt-3 text-[13px] leading-snug opacity-90">
              Premium est actif. Votre page reste privée jusqu'à la publication.
            </p>
          )}
        </div>
      )}

      {/* Premium actif, aucun outil encore ouvert : une première action. */}
      {event.isPublished && firstStep && !dismissed.has("first-step") && (
        <div className="relative mt-3.5 overflow-hidden rounded-[26px] bg-framboise-500 px-4.5 pt-4.5 pb-4 text-white">
          <div className="pointer-events-none absolute -top-[30px] -right-[30px] size-[140px] rounded-pilule border-[22px] border-white/12" />
          <button
            type="button"
            onClick={() => dismiss("first-step")}
            aria-label="Masquer cette suggestion"
            className="absolute top-2 right-2 grid size-11 place-items-center rounded-pilule text-white/85"
          >
            <X size={18} strokeWidth={2} />
          </button>
          <span className="text-[12px] font-bold tracking-wider opacity-90">PREMIUM EST ACTIF</span>
          <b className="mt-1.5 block pr-8 text-[21px] leading-[1.15] tracking-tight">
            {firstStep.title}
          </b>
          <p className="mt-1.5 text-[13.5px] leading-snug opacity-90">{firstStep.text}</p>
          <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              to={`/app/e/$id/${firstStep.tool}`}
              params={{ id }}
              className="inline-flex h-[44px] items-center rounded-pilule bg-v3-ink px-4.5 text-[14px] font-bold text-white"
            >
              {firstStep.cta}
            </Link>
            {firstStep.others.map((t) => (
              <Link
                key={t}
                to={`/app/e/$id/${t}`}
                params={{ id }}
                className="inline-flex h-11 items-center text-[13.5px] font-bold underline underline-offset-[3px]"
              >
                {TOOL_LABEL[t]}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Stats tiles */}
      {loading && (
        <SkeletonRegion className="mt-3.5">
          <StatTilesSkeleton />
        </SkeletonRegion>
      )}
      {!data && !loading && <ErrorState onRetry={() => void refetch()} />}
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
              {data.responseCount > 0 ? data.responseCount : "—"}
            </b>
            <span className="text-[11.5px] text-v3-muted">
              {data.responseCount > 0
                ? "reçues"
                : event.isPublished
                  ? "pas encore"
                  : "après publication"}
            </span>
          </Link>
          <Link
            to="/app/e/$id/partage"
            params={{ id }}
            className="flex flex-col gap-0.5 rounded-feuille border border-v3-border bg-white px-3.5 py-3.5"
          >
            <span className="text-[12.5px] font-semibold text-v3-muted">Aperçus</span>
            <b className="mt-2 text-[26px] leading-none tracking-tight">{data.pageViews || "—"}</b>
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
      <div
        className="-mx-5 mt-2 flex gap-1.5 overflow-x-auto px-5 pb-1.5 scrollbar-none"
        style={{ scrollSnapType: "x mandatory", scrollPadding: "0 20px" }}
      >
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

      {/* Votre préparation */}
      {loading && <ChecklistSkeleton />}
      {facts && steps.length > 0 && (
        <section aria-labelledby="prep-title">
          <div className="mt-6 flex items-center justify-between">
            <h2 id="prep-title" className="text-[18px] font-bold tracking-tight">
              Votre préparation
            </h2>
            {!unpublished && (
              <span className="text-[13px] font-semibold text-v3-muted">
                {progress.done} sur {progress.total}
              </span>
            )}
          </div>
          <div className="mt-2.5 overflow-hidden rounded-feuille border border-v3-border bg-white">
            {upNext.map((m, i) => (
              <StepRow key={m.id} id={id} m={m} first={i === 0} today={today} />
            ))}
            {upNext.length === 0 && (
              <p className="px-4 py-4 text-[14px] text-v3-muted">
                {past
                  ? "Votre événement est passé. Vos listes restent disponibles dans Organisation."
                  : progress.done === progress.total
                    ? "Tout est prêt. Il ne reste qu'à profiter de votre événement."
                    : unpublished
                      ? "Il ne reste qu'à publier votre page."
                      : "Les prochaines étapes arrivent avec les réponses de vos invités."}
              </p>
            )}
            {doneSteps.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setShowDone((v) => !v)}
                  aria-expanded={showDone}
                  className="flex min-h-[48px] w-full items-center gap-2 border-t border-[#F1ECE8] px-4 text-left text-[13.5px] font-semibold text-v3-muted"
                >
                  <span className="flex-1">
                    {doneSteps.length} étape{doneSteps.length > 1 ? "s" : ""} faite
                    {doneSteps.length > 1 ? "s" : ""}
                  </span>
                  <ChevronDown
                    size={17}
                    strokeWidth={2}
                    className={`transition-transform ${showDone ? "rotate-180" : ""}`}
                  />
                </button>
                {showDone &&
                  doneSteps.map((m) => (
                    <StepRow key={m.id} id={id} m={m} first={false} today={today} />
                  ))}
              </>
            )}
          </div>
          <Link
            to="/app/e/$id/organisation"
            params={{ id }}
            hash="etapes"
            className="mt-1 inline-flex h-11 items-center text-[13.5px] font-bold text-v3-ink underline underline-offset-[3px]"
          >
            Voir toute l'organisation
          </Link>

          {/* Standard : une suggestion Premium, discrète, qui se ferme. */}
          {suggestion && !dismissed.has(`suggest-${suggestion.tool}`) && (
            <PremiumHint
              id={id}
              tool={suggestion.tool}
              title={suggestion.title}
              text={suggestion.text}
              onClose={() => dismiss(`suggest-${suggestion.tool}`)}
            />
          )}
        </section>
      )}
    </div>
  );
}

/** Une étape : toute la ligne mène à l'endroit où l'on agit. */
/** Suggestion Premium pour un événement Standard : signal champagne, jamais un bouton d'action. */
function PremiumHint({
  id,
  tool,
  title,
  text,
  onClose,
}: {
  id: string;
  tool: PremiumTool;
  title: string;
  text: string;
  onClose: () => void;
}) {
  return (
    <div className="relative mt-3 rounded-feuille border border-v3-border bg-white py-3.5 pr-12 pl-4">
      <button
        type="button"
        onClick={onClose}
        aria-label="Masquer cette suggestion"
        className="absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-pilule text-v3-muted"
      >
        <X size={17} strokeWidth={2} />
      </button>
      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-v3-muted">
        <span className="grid size-[18px] place-items-center rounded-pilule bg-v3-gold text-v3-ink">
          <Sparkles size={10} strokeWidth={2.4} />
        </span>
        Avec Premium
      </span>
      <b className="mt-1 block text-[15px] leading-snug">{title}</b>
      <p className="mt-0.5 text-[13px] leading-snug text-v3-muted">{text}</p>
      <Link
        to={`/app/e/$id/${tool}`}
        params={{ id }}
        className="mt-1 inline-flex h-11 items-center text-[13.5px] font-bold text-v3-ink underline underline-offset-[3px]"
      >
        Découvrir
      </Link>
    </div>
  );
}

/** Suggestions fermées par l'organisateur, gardées sur cet appareil. */
function useDismissed(eventId: string): [Set<string>, (key: string) => void] {
  const storageKey = `moninvit.prep.dismissed.${eventId}`;
  const [set, setSet] = useState<Set<string>>(new Set());
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setSet(new Set(raw ? (JSON.parse(raw) as string[]) : []));
    } catch {
      /* stockage indisponible : rien n'est masqué */
    }
  }, [storageKey]);
  const dismiss = (key: string) =>
    setSet((prev) => {
      const next = new Set(prev).add(key);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...next]));
      } catch {
        /* sans stockage, la suggestion revient au prochain passage */
      }
      return next;
    });
  return [set, dismiss];
}
