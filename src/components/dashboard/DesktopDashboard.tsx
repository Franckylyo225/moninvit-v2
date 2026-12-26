import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Eye,
  Heart,
  ImageIcon,
  Lock,
  MapPin,
  Palette,
  Pencil,
  Plus,
  QrCode,
  Share2,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { ErrorState, GoldDot } from "@/components/organisation/ui";
import { StepRow } from "@/components/organisation/StepRow";
import { ChecklistSkeleton, SkeletonRegion, StatTilesSkeleton } from "@/components/app/skeletons";
import { getOwnProfile } from "@/lib/dashboard.functions";
import type { DashboardData } from "@/lib/event.functions";
import type { OpenEvent } from "@/lib/event-editor-context";
import type { getEventOffer } from "@/lib/offers.functions";
import { organisationQuery } from "@/lib/event-queries";
import { familyCopy, premiumToolsLabel } from "@/lib/family-copy";
import { formatPrice } from "@/lib/offer.functions";
import { daysBetween, formatFcfa, formatShortDate, summarizeBudget } from "@/lib/organisation";
import {
  dueLabel,
  milestoneProgress,
  nextMilestones,
  TOOL_LABEL,
  type Milestone,
  type premiumFirstStep,
} from "@/lib/preparation";

type EventOffer = Awaited<ReturnType<typeof getEventOffer>>;

const nf = new Intl.NumberFormat("fr-FR");
const plural = (n: number, one: string, many: string) => `${nf.format(n)} ${n > 1 ? many : one}`;

const inkButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-pilule bg-v3-ink px-5 text-[14px] font-bold text-white transition hover:bg-[#2A221E] active:scale-[0.98]";
const lineButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-pilule border border-v3-border-soft bg-white px-5 text-[14px] font-bold transition hover:bg-v3-bg active:scale-[0.98]";

export interface DesktopDashboardProps {
  event: OpenEvent;
  title: string;
  dateLabel: string;
  themeName: string | null;
  today: string;
  past: boolean;
  data: DashboardData | null | undefined;
  loading: boolean;
  onRetry: () => void;
  offer: EventOffer | null | undefined;
  steps: Milestone[];
  firstStep: ReturnType<typeof premiumFirstStep>;
}

/**
 * Tableau de bord à partir de 1024 px. Mêmes chiffres, mêmes étapes et mêmes
 * règles que la version mobile (voir accueil.tsx) ; seule la mise en page
 * change, avec les outils Premium résumés quand l'événement les a.
 */
export function DesktopDashboard({
  event,
  title,
  dateLabel,
  themeName,
  today,
  past,
  data,
  loading,
  onRetry,
  offer,
  steps,
  firstStep,
}: DesktopDashboardProps) {
  const id = event.id;
  const isPremium = event.tier === "premium";
  const published = event.isPublished;
  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getOwnProfile(),
    staleTime: 5 * 60_000,
  });
  const firstName = profile?.profile?.user_first_name?.trim();
  const hello = new Date().getHours() < 18 ? "Bonjour" : "Bonsoir";

  // Dans la colonne de droite en Premium, en bas sinon (Premium y prend sa place).
  const pageCard = (
    <PageCard
      event={event}
      title={title}
      themeName={themeName}
      onlineUntil={offer?.onlineUntil ?? null}
    />
  );

  return (
    <div className="px-8 pt-4 xl:px-10">
      <header className="flex min-h-11 items-center gap-3">
        <h1 className="flex min-w-0 flex-1 items-center gap-2 text-[30px] leading-tight font-bold tracking-tight">
          <span className="truncate">{firstName ? `${hello}, ${firstName}` : hello}</span>
          {event.kind === "mariage" && (
            <Heart
              size={22}
              strokeWidth={2}
              className="shrink-0 text-framboise-500"
              aria-hidden="true"
            />
          )}
        </h1>
        {published ? (
          event.slug && (
            <a href={`/e/${event.slug}`} target="_blank" rel="noopener" className={lineButton}>
              <Eye size={17} strokeWidth={1.9} aria-hidden="true" />
              Voir ma page
            </a>
          )
        ) : (
          <Link
            to="/app/e/$id/offre"
            params={{ id }}
            search={{ intent: "publish", from: `/app/e/${id}/accueil` }}
            className="inline-flex h-11 items-center rounded-pilule bg-framboise-500 px-5 text-[14px] font-bold text-white transition hover:bg-framboise-600 active:scale-[0.98]"
          >
            Publier ma page
          </Link>
        )}
      </header>

      <Hero
        event={event}
        title={title}
        dateLabel={dateLabel}
        days={event.eventDate ? daysBetween(today, event.eventDate) : null}
      />

      {!data && !loading && <ErrorState onRetry={onRetry} />}
      {loading && (
        <SkeletonRegion className="mt-4.5">
          <StatTilesSkeleton />
          <ChecklistSkeleton />
        </SkeletonRegion>
      )}

      {data && published && (
        <div className="mt-4.5 grid grid-cols-4 gap-3">
          <Tile
            id={id}
            to="invites"
            label="Invités"
            Icon={Users}
            value={data.guestCount}
            caption={data.guestCount > 1 ? "ajoutés" : "ajouté"}
          />
          <Tile
            id={id}
            to="statistiques"
            label="Viennent"
            Icon={Check}
            tone="text-[#168058]"
            value={data.confirmedCount}
            caption={plural(data.confirmedHeads, "personne attendue", "personnes attendues")}
          />
          <Tile
            id={id}
            to="invites"
            label="En attente"
            Icon={Clock}
            tone="text-[#99621E]"
            value={data.pendingCount}
            caption={data.pendingCount > 0 && !past ? "à relancer" : "sans réponse"}
          />
          <Tile
            id={id}
            to="partage"
            label="Vues"
            Icon={Eye}
            tone="text-framboise-500"
            value={data.pageViews}
            caption="depuis la publication"
          />
        </div>
      )}

      {data && published && firstStep && <FirstStep id={id} step={firstStep} />}

      {/* Trois colonnes sur grand écran : l'avancement, le suivi, puis l'appui.
          Entre 1024 et 1280 px, l'appui passe sous l'avancement. */}
      {data && (
        <div className="mt-4.5 grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] grid-rows-[auto_1fr] items-start gap-4.5 xl:grid-rows-none xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <Preparation id={id} steps={steps} event={event} today={today} past={past} />
          <div className="row-span-2 grid min-w-0 grid-cols-1 gap-4.5 xl:row-span-1">
            {published ? (
              <Answers id={id} data={data} />
            ) : (
              <Card title="Invités" aside={<CardLink id={id} to="invites" label="Voir la liste" />}>
                <p className="flex items-baseline gap-2">
                  <b className="text-[32px] leading-none tracking-tight">
                    {nf.format(data.guestCount)}
                  </b>
                  <span className="text-[13.5px] text-v3-muted">
                    {data.guestCount > 1 ? "ajoutés" : "ajouté"}
                  </span>
                </p>
                <p className="mt-2 text-[13.5px] leading-snug text-v3-muted">
                  Ajoutez-les un par un, ou importez votre liste depuis un fichier.
                </p>
                <Link to="/app/e/$id/invites" params={{ id }} className={`${lineButton} mt-4`}>
                  <Plus size={17} strokeWidth={2} aria-hidden="true" />
                  Ajouter des invités
                </Link>
              </Card>
            )}
            {isPremium && <TasksCard event={event} today={today} />}
            {!past && pageCard}
          </div>
          <aside aria-label="Outils et raccourcis" className="grid min-w-0 grid-cols-1 gap-4.5">
            {!isPremium && !past && <PremiumCard id={id} kind={event.kind} offer={offer} />}
            {isPremium && <BudgetAndBook event={event} />}
            <Shortcuts
              id={id}
              past={past}
              published={!!published}
              gallery={event.kind !== "entreprise"}
            />
          </aside>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- événement --- */

function Hero({
  event,
  title,
  dateLabel,
  days,
}: {
  event: OpenEvent;
  title: string;
  dateLabel: string;
  days: number | null;
}) {
  return (
    <section
      aria-label="Votre événement"
      className="relative mt-5 h-[280px] overflow-hidden rounded-[30px] text-white"
      style={{
        background: event.heroImageUrl
          ? "#16110F"
          : "linear-gradient(120deg,#16110F 30%,#4A3B35 100%)",
      }}
    >
      {event.heroImageUrl && (
        <img
          src={event.heroImageUrl}
          alt=""
          className="absolute inset-y-0 right-0 h-full w-[68%] object-cover object-[50%_30%]"
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background: event.heroImageUrl
            ? "linear-gradient(90deg,#16110F 32%,rgba(22,17,15,.72) 50%,rgba(22,17,15,.05) 82%)"
            : "radial-gradient(70% 120% at 100% 0%,rgba(232,32,80,.24),rgba(232,32,80,0) 60%)",
        }}
      />
      <div className="relative flex h-full max-w-[70%] flex-col items-start px-9 py-7">
        {event.isPublished ? (
          <span className="inline-flex h-7 items-center gap-1.5 rounded-pilule bg-[#168058] px-3 text-[12.5px] font-bold">
            <i className="size-[7px] rounded-pilule bg-white" />
            En ligne
          </span>
        ) : (
          <span className="inline-flex h-7 items-center gap-1.5 rounded-pilule border border-white/30 bg-v3-ink/45 px-3 text-[12.5px] font-bold">
            <Lock size={12} strokeWidth={2.2} aria-hidden="true" />
            Brouillon privé
          </span>
        )}
        <b className="mt-auto line-clamp-2 font-titre text-[46px] leading-[1.05] font-semibold">
          {title}
        </b>
        <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14.5px] font-semibold">
          {dateLabel && (
            <span className="inline-flex items-center gap-2">
              <CalendarDays size={16} strokeWidth={1.9} aria-hidden="true" />
              {dateLabel}
            </span>
          )}
          {event.city && (
            <span className="inline-flex items-center gap-2">
              <MapPin size={16} strokeWidth={1.9} aria-hidden="true" />
              {event.city}
            </span>
          )}
        </p>
        <div className="mt-4.5 flex gap-2.5">
          <Link
            to="/app/e/$id/page"
            params={{ id: event.id }}
            search={{ edit: true }}
            className="inline-flex h-11 items-center gap-2 rounded-pilule bg-white px-5 text-[14px] font-bold text-v3-ink transition active:scale-[0.98]"
          >
            <Pencil size={16} strokeWidth={1.9} aria-hidden="true" />
            Modifier ma page
          </Link>
          {event.isPublished ? (
            <Link
              to="/app/e/$id/partage"
              params={{ id: event.id }}
              className="inline-flex h-11 items-center gap-2 rounded-pilule border border-white/35 bg-white/15 px-5 text-[14px] font-bold backdrop-blur transition active:scale-[0.98]"
            >
              <Share2 size={16} strokeWidth={1.9} aria-hidden="true" />
              Partager
            </Link>
          ) : (
            <Link
              to="/app/e/$id/page"
              params={{ id: event.id }}
              className="inline-flex h-11 items-center gap-2 rounded-pilule border border-white/35 bg-white/15 px-5 text-[14px] font-bold backdrop-blur transition active:scale-[0.98]"
            >
              <Eye size={16} strokeWidth={1.9} aria-hidden="true" />
              Voir ma page
            </Link>
          )}
        </div>
      </div>
      {days !== null && (
        <span className="absolute top-6 right-6 flex min-w-[76px] flex-col items-center rounded-[18px] border border-white/25 bg-v3-ink/55 px-4 py-2.5 backdrop-blur">
          {days > 0 ? (
            <>
              <b className="text-[28px] leading-none">{days}</b>
              <span className="mt-1 text-[12px] font-semibold">{days > 1 ? "jours" : "jour"}</span>
            </>
          ) : (
            <b className="text-[14px]">{days === 0 ? "Jour J" : "Terminé"}</b>
          )}
        </span>
      )}
    </section>
  );
}

/* ----------------------------------------------------------------- cartes --- */

function Card({
  title,
  premium,
  aside,
  children,
}: {
  title: string;
  premium?: boolean;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[26px] border border-v3-border bg-white p-6">
      <div className="mb-4 flex min-h-6 items-center gap-2">
        <h2 className="text-[18px] font-bold tracking-tight">{title}</h2>
        {premium && <GoldDot size={18} />}
        <span className="flex-1" />
        {aside}
      </div>
      {children}
    </section>
  );
}

function CardLink({
  id,
  to,
  label,
}: {
  id: string;
  to: "invites" | "statistiques" | "organisation" | "planning" | "budget" | "livre-or";
  label: string;
}) {
  return (
    <Link
      to={`/app/e/$id/${to}` as "/app/e/$id/accueil"}
      params={{ id }}
      className="-my-2.5 inline-flex h-11 items-center gap-0.5 text-[13.5px] font-semibold hover:underline"
    >
      {label}
      <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
    </Link>
  );
}

function Tile({
  id,
  to,
  label,
  Icon,
  tone = "text-v3-ink",
  value,
  caption,
}: {
  id: string;
  to: "invites" | "statistiques" | "partage";
  label: string;
  Icon: LucideIcon;
  tone?: string;
  value: number;
  caption: string;
}) {
  return (
    <Link
      to={`/app/e/$id/${to}` as "/app/e/$id/accueil"}
      params={{ id }}
      className="rounded-feuille border border-v3-border bg-white p-5 transition-colors hover:border-v3-hover"
    >
      <span className="flex items-center justify-between text-[13.5px] font-semibold text-v3-muted">
        {label}
        <Icon size={18} strokeWidth={1.9} className={tone} aria-hidden="true" />
      </span>
      <b className="mt-1.5 block text-[32px] leading-tight tracking-tight">{nf.format(value)}</b>
      <span className="text-[12.5px] text-v3-muted">{caption}</span>
    </Link>
  );
}

/** Toutes les étapes, la prochaine en avant. Même source que la page Organisation. */
function Preparation({
  id,
  steps,
  event,
  today,
  past,
}: {
  id: string;
  steps: Milestone[];
  event: OpenEvent;
  today: string;
  past: boolean;
}) {
  const progress = milestoneProgress(steps);
  const upNext = nextMilestones(steps, event.eventDate, today, steps.length);
  // « Publier » est déjà le bouton principal, en haut de l'écran.
  const next = upNext.find((m) => m.id !== "publier");
  // À faire par échéance, puis ce qui attend une autre étape, puis ce qui est fait.
  const rest = steps.filter((m) => !upNext.includes(m));
  const ordered = past
    ? steps.filter((m) => m.done)
    : [...upNext, ...rest.filter((m) => !m.done), ...rest.filter((m) => m.done)];
  return (
    <Card
      title="Votre préparation"
      aside={
        <span className="text-[13.5px] font-semibold text-v3-muted">
          {progress.done} sur {progress.total}
        </span>
      }
    >
      <div className="h-2 overflow-hidden rounded-pilule bg-[#F1ECE8]">
        <div
          className="h-full rounded-pilule bg-framboise-500"
          style={{ width: `${progress.pct}%` }}
        />
      </div>
      <p className="mt-2.5 text-[13.5px] text-v3-muted">
        {past
          ? "Votre événement est passé. Vos listes restent disponibles."
          : progress.done === progress.total
            ? event.kind === "hommage"
              ? "Tout est prêt."
              : "Tout est prêt. Il ne reste qu'à profiter de votre événement."
            : !event.isPublished && event.tier === "premium"
              ? "Premium est actif. Votre page reste privée jusqu'à la publication."
              : !event.isPublished
                ? "Votre page reste privée jusqu'à la publication."
                : "Les prochaines étapes, dans l'ordre où elles arrivent."}
      </p>
      <div className="-mx-2 mt-3">
        {ordered.map((m, i) => (
          <div key={m.id} className={m === next ? "rounded-carte bg-[#FFF0F3]" : ""}>
            <StepRow
              id={id}
              m={m}
              first={i === 0 || m === next || ordered[i - 1] === next}
              today={today}
            />
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Où en sont les réponses, avec les chiffres de la liste d'invités. */
function Answers({ id, data }: { id: string; data: DashboardData }) {
  const rows = [
    { label: "Viennent", n: data.confirmedCount, color: "#168058" },
    { label: "En attente", n: data.pendingCount, color: "#E9B949" },
    { label: "Ne viennent pas", n: data.declinedCount, color: "#CFC6C0" },
  ];
  const total = rows.reduce((s, r) => s + r.n, 0);
  const answered = data.responseCount;
  const R = 44;
  const C = 2 * Math.PI * R;
  let from = 0;
  return (
    <Card title="Réponses" aside={<CardLink id={id} to="statistiques" label="Détails" />}>
      {total === 0 ? (
        <p className="text-[14px] leading-snug text-v3-muted">
          Ajoutez vos invités pour suivre leurs réponses ici.
        </p>
      ) : (
        <div className="flex flex-col items-center gap-5 min-[1400px]:flex-row min-[1400px]:gap-6">
          <div className="relative size-[124px] shrink-0">
            <svg viewBox="0 0 108 108" className="size-full -rotate-90" aria-hidden="true">
              {rows.map((r) => {
                const len = (r.n / total) * C;
                const seg = (
                  <circle
                    key={r.label}
                    cx="54"
                    cy="54"
                    r={R}
                    fill="none"
                    stroke={r.color}
                    strokeWidth="15"
                    strokeDasharray={`${len} ${C - len}`}
                    strokeDashoffset={-from}
                  />
                );
                from += len;
                return r.n > 0 ? seg : null;
              })}
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center">
              <b className="text-[22px] leading-none tracking-tight">
                {Math.round((answered / total) * 100)} %
              </b>
              <span className="mt-1 text-[11.5px] text-v3-muted">ont répondu</span>
            </span>
          </div>
          <dl className="flex w-full min-w-0 flex-col gap-2.5 text-[14px] min-[1400px]:flex-1">
            {rows.map((r) => (
              <div key={r.label} className="flex items-center gap-2">
                <i
                  className="size-2.5 shrink-0 rounded-[3px]"
                  style={{ background: r.color }}
                  aria-hidden="true"
                />
                <dt className="min-w-0 flex-1">{r.label}</dt>
                <dd className="font-bold">{nf.format(r.n)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {data.unlistedCount > 0 && (
        <p className="mt-4 text-[13px] leading-snug text-v3-muted">
          {data.unlistedCount > 1
            ? `Dont ${nf.format(data.unlistedCount)} réponses de personnes hors de votre liste d'invités.`
            : "Dont 1 réponse d'une personne hors de votre liste d'invités."}
        </p>
      )}
    </Card>
  );
}

/** Premium, avec son vrai prix. Un signal, pas l'action principale de l'écran. */
function PremiumCard({
  id,
  kind,
  offer,
}: {
  id: string;
  kind: OpenEvent["kind"];
  offer: EventOffer | null | undefined;
}) {
  const standard = offer?.tier === "standard";
  const price = formatPrice(offer ? (standard ? offer.upgradePrice : offer.prices.premium) : null);
  return (
    <section className="rounded-[26px] border border-[#EFE3CB] bg-[#FDF8EE] p-6">
      <span className="flex items-center gap-2 text-[12.5px] font-bold text-[#8A5718]">
        <GoldDot size={20} />
        MonInvit Premium
      </span>
      <h2 className="mt-2.5 text-[20px] leading-tight font-bold tracking-tight">
        Simplifiez vos préparatifs
      </h2>
      <p className="mt-1.5 text-[13.5px] leading-snug text-v3-muted">
        {premiumToolsLabel(kind)}, au même endroit que vos invités.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link
          to="/app/e/$id/offre"
          params={{ id }}
          search={{ target: "premium", from: `/app/e/${id}/accueil` }}
          className={inkButton}
        >
          Découvrir Premium
        </Link>
        {price && (
          <span className="text-[13px] text-v3-muted">
            <b className="text-v3-ink">{price}</b> ·{" "}
            {standard ? "la différence avec Standard" : "paiement unique"}
          </span>
        )}
      </div>
    </section>
  );
}

/** Premium actif, aucun outil encore ouvert : une première action. */
function FirstStep({
  id,
  step,
}: {
  id: string;
  step: NonNullable<ReturnType<typeof premiumFirstStep>>;
}) {
  return (
    <section className="mt-4.5 flex items-center gap-5 rounded-[26px] border border-[#EFE3CB] bg-[#FDF8EE] p-6">
      <GoldDot size={40} />
      <div className="min-w-0 flex-1">
        <span className="text-[12.5px] font-bold text-[#8A5718]">Premium est actif</span>
        <h2 className="text-[18px] font-bold tracking-tight">{step.title}</h2>
        <p className="mt-0.5 text-[13.5px] text-v3-muted">{step.text}</p>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        {step.others.map((t) => (
          <Link
            key={t}
            to={`/app/e/$id/${t}` as "/app/e/$id/accueil"}
            params={{ id }}
            className="inline-flex h-11 items-center text-[13.5px] font-bold underline underline-offset-[3px]"
          >
            {TOOL_LABEL[t]}
          </Link>
        ))}
        <Link
          to={`/app/e/$id/${step.tool}` as "/app/e/$id/accueil"}
          params={{ id }}
          className={inkButton}
        >
          {step.cta}
        </Link>
      </div>
    </section>
  );
}

/** Les prochaines tâches du planning. Rien de commencé : l'étape est déjà proposée. */
function TasksCard({ event, today }: { event: OpenEvent; today: string }) {
  const id = event.id;
  const { data: org } = useQuery(organisationQuery(id));
  const tasks = org?.planning?.tasks ?? [];
  if (tasks.length === 0) return null;
  const done = tasks.filter((t) => t.done).length;
  const todo = tasks
    .filter((t) => !t.done)
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"))
    .slice(0, 4);
  return (
    <Card title="À faire" premium aside={<CardLink id={id} to="planning" label="Planning" />}>
      <div className="flex items-center gap-3">
        <Meter pct={(done / tasks.length) * 100} />
        <b className="text-[13.5px] tabular-nums">
          {done} / {tasks.length}
        </b>
      </div>
      <ul className="mt-2">
        {todo.map((t) => (
          <li
            key={t.id}
            className="flex min-h-11 items-center gap-3 border-t border-[#F1ECE8] py-2 first:border-t-0"
          >
            <span className="min-w-0 flex-1 text-[14px] leading-snug font-semibold">{t.title}</span>
            {t.dueDate && (
              <span className="shrink-0 text-[12px] font-semibold text-v3-muted">
                {dueLabel(t.dueDate, today)}
              </span>
            )}
          </li>
        ))}
      </ul>
      {todo.length === 0 && (
        <p className="mt-3 text-[13.5px] text-v3-muted">Toutes vos tâches sont faites.</p>
      )}
    </Card>
  );
}

/** Budget et livre d'or en résumé. Chargés seulement ici, en Premium. */
function BudgetAndBook({ event }: { event: OpenEvent }) {
  const id = event.id;
  const { data: org } = useQuery(organisationQuery(id));
  if (!org) return null;
  const budget = org.budget ? summarizeBudget(org.budget) : null;
  const words = familyCopy(event.kind);
  const showBudget = !!budget && (budget.planned > 0 || budget.spent > 0);
  const showBook = org.stats.guestbookCount > 0;
  return (
    <>
      {showBudget && budget && (
        <Card title="Budget" premium aside={<CardLink id={id} to="budget" label="Détails" />}>
          <p>
            <b className="text-[26px] tracking-tight">{formatFcfa(budget.spent)}</b>{" "}
            <span className="text-[13.5px] text-v3-muted">sur {formatFcfa(budget.planned)}</span>
          </p>
          <div className="my-3 flex">
            <Meter pct={budget.pct} />
          </div>
          <dl className="space-y-1.5 text-[13.5px]">
            <div className="flex justify-between gap-3">
              <dt className="text-v3-muted">Reste sur le budget</dt>
              <dd className="shrink-0 font-bold">{formatFcfa(budget.remaining)}</dd>
            </div>
            {budget.nextDue && (
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-v3-muted">Prochain paiement</dt>
                <dd className="truncate font-bold">
                  {budget.nextDue.label}
                  {budget.nextDue.dueDate ? ` · ${formatShortDate(budget.nextDue.dueDate)}` : ""}
                </dd>
              </div>
            )}
          </dl>
        </Card>
      )}
      {showBook && (
        <section className="rounded-[26px] bg-v3-ink p-6 text-white">
          <span className="text-[12.5px] font-bold text-v3-gold">
            {words.guestbookTitle} · {plural(org.stats.guestbookCount, "message", "messages")}
          </span>
          {org.stats.latestGuestbook && (
            <p className="mt-3 line-clamp-4 font-titre text-[20px] leading-[1.35] italic">
              « {org.stats.latestGuestbook} »
            </p>
          )}
          <Link
            to="/app/e/$id/livre-or"
            params={{ id }}
            className="mt-4 inline-flex h-11 items-center rounded-pilule border border-white/35 bg-white/15 px-5 text-[14px] font-bold"
          >
            Lire
          </Link>
        </section>
      )}
    </>
  );
}

/** Raccourcis : des pages et des réglages qui existent déjà, à un clic. */
function Shortcuts({
  id,
  past,
  published,
  gallery,
}: {
  id: string;
  past: boolean;
  published: boolean;
  /** Les pages d'entreprise n'ont pas de galerie. */
  gallery: boolean;
}) {
  const cls =
    "flex min-h-[52px] items-center gap-3 rounded-[14px] px-2 text-[14px] font-bold transition hover:bg-v3-bg";
  const icon = "grid size-10 shrink-0 place-items-center rounded-[13px]";
  const arrow = (
    <ChevronRight size={16} strokeWidth={2} className="text-v3-hover" aria-hidden="true" />
  );
  return (
    <Card title="Raccourcis">
      <div className="-mx-2 -mt-2">
        <Link to="/app/e/$id/invites" params={{ id }} className={cls}>
          <span className={`${icon} bg-[#E6F6EC] text-[#1F8A55]`}>
            <Users size={19} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">{past ? "Liste des invités" : "Gérer les invités"}</span>
          {arrow}
        </Link>
        <Link to="/app/e/$id/programme" params={{ id }} className={cls}>
          <span className={`${icon} bg-[#FFF4E0] text-[#9A6512]`}>
            <CalendarDays size={19} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">Programme</span>
          {arrow}
        </Link>
        {!past && gallery && (
          <Link
            to="/app/e/$id/page"
            params={{ id }}
            search={{ edit: true, sheet: "gallery" }}
            className={cls}
          >
            <span className={`${icon} bg-[#EEF1FB] text-[#3E66B0]`}>
              <ImageIcon size={19} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">Galerie photos</span>
            {arrow}
          </Link>
        )}
        <Link to="/app/e/$id/partage" params={{ id }} className={cls}>
          <span className={`${icon} bg-[#FDF0F3] text-framboise-700`}>
            <QrCode size={19} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">{published ? "Lien et QR code" : "Partage"}</span>
          {arrow}
        </Link>
      </div>
    </Card>
  );
}

function Meter({ pct }: { pct: number }) {
  return (
    <span className="block h-2 flex-1 overflow-hidden rounded-pilule bg-[#F1ECE8]">
      <span
        className="block h-full rounded-pilule bg-v3-ink"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
      />
    </span>
  );
}

/** La page d'invitation : son modèle, et le raccourci pour en changer. */
function PageCard({
  event,
  title,
  themeName,
  onlineUntil,
}: {
  event: OpenEvent;
  title: string;
  themeName: string | null;
  onlineUntil: string | null;
}) {
  const until = onlineUntil
    ? new Date(onlineUntil).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;
  return (
    <section className="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-[26px] border border-v3-border bg-white p-6">
      <span
        className="grid h-[96px] w-[72px] shrink-0 place-items-center overflow-hidden rounded-[16px] border-[3px] border-v3-ink bg-v3-bg text-center font-titre text-[11px] leading-tight"
        aria-hidden="true"
      >
        {event.heroImageUrl ? (
          <img src={event.heroImageUrl} alt="" className="size-full object-cover" />
        ) : (
          <span className="px-1">{title}</span>
        )}
      </span>
      <div className="min-w-[150px] flex-1">
        <h2 className="text-[18px] leading-snug font-bold tracking-tight">
          Votre page d'invitation
        </h2>
        <p className="mt-0.5 text-[13.5px] text-v3-muted">
          {themeName ? `Modèle ${themeName}` : "Choisissez un modèle"}
          {!event.isPublished
            ? " · visible de vous seulement"
            : until
              ? ` · en ligne jusqu'au ${until}`
              : " · en ligne"}
        </p>
      </div>
      <Link
        to="/app/e/$id/page"
        params={{ id: event.id }}
        search={{ edit: true, sheet: "theme" }}
        className={lineButton}
      >
        <Palette size={17} strokeWidth={1.9} aria-hidden="true" />
        Changer de modèle
      </Link>
    </section>
  );
}
