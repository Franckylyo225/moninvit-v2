import { useEffect, useRef } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ChevronsUpDown,
  CreditCard,
  FileText,
  HelpCircle,
  Home,
  LayoutGrid,
  ListOrdered,
  Lock,
  LogOut,
  MailCheck,
  Share2,
  User,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FAMILY_TINT, familyLabel } from "@/components/app/EventSwitcher";
import { GoldDot } from "@/components/organisation/ui";
import { familyCopy, premiumToolsLabel } from "@/lib/family-copy";
import { dashboardQuery, offerQuery } from "@/lib/event-queries";
import type { OpenEvent } from "@/lib/event-editor-context";
import { formatPrice } from "@/lib/offer.functions";
import { eventSection } from "@/lib/event-sections";

const SeatingIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="4" />
    <circle cx="12" cy="3.5" r="1.5" />
    <circle cx="12" cy="20.5" r="1.5" />
    <circle cx="3.5" cy="12" r="1.5" />
    <circle cx="20.5" cy="12" r="1.5" />
  </svg>
);

type Section =
  | "accueil"
  | "page"
  | "invites"
  | "statistiques"
  | "programme"
  | "partage"
  | "organisation"
  | "budget"
  | "planning"
  | "plan-de-table"
  | "livre-or";

/** Écran peu haut et souris : lignes plus basses, pour voir tout le menu. */
const COMPACT = "[@media(max-height:860px)_and_(pointer:fine)]:h-9";

interface Item {
  section: Section;
  label: string;
  Icon: LucideIcon | typeof SeatingIcon;
  premium?: boolean;
  count?: number;
}

/**
 * Menu permanent de l'espace événement, à partir de 1024 px. Mêmes pages que
 * le menu du bas et le tiroir du mobile, toutes à un clic. Les fonctions
 * Premium y restent visibles : sans Premium, elles mènent à leur présentation.
 */
export function EventSidebar({
  event,
  title,
  initials,
  email,
  unreadCount,
  onSwitch,
  onSignOut,
}: {
  event: OpenEvent;
  title: string;
  initials: string;
  email: string | null;
  unreadCount: number;
  onSwitch: () => void;
  onSignOut: () => void;
}) {
  const id = event.id;
  const navRef = useRef<HTMLElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = eventSection(pathname) || "accueil";
  const isPremium = event.tier === "premium";
  // Sur un écran peu haut le menu défile : la page ouverte y reste visible.
  useEffect(() => {
    const nav = navRef.current;
    const on = nav?.querySelector<HTMLElement>("[aria-current=page]");
    if (!nav || !on) return;
    const [n, r] = [nav.getBoundingClientRect(), on.getBoundingClientRect()];
    if (r.top < n.top) nav.scrollTop -= n.top - r.top + 44;
    else if (r.bottom > n.bottom) nav.scrollTop += r.bottom - n.bottom + 44;
  }, [current]);
  // Lu dans le cache, sans lancer de requête : le chiffre vient du tableau de bord.
  const { data: numbers } = useQuery({ ...dashboardQuery(id), enabled: false });
  const { data: offer } = useQuery({ ...offerQuery(id), enabled: !isPremium });
  const price = formatPrice(
    offer ? (offer.tier === "standard" ? offer.upgradePrice : offer.prices.premium) : null,
  );

  const main: Item[] = [
    { section: "accueil", label: "Tableau de bord", Icon: Home },
    { section: "page", label: "Ma page", Icon: FileText },
    { section: "invites", label: "Invités", Icon: Users, count: numbers?.guestCount },
    { section: "statistiques", label: "Réponses", Icon: MailCheck },
    { section: "programme", label: "Programme", Icon: ListOrdered },
    { section: "partage", label: "Partage et QR code", Icon: Share2 },
  ];
  const tools: Item[] = [
    { section: "organisation", label: "Vue d'ensemble", Icon: LayoutGrid },
    { section: "budget", label: "Budget", Icon: Wallet, premium: true },
    { section: "planning", label: "Planning", Icon: CalendarCheck, premium: true },
    // Un hommage n'a pas de plan de table dans ses étapes ; il reste dans Organisation.
    ...(event.kind === "hommage"
      ? []
      : [
          {
            section: "plan-de-table" as const,
            label: "Plan de table",
            Icon: SeatingIcon,
            premium: true,
          },
        ]),
    {
      section: "livre-or",
      // « Registre de condoléances » ne tient pas sur une ligne du menu.
      label: event.kind === "hommage" ? "Condoléances" : familyCopy(event.kind).guestbookTitle,
      Icon: BookOpen,
      premium: true,
    },
  ];

  const row = (item: Item) => {
    const on = current === item.section;
    return (
      <Link
        key={item.section}
        to={`/app/e/$id/${item.section}` as "/app/e/$id/accueil"}
        params={{ id }}
        aria-current={on ? "page" : undefined}
        className={`flex h-11 shrink-0 items-center gap-3 rounded-bouton px-3.5 text-[14.5px] transition-colors ${COMPACT} ${
          on
            ? "bg-[#FFF0F3] font-bold text-framboise-600"
            : "font-medium text-[#3A322E] hover:bg-v3-bg"
        }`}
      >
        <item.Icon className="size-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        {!!item.count && (
          <span className="rounded-pilule bg-[#F1ECE8] px-2 py-0.5 text-[11.5px] font-bold text-v3-muted">
            {item.count}
          </span>
        )}
        {item.premium && !isPremium && (
          <>
            <Lock size={14} strokeWidth={2} className="shrink-0 text-v3-hover" aria-hidden="true" />
            <span className="sr-only">avec Premium</span>
          </>
        )}
      </Link>
    );
  };

  const account = [
    { label: "Tous mes événements", Icon: CalendarDays, to: "/app" },
    { label: "Profil", Icon: User, to: "/app/profile" },
    { label: "Facturation et reçus", Icon: CreditCard, to: "/app/facturation" },
  ] as const;

  return (
    <aside className="sticky top-0 z-20 hidden h-dvh w-[268px] shrink-0 flex-col border-r border-v3-border bg-white lg:flex print:hidden">
      <div className="px-4 pt-5">
        <Link
          to="/app"
          aria-label="MonInvit, tous mes événements"
          className="inline-flex h-11 items-center rounded-bouton px-2"
        >
          <img
            src="/media/a53d13c7-logo-moninvit.png"
            alt=""
            width={132}
            height={28}
            className="h-7 w-auto"
          />
        </Link>
        <button
          type="button"
          onClick={onSwitch}
          aria-haspopup="dialog"
          aria-label={`Changer d'événement, actuellement ${title}`}
          className="mt-3 flex w-full items-center gap-3 rounded-carte border border-v3-border p-2.5 text-left transition-colors hover:bg-v3-bg"
        >
          <span
            className="size-11 shrink-0 overflow-hidden rounded-[12px]"
            style={{ background: FAMILY_TINT[event.kind] ?? FAMILY_TINT.entreprise }}
            aria-hidden="true"
          >
            {event.heroImageUrl && (
              <img src={event.heroImageUrl} alt="" className="size-full object-cover" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] text-v3-muted">
              {familyLabel(event.kind)} · {event.isPublished ? "En ligne" : "Brouillon"}
            </span>
            <b className="block truncate text-[14.5px]">{title}</b>
          </span>
          <ChevronsUpDown size={16} strokeWidth={1.9} className="shrink-0 text-v3-muted" />
        </button>
      </div>

      <nav
        ref={navRef}
        aria-label="Menu de l'événement"
        className="mt-4 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-4 pb-4"
      >
        {main.map(row)}
        <span className="mt-4 mb-1.5 flex shrink-0 items-center gap-2 px-3.5 text-[11px] font-bold tracking-wider text-v3-muted uppercase">
          Organisation
          {isPremium && (
            <span className="inline-flex items-center gap-1 rounded-pilule bg-[#FBF1E1] px-2 py-0.5 tracking-normal text-[#8A5718] normal-case">
              Premium actif
            </span>
          )}
        </span>
        {tools.map(row)}

        {/* Le tableau de bord et l'offre présentent déjà Premium : pas deux fois à l'écran. */}
        {!isPremium && current !== "accueil" && current !== "offre" && (
          <Link
            to="/app/e/$id/offre"
            params={{ id }}
            search={{ target: "premium", from: pathname }}
            className="mt-4 block shrink-0 rounded-carte border border-[#EFE3CB] bg-[#FDF8EE] p-3.5 transition-colors hover:bg-[#FBF1E1]"
          >
            <span className="flex items-center gap-1.5 text-[12px] font-bold text-[#8A5718]">
              <GoldDot size={18} />
              Premium
            </span>
            <b className="mt-1.5 block text-[13.5px] leading-snug">
              {premiumToolsLabel(event.kind)}
            </b>
            {price && (
              <span className="mt-0.5 block text-[12.5px] text-v3-muted">
                {price} · {offer?.tier === "standard" ? "la différence" : "paiement unique"}
              </span>
            )}
          </Link>
        )}
      </nav>

      <div className="flex flex-col gap-0.5 border-t border-v3-border px-4 py-3">
        <Link
          to="/app/notifications"
          className={`flex h-11 items-center gap-3 rounded-bouton px-3.5 text-[14.5px] font-medium text-[#3A322E] hover:bg-v3-bg ${COMPACT}`}
        >
          <Bell size={20} strokeWidth={1.8} aria-hidden="true" />
          <span className="flex-1">Notifications</span>
          {unreadCount > 0 && (
            <span className="rounded-pilule bg-framboise-500 px-2 py-0.5 text-[11.5px] font-bold text-white">
              {unreadCount}
              <span className="sr-only"> non lues</span>
            </span>
          )}
        </Link>
        <Link
          to="/app/help"
          className={`flex h-11 items-center gap-3 rounded-bouton px-3.5 text-[14.5px] font-medium text-[#3A322E] hover:bg-v3-bg ${COMPACT}`}
        >
          <HelpCircle size={20} strokeWidth={1.8} aria-hidden="true" />
          Aide sur WhatsApp
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger className="mt-1 flex h-14 w-full items-center gap-3 rounded-bouton px-2 text-left transition-colors hover:bg-v3-bg">
            <span className="grid size-10 shrink-0 place-items-center rounded-pilule bg-v3-ink text-[13px] font-bold text-white">
              {initials || "MI"}
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-[14px]">Mon compte</b>
              <span className="block truncate text-[12px] text-v3-muted">{email ?? ""}</span>
            </span>
            <ChevronsUpDown size={16} strokeWidth={1.9} className="shrink-0 text-v3-muted" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="start"
            className="w-[236px] rounded-carte border-v3-border bg-white p-1.5 font-site text-v3-ink"
          >
            {account.map((a) => (
              <DropdownMenuItem key={a.to} asChild className="h-11 rounded-[12px] px-3 text-[14px]">
                <Link to={a.to}>
                  <a.Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                  {a.label}
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator className="bg-v3-border" />
            <DropdownMenuItem
              onSelect={onSignOut}
              className="h-11 rounded-[12px] px-3 text-[14px] font-semibold text-framboise-700 focus:text-framboise-700"
            >
              <LogOut size={18} strokeWidth={1.8} aria-hidden="true" />
              Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
