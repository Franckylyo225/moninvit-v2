import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  CreditCard,
  HelpCircle,
  LogOut,
  Smartphone,
  User,
} from "lucide-react";
import { eventTitle, familyLabel, FAMILY_TINT } from "@/components/app/EventSwitcher";
import { supabase } from "@/integrations/supabase/client";
import { myEventsQuery } from "@/lib/event-queries";
import { clearAllDrafts } from "@/lib/local-drafts";
import { todayIso } from "@/lib/organisation";
import { useWedding } from "@/lib/wedding-store";

const ITEMS = [
  { to: "/app", label: "Mes événements", Icon: CalendarDays, also: [] },
  { to: "/app/profile", label: "Mon profil", Icon: User, also: [] },
  { to: "/app/facturation", label: "Facturation et reçus", Icon: CreditCard, also: [] },
  {
    to: "/app/notifications",
    label: "Notifications",
    Icon: Bell,
    also: ["/app/notifications-prefs"],
  },
  { to: "/app/help", label: "Aide et support", Icon: HelpCircle, also: ["/app/support"] },
  { to: "/app/installer", label: "Installer l'application", Icon: Smartphone, also: [] },
] as const;

/**
 * Menu permanent des pages du compte, à partir de 1024 px. Même place et même
 * allure que celui d'un événement (`EventSidebar`), avec un accès direct au
 * dernier événement ouvert.
 */
export function AccountSidebar() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname.replace(/\/$/, "") });
  const { account, activeEventId, loading } = useWedding();
  const { data: events } = useQuery({
    ...myEventsQuery(),
    enabled: !loading && account.isAuthenticated,
  });
  const today = todayIso();
  const event =
    events?.find((e) => e.id === activeEventId) ??
    events?.find((e) => !e.eventDate || e.eventDate >= today) ??
    events?.[0];

  const signOut = async () => {
    clearAllDrafts();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  };

  return (
    <aside className="sticky top-0 z-20 hidden h-dvh w-[268px] shrink-0 flex-col border-r border-v3-border bg-white lg:flex print:hidden">
      <div className="px-4 pt-5">
        <Link
          to="/app"
          activeOptions={{ exact: true }}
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
        {event && (
          <Link
            to="/app/e/$id/accueil"
            params={{ id: event.id }}
            className="mt-3 flex w-full items-center gap-3 rounded-carte border border-v3-border p-2.5 text-left transition-colors hover:bg-v3-bg"
          >
            <span
              className="size-11 shrink-0 overflow-hidden rounded-[12px]"
              style={{ background: FAMILY_TINT[event.family] ?? FAMILY_TINT.entreprise }}
              aria-hidden="true"
            >
              {event.heroImageUrl && (
                <img src={event.heroImageUrl} alt="" className="size-full object-cover" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] text-v3-muted">
                Ouvrir · {familyLabel(event.family)}
              </span>
              <b className="block truncate text-[14.5px]">{eventTitle(event)}</b>
            </span>
            <ChevronRight size={16} strokeWidth={1.9} className="shrink-0 text-v3-muted" />
          </Link>
        )}
      </div>

      <nav
        aria-label="Menu du compte"
        className="mt-4 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-4 pb-4"
      >
        <span className="mb-1.5 px-3.5 text-[11px] font-bold tracking-wider text-v3-muted uppercase">
          Mon compte
        </span>
        {ITEMS.map(({ to, label, Icon, also }) => {
          const on = pathname === to || (also as readonly string[]).includes(pathname);
          return (
            <Link
              key={to}
              to={to}
              // « /app » est le début de toutes les autres adresses.
              activeOptions={{ exact: true }}
              aria-current={on ? "page" : undefined}
              className={`flex h-11 shrink-0 items-center gap-3 rounded-bouton px-3.5 text-[14.5px] transition-colors ${
                on
                  ? "bg-[#FFF0F3] font-bold text-framboise-600"
                  : "font-medium text-[#3A322E] hover:bg-v3-bg"
              }`}
            >
              <Icon className="size-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-v3-border px-4 py-3">
        {account.email && (
          <p className="truncate px-3.5 pb-1 text-[12px] text-v3-muted">{account.email}</p>
        )}
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex h-11 w-full items-center gap-3 rounded-bouton px-3.5 text-left text-[14.5px] font-semibold text-framboise-700 transition-colors hover:bg-v3-bg"
        >
          <LogOut size={20} strokeWidth={1.8} aria-hidden="true" />
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}
