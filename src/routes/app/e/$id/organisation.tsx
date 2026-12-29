import { familyCopy } from "@/lib/family-copy";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  BookOpen,
  Calendar,
  CalendarCheck,
  Clock,
  MessageCircle,
  QrCode,
  Share2,
  Users,
  Wallet,
} from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { useOrganisation } from "@/lib/use-organisation";
import { daysBetween, summarizeBudget, todayIso } from "@/lib/organisation";
import { milestoneLink, milestoneProgress, milestones, nextMilestones } from "@/lib/preparation";
import { StepRow } from "@/components/organisation/StepRow";
import { ErrorState, GoldDot, LoadingState } from "@/components/organisation/ui";
import { offerQuery, organisationQuery } from "@/lib/event-queries";
import { Columns, pageClass } from "@/components/app/desktop-columns";
import { useIsDesktop } from "@/hooks/use-desktop";
import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "@/lib/offer.functions";

export const Route = createFileRoute("/app/e/$id/organisation")({
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(organisationQuery(params.id));
  },
  head: () => ({ meta: [{ title: "Organisation — MonInvit" }] }),
  component: OrganisationPage,
});

const SeatingIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width="20"
    height="20"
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

type CardRoute =
  | "/app/e/$id/invites"
  | "/app/e/$id/programme"
  | "/app/e/$id/partage"
  | "/app/e/$id/plan-de-table"
  | "/app/e/$id/livre-or"
  | "/app/e/$id/budget"
  | "/app/e/$id/planning";

function formatTime(t: string | null): string {
  if (!t) return "";
  const [h, m] = t.split(":");
  return m && m !== "00" ? `${Number(h)} h ${m}` : `${Number(h)} h`;
}

function OrganisationPage() {
  const { id } = Route.useParams();
  const { event, ceremonies } = useEditorEvent();
  const org = useOrganisation(id, event.kind);
  const desktop = useIsDesktop();
  const { data: offer } = useQuery(offerQuery(id));

  if (org.status === "loading") return <LoadingState />;

  const today = todayIso();
  const stats = org.stats;
  const isPremium = event.tier === "premium";
  const premiumPrice = formatPrice(
    offer ? (offer.tier === "standard" ? offer.upgradePrice : offer.prices.premium) : null,
  );
  const daysLeft = event.eventDate ? daysBetween(today, event.eventDate) : null;

  const guestCount = stats?.guestCount ?? 0;
  const budget = summarizeBudget(org.budget);
  // Mêmes étapes et même avancement que le tableau de bord (lib/preparation).
  const steps = milestones({
    eventDate: event.eventDate,
    family: event.kind,
    tier: event.tier,
    isPublished: event.isPublished,
    ceremonyCount: ceremonies.length,
    guestCount,
    pendingCount: stats?.pendingCount ?? 0,
    confirmedCount: stats?.confirmedCount ?? 0,
    budgetPlanned: isPremium ? budget.planned : 0,
    planningTaskCount: isPremium ? org.planning.tasks.length : 0,
    tableCount: stats?.tableCount ?? 0,
    confirmedUnplaced: stats?.confirmedUnplaced ?? 0,
  });
  const progress = milestoneProgress(steps);
  // « Vos tâches » : le planning personnel, compté à part.
  const myTasks = org.planning.tasks;
  const myDone = myTasks.filter((t) => t.done).length;
  const myPct = myTasks.length > 0 ? Math.round((myDone / myTasks.length) * 100) : 0;

  // Prochaine échéance : la prochaine étape faisable, sinon la tâche personnelle la plus proche.
  const nextStep = nextMilestones(steps, event.eventDate, today, 1)[0] ?? null;
  const nextTask = nextStep
    ? null
    : ([...myTasks]
        .filter((t) => !t.done)
        .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"))[0] ?? null);
  const nextLink = nextStep
    ? milestoneLink(nextStep, id)
    : { to: "/app/e/$id/planning" as const, search: undefined };
  const nextTitle = nextStep?.title ?? nextTask?.title ?? null;

  const nextCeremony =
    [...ceremonies]
      .filter((c) => !c.date || c.date >= today)
      .sort((a, b) =>
        `${a.date ?? "9999"}${a.timeStart ?? ""}`.localeCompare(
          `${b.date ?? "9999"}${b.timeStart ?? ""}`,
        ),
      )[0] ?? null;

  const placedPct = guestCount > 0 ? Math.round(((stats?.placedCount ?? 0) / guestCount) * 100) : 0;
  const dots = 8;
  const filledDots = Math.round((placedPct / 100) * dots);

  // À droite sur ordinateur, sous l'avancement sur mobile.
  const stepsBlock = (
    <div>
      <h2 id="etapes" className="mt-5.5 mb-2.5 scroll-mt-4 lg:mt-0 text-[17px] font-bold">
        Les étapes
      </h2>
      <div className="overflow-hidden rounded-feuille border border-v3-border bg-white">
        {steps.map((m, i) => (
          <StepRow key={m.id} id={id} m={m} first={i === 0} today={today} />
        ))}
      </div>
    </div>
  );

  return (
    <div className={pageClass}>
      <div className="flex h-16 items-center gap-3">
        <h1 className="flex-1 text-[28px] font-bold tracking-tight lg:text-[30px]">Organisation</h1>
        {daysLeft !== null && daysLeft >= 0 && (
          <span className="inline-flex h-[30px] items-center rounded-pilule bg-v3-ink px-3 text-[13px] font-bold text-white">
            {daysLeft === 0 ? (event.kind === "hommage" ? "Aujourd'hui" : "Jour J") : `J-${daysLeft}`}
          </span>
        )}
      </div>

      {org.status === "error" ? (
        <ErrorState onRetry={org.reload} />
      ) : (
        <>
          <Columns desktop={desktop} label="Les étapes" className="mt-1" aside={stepsBlock}>
            {/* Avancement global */}
            <section className="mt-1 rounded-[26px] bg-v3-ink p-4.5 text-white">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] font-semibold opacity-75">Votre préparation</span>
                <b className="text-[22px]">{progress.pct} %</b>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-[8px] bg-white/15">
                <div className="h-full bg-framboise-500" style={{ width: `${progress.pct}%` }} />
              </div>
              <p className="mt-2 text-[12.5px] opacity-75">
                {progress.done} étape{progress.done > 1 ? "s" : ""} sur {progress.total}
              </p>
              {nextTitle && (
                <div className="mt-3.5 flex items-center gap-2.5 border-t border-white/12 pt-3">
                  <Clock size={18} strokeWidth={1.8} className="shrink-0 text-v3-gold" />
                  <span className="min-w-0 flex-1 text-[13px]">
                    <b>Prochaine échéance</b> · {nextTitle}
                  </span>
                  <Link
                    to={nextLink.to}
                    params={{ id }}
                    search={nextLink.search as never}
                    className="-my-2 inline-flex h-11 shrink-0 items-center text-[13px] font-bold underline underline-offset-[3px]"
                  >
                    Faire
                  </Link>
                </div>
              )}
            </section>

            {!desktop && stepsBlock}

            {/* L'essentiel */}
            <h2 className="mt-5.5 mb-2.5 text-[17px] font-bold">L'essentiel</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <HubCard
                id={id}
                to="/app/e/$id/invites"
                icon={<Users size={20} strokeWidth={1.8} />}
                title="Invités"
                value={String(stats?.confirmedCount ?? 0)}
                caption={`confirmés sur ${guestCount}`}
              >
                <Bar
                  pct={guestCount > 0 ? ((stats?.confirmedCount ?? 0) / guestCount) * 100 : 0}
                  color="#16110F"
                />
              </HubCard>
              <HubCard
                id={id}
                to="/app/e/$id/programme"
                icon={<Calendar size={20} strokeWidth={1.8} />}
                title="Programme"
                value={String(ceremonies.length)}
                caption={ceremonies.length > 1 ? "étapes" : "étape"}
              >
                <span className="mt-1.5 truncate text-[12px] text-v3-muted">
                  {nextCeremony
                    ? `Prochaine : ${nextCeremony.label || nextCeremony.name}${nextCeremony.timeStart ? `, ${formatTime(nextCeremony.timeStart)}` : ""}`
                    : "Ajoutez vos étapes"}
                </span>
              </HubCard>
              <HubCard
                id={id}
                to="/app/e/$id/partage"
                wide
                icon={<Share2 size={20} strokeWidth={1.8} />}
                title="Partage et QR code"
                value={event.isPublished ? "En ligne" : "Brouillon"}
                caption={
                  event.slug ? `moninvit.com/e/${event.slug}` : "Publiez pour obtenir le lien"
                }
              >
                <span className="mt-2.5 flex gap-1.5">
                  <span className="inline-flex h-[26px] items-center gap-1 rounded-pilule bg-[#E6F6EC] px-2.5 text-[12px] font-bold text-[#1F8A55]">
                    <MessageCircle size={13} strokeWidth={2} />
                    WhatsApp
                  </span>
                  <span className="inline-flex h-[26px] items-center gap-1 rounded-pilule bg-[#F1ECE8] px-2.5 text-[12px] font-bold text-[#4A423E]">
                    <QrCode size={13} strokeWidth={2} />
                    QR code
                  </span>
                </span>
              </HubCard>
            </div>

            {/* Premium */}
            <div className="mt-5.5 mb-2.5 flex items-center gap-2">
              <h2 className="flex-1 text-[17px] font-bold">Premium</h2>
              <span className="flex items-center gap-1.5 text-[12px] font-semibold text-v3-muted">
                <GoldDot />
                {isPremium
                  ? "Inclus dans votre offre"
                  : premiumPrice
                    ? `Avec Premium · ${premiumPrice}`
                    : "Avec Premium"}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pb-4">
              <HubCard
                id={id}
                to="/app/e/$id/plan-de-table"
                premium
                icon={<SeatingIcon />}
                title="Plan de table"
                value={String(stats?.placedCount ?? 0)}
                caption={`placés sur ${guestCount}`}
              >
                <span className="mt-2.5 flex gap-1" aria-hidden="true">
                  {Array.from({ length: dots }, (_, i) => (
                    <i
                      key={i}
                      className={`size-3.5 rounded-pilule ${i < filledDots ? "bg-v3-ink" : "border-[1.5px] border-[#CFC6C0]"}`}
                    />
                  ))}
                </span>
              </HubCard>
              <HubCard
                id={id}
                to="/app/e/$id/livre-or"
                premium
                icon={<BookOpen size={20} strokeWidth={1.8} />}
                title={familyCopy(event.kind).guestbookTitle}
                value={String(stats?.guestbookCount ?? 0)}
                caption={(stats?.guestbookCount ?? 0) > 1 ? "messages reçus" : "message reçu"}
              >
                {stats?.latestGuestbook && (
                  <span className="mt-1.5 line-clamp-2 text-[12px] text-v3-muted">
                    « {stats.latestGuestbook} »
                  </span>
                )}
              </HubCard>
              <HubCard
                id={id}
                to="/app/e/$id/budget"
                premium
                icon={<Wallet size={20} strokeWidth={1.8} />}
                title="Budget"
                value={budget.planned > 0 ? `${budget.pct} %` : "—"}
                caption={budget.planned > 0 ? "dépensé" : "à définir"}
              >
                <Bar pct={budget.pct} color="#E82050" />
              </HubCard>
              <HubCard
                id={id}
                to="/app/e/$id/planning"
                premium
                icon={<CalendarCheck size={20} strokeWidth={1.8} />}
                title="Planning"
                value={myTasks.length > 0 ? String(myDone) : "—"}
                caption={
                  myTasks.length > 0
                    ? `tâche${myDone > 1 ? "s" : ""} sur ${myTasks.length}`
                    : "vos tâches à créer"
                }
              >
                <Bar pct={myPct} color="#E82050" />
              </HubCard>
            </div>
          </Columns>
        </>
      )}
    </div>
  );
}

function Bar({ pct, color }: { pct: number; color: string }) {
  return (
    <span className="mt-2 block h-1.5 overflow-hidden rounded-[6px] bg-[#F1ECE8]">
      <span
        className="block h-full"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color }}
      />
    </span>
  );
}

function HubCard({
  id,
  to,
  icon,
  title,
  value,
  caption,
  premium,
  wide,
  children,
}: {
  id: string;
  to: CardRoute;
  icon: ReactNode;
  title: string;
  value: string;
  caption: string;
  premium?: boolean;
  wide?: boolean;
  children?: ReactNode;
}) {
  return (
    <Link
      to={to}
      params={{ id }}
      className={`flex min-h-[150px] min-w-0 flex-col gap-0.5 rounded-feuille border border-v3-border bg-white p-4 ${wide ? "col-span-2" : ""}`}
    >
      <span className="flex items-center gap-1.5">
        <span className="grid size-[38px] shrink-0 place-items-center rounded-[12px] bg-v3-bg">
          {icon}
        </span>
        {premium && (
          <span className="ml-auto">
            <GoldDot />
          </span>
        )}
      </span>
      <b className="mt-2.5 text-[15px]">{title}</b>
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
        <b className="text-[24px] leading-[1.15] tracking-[-0.02em]">{value}</b>
        <span className="min-w-0 break-words text-[12px] font-semibold text-v3-muted">
          {caption}
        </span>
      </span>
      {children}
    </Link>
  );
}
