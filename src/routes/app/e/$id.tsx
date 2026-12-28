import { familyCopy } from "@/lib/family-copy";
import { eventName, pageFamily } from "@/lib/event-family";
import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useNavigate,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  Home,
  Users,
  Share2,
  FileText,
  X,
  BookOpen,
  CreditCard,
  Bell,
  HelpCircle,
  LogOut,
  ChevronDown,
  User,
  LayoutGrid,
  CalendarDays,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { clearAllDrafts } from "@/lib/local-drafts";
import { getEditorEvent } from "@/lib/event.functions";
import { EventCtx } from "@/lib/event-editor-context";
import { useNotifications } from "@/hooks/use-notifications";
import { EventSwitcher, familyLabel as labelForFamily } from "@/components/app/EventSwitcher";
import { EventSidebar } from "@/components/app/EventSidebar";
import { EventShellSkeleton } from "@/components/app/skeletons";
import { eventKey } from "@/lib/event-queries";
import { eventSection, hasSidebar, mainWidth, showsEventChrome } from "@/lib/event-sections";

function EventErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  return (
    <div className="flex min-h-dvh items-center justify-center bg-v3-bg font-site text-v3-ink px-5">
      <div className="max-w-sm text-center">
        <h1 className="font-titre text-[24px] font-semibold">Un petit imprévu</h1>
        <p className="mt-2 text-[14px] text-v3-muted">
          Impossible de charger cet événement. Vérifiez votre connexion et réessayez.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="flex h-12 items-center justify-center rounded-pilule bg-framboise-500 px-6 text-[15px] font-bold text-white"
          >
            Réessayer
          </button>
          <a
            href="/login"
            className="flex h-12 items-center justify-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-6 text-[15px] font-bold"
          >
            Se reconnecter
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/app/e/$id")({
  head: () => ({ meta: [{ title: "MonInvit" }] }),
  // La session Supabase vit dans le navigateur : rendu côté serveur, l'appel
  // partirait sans jeton et serait refusé. On charge donc côté client.
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/login" });
  },
  loader: async ({ params }) => {
    const data = await getEditorEvent({ data: { eventId: params.id } });
    if (!data || !data.event) throw new Error("event-not-found");
    return data;
  },
  // L'événement change peu entre deux onglets : on ne le relit pas à chaque
  // navigation. Les écrans qui le modifient appellent router.invalidate().
  staleTime: 60_000,
  // Premier affichage : le gabarit en squelette, sans attendre une seconde
  // d'écran vide ; s'il apparaît, il reste assez pour ne pas clignoter.
  pendingComponent: EventShellSkeleton,
  pendingMs: 120,
  pendingMinMs: 250,
  component: AppEventLayout,
  errorComponent: EventErrorComponent,
});

const SeatingIcon = ({
  className,
  ...props
}: React.SVGProps<SVGSVGElement> & { className?: string }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <circle cx="12" cy="12" r="4" />
    <circle cx="12" cy="3.5" r="1.5" />
    <circle cx="12" cy="20.5" r="1.5" />
    <circle cx="3.5" cy="12" r="1.5" />
    <circle cx="20.5" cy="12" r="1.5" />
  </svg>
);

const PremiumBadge = () => (
  <span className="ml-auto inline-flex h-[22px] items-center gap-1 rounded-pilule bg-v3-ink px-2.5 text-[11px] font-bold text-v3-gold">
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
    </svg>
    Premium
  </span>
);

function AppEventLayout() {
  const data = Route.useLoaderData();
  const navigate = useNavigate();
  const { id } = Route.useParams();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // La page affichée, et non celle demandée : tant que la suivante charge, la
  // largeur reste celle du contenu à l'écran.
  const shownPath = useRouterState({
    select: (s) => s.matches[s.matches.length - 1]?.pathname ?? s.location.pathname,
  });
  const router = useRouter();
  const queryClient = useQueryClient();
  const editing = useRouterState({
    select: (s) => (s.location.search as { edit?: boolean }).edit === true,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const { unreadCount } = useNotifications(userId);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) navigate({ to: "/login" });
      else {
        setUserEmail(user.email ?? null);
        setUserId(user.id);
      }
    });
  }, [navigate]);

  const { ceremonies, themes, standardView, openings } = data;
  const event = useMemo(() => ({ ...data.event, kind: pageFamily(data.event) }), [data.event]);
  const title = eventName(event.kind, event.partner1Name, event.partner2Name) || "Mon événement";

  const initials = [event.partner1Name, event.partner2Name]
    .filter(Boolean)
    .map((n) => n[0]?.toUpperCase())
    .join("");

  const isPremium = event.tier === "premium";
  const eventDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  const familyLabel = labelForFamily(event.kind);

  // En-tête et menu du bas ne s'affichent que sur Accueil et Organisation.
  // Ailleurs (Ma page, invités, budget, plan de table...), la page est plein
  // écran et affiche elle-même son bouton retour en haut à gauche.
  const withChrome = showsEventChrome(pathname);
  // Ordinateur : le menu de gauche accompagne toutes les pages, sauf celles qui
  // prennent tout l'écran (éditeur, accueil des invités le jour J).
  const withSidebar = hasSidebar(pathname, { editing, premium: isPremium });
  const signOut = () => {
    clearAllDrafts();
    supabase.auth.signOut();
    navigate({ to: "/login" });
  };
  // Ma page et le mode accueil (fond sombre) gèrent eux-mêmes l'encoche.
  const padSafeTop =
    !withChrome &&
    eventSection(pathname) !== "page" &&
    !pathname.includes("/plan-de-table/accueil");

  // V3-07 : Accueil · Organisation · Invités · Ma page. Programme, partage,
  // plan de table, livre d'or, budget et planning vivent dans Organisation.
  const tabs = [
    { to: "/app/e/$id/accueil" as const, label: "Accueil", Icon: Home, also: ["statistiques"] },
    {
      to: "/app/e/$id/organisation" as const,
      label: "Organisation",
      Icon: LayoutGrid,
      also: ["programme", "partage", "plan-de-table", "livre-or", "budget", "planning"],
    },
    { to: "/app/e/$id/invites" as const, label: "Invités", Icon: Users, also: [] as string[] },
    { to: "/app/e/$id/page" as const, label: "Ma page", Icon: FileText, also: ["edition"] },
  ];

  const drawerEventItems = [
    { to: "/app/e/$id/accueil" as const, label: "Tableau de bord", Icon: Home },
    { to: "/app/e/$id/page" as const, label: "Ma page", Icon: FileText },
    { to: "/app/e/$id/organisation" as const, label: "Organisation", Icon: LayoutGrid },
    { to: "/app/e/$id/invites" as const, label: "Invités", Icon: Users },
    {
      to: "/app/e/$id/plan-de-table" as const,
      label: "Plan de table",
      Icon: SeatingIcon,
      premium: true,
    },
    {
      to: "/app/e/$id/livre-or" as const,
      label: familyCopy(event.kind).guestbookTitle,
      Icon: BookOpen,
      premium: true,
    },
    { to: "/app/e/$id/partage" as const, label: "Partager", Icon: Share2 },
  ];

  const drawerAccountItems = [
    { label: "Tous mes événements", Icon: CalendarDays, to: "/app" },
    { label: "Profil", Icon: User, to: "/app/profile" },
    { label: "Facturation et reçus", Icon: CreditCard, to: "/app/facturation" },
    { label: "Notifications", Icon: Bell, to: "/app/notifications" },
    { label: "Aide sur WhatsApp", Icon: HelpCircle, to: "/app/help" },
  ];

  return (
    <EventCtx.Provider
      value={{
        event,
        ceremonies,
        themes,
        standardView,
        openings,
        reload: () => {
          void router.invalidate();
          void queryClient.invalidateQueries({ queryKey: eventKey(id) });
        },
      }}
    >
      {/* V3 Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50" onClick={() => setDrawerOpen(false)}>
          <div className="absolute inset-0 bg-v3-ink/55" />
          <nav
            aria-label="Menu principal"
            className="absolute left-0 top-0 bottom-0 flex w-[322px] flex-col overflow-y-auto bg-v3-bg px-4 pt-11 pb-5"
            style={{ borderRadius: "0 30px 30px 0", boxShadow: "20px 0 50px rgba(0,0,0,.25)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Profile header */}
            <div className="flex items-center gap-3 px-1">
              <span className="grid size-12 shrink-0 place-items-center rounded-pilule bg-v3-ink font-site text-[14px] font-bold text-white">
                {initials || "MI"}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <b className="truncate text-[16px]">{event.partner1Name || "Mon profil"}</b>
                <span className="truncate text-[12.5px] text-v3-muted">
                  {userEmail ?? familyLabel}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex size-10 shrink-0 items-center justify-center rounded-pilule border border-v3-border bg-white"
                aria-label="Fermer le menu"
              >
                <X size={18} strokeWidth={1.8} />
              </button>
            </div>

            {/* Current event card : ouvre le sélecteur (V3-14) */}
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                setSwitcherOpen(true);
              }}
              aria-label={`Changer d'événement, actuellement ${title}`}
              className="mt-4 flex w-full items-center gap-3 rounded-[20px] border border-v3-border bg-white p-2.5 text-left"
            >
              <span className="grid size-[52px] shrink-0 place-items-center rounded-bouton bg-v3-border text-v3-muted font-site text-[11px] font-bold">
                {initials || "MI"}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <b className="truncate text-[15px]">{title}</b>
                <span className="text-[12px] text-v3-muted">
                  {familyLabel} · {event.isPublished ? "En ligne" : "Brouillon"}
                </span>
              </span>
              <span className="grid size-[34px] shrink-0 place-items-center rounded-pilule bg-v3-bg">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
                </svg>
              </span>
            </button>

            {/* Event section */}
            <span className="mt-4 mb-1 px-3.5 text-[11px] font-bold uppercase tracking-wider text-v3-muted-light">
              Cet événement
            </span>
            <div className="flex flex-col gap-0.5">
              {drawerEventItems.map((item) => {
                const resolved = item.to.replace("$id", id);
                const isActive = pathname === resolved || pathname.startsWith(resolved + "/");
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    params={{ id }}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3.5 rounded-bouton px-3.5 h-[42px] text-[15px] ${
                      isActive
                        ? "bg-v3-ink font-bold text-white"
                        : "font-semibold hover:bg-v3-border/50"
                    }`}
                  >
                    <item.Icon className="size-5 shrink-0" strokeWidth={1.8} />
                    <span className="flex-1">{item.label}</span>
                    {item.premium && !isPremium && <PremiumBadge />}
                  </Link>
                );
              })}
            </div>

            {/* Account section */}
            <span className="mt-3 mb-1 px-3.5 text-[11px] font-bold uppercase tracking-wider text-v3-muted-light">
              Mon compte
            </span>
            <div className="flex flex-col gap-0.5">
              {drawerAccountItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3.5 rounded-bouton px-3.5 h-[42px] text-[15px] font-semibold hover:bg-v3-border/50"
                >
                  <item.Icon className="size-5 shrink-0" strokeWidth={1.8} />
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-auto flex items-center justify-between border-t border-v3-border-soft px-3.5 pt-3">
              <button
                type="button"
                className="flex items-center gap-2.5 text-[14.5px] font-semibold text-framboise-700"
                onClick={signOut}
              >
                <LogOut size={18} strokeWidth={1.8} />
                Se déconnecter
              </button>
              <span className="text-[11.5px] text-v3-muted">MonInvit 2.0</span>
            </div>
          </nav>
        </div>
      )}

      <EventSwitcher open={switcherOpen} onOpenChange={setSwitcherOpen} currentId={id} />

      <div
        data-side={withSidebar || undefined}
        className={`v3-app flex min-h-dvh bg-v3-bg font-site text-v3-ink ${
          withSidebar ? "lg:[--side-w:268px]" : ""
        }`}
      >
        {withSidebar && (
          <EventSidebar
            event={event}
            title={title}
            initials={initials}
            email={userEmail}
            unreadCount={unreadCount}
            onSwitch={() => setSwitcherOpen(true)}
            onSignOut={signOut}
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* V3 Top header */}
          {withChrome && (
            <header
              className="sticky top-0 z-30 bg-v3-bg lg:hidden"
              style={{ paddingTop: "env(safe-area-inset-top)" }}
            >
              <div className="mx-auto flex h-16 max-w-xl items-center gap-3 px-5">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="grid size-11 shrink-0 place-items-center rounded-pilule bg-v3-ink text-[14px] font-bold text-white"
                  aria-label="Ouvrir le menu"
                >
                  {initials || "MI"}
                </button>
                <button
                  type="button"
                  onClick={() => setSwitcherOpen(true)}
                  aria-label={`Changer d'événement, actuellement ${title}`}
                  aria-haspopup="dialog"
                  className="flex min-h-11 min-w-0 flex-1 flex-col justify-center border-0 bg-transparent p-0 text-left"
                >
                  <span className="text-[13px] text-v3-muted">
                    {new Date().getHours() < 18 ? "Bonjour" : "Bonsoir"} {event.partner1Name || ""}
                  </span>
                  <span className="flex items-center gap-1">
                    <b className="truncate text-[16px]">{title}</b>
                    <ChevronDown size={16} strokeWidth={2.4} />
                  </span>
                </button>
                <Link
                  to="/app/notifications"
                  className="relative grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white transition active:scale-95"
                  aria-label={
                    unreadCount > 0
                      ? `Notifications, ${unreadCount} non lue${unreadCount > 1 ? "s" : ""}`
                      : "Notifications"
                  }
                >
                  <Bell size={20} strokeWidth={1.8} />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 size-2.5 rounded-pilule border-2 border-white bg-framboise-500" />
                  )}
                </Link>
              </div>
            </header>
          )}

          {/* Main content */}
          <main
            className={`mx-auto w-full max-w-xl flex-1 ${mainWidth(shownPath)} ${withChrome ? "pb-28 lg:pb-12" : ""}`}
            style={padSafeTop ? { paddingTop: "env(safe-area-inset-top)" } : undefined}
          >
            <Outlet />
          </main>

          {/* V3 floating dark bottom nav */}
          {withChrome && (
            <nav
              className="fixed z-30 flex h-[66px] items-center justify-between rounded-pilule bg-v3-ink px-2.5 lg:hidden"
              style={{
                left: "16px",
                right: "16px",
                bottom: `max(22px, env(safe-area-inset-bottom))`,
                boxShadow: "0 16px 40px rgba(22,17,15,.28)",
                maxWidth: "480px",
                marginInline: "auto",
              }}
            >
              {tabs.map((t) => {
                const resolved = t.to.replace("$id", id);
                const base = `/app/e/${id}/`;
                const active =
                  pathname === resolved ||
                  pathname.startsWith(resolved + "/") ||
                  t.also.some(
                    (seg) => pathname === base + seg || pathname.startsWith(base + seg + "/"),
                  );
                return (
                  <Link
                    key={t.label}
                    to={t.to}
                    params={{ id }}
                    className={`flex items-center justify-center whitespace-nowrap rounded-pilule transition-all ${
                      active
                        ? "h-[50px] flex-row gap-2 bg-white px-4.5 text-[13.5px] font-bold text-v3-ink"
                        : "h-[50px] w-14 flex-col gap-0.5 text-[10.5px] font-semibold text-v3-tab-off"
                    }`}
                  >
                    <t.Icon size={active ? 20 : 21} strokeWidth={active ? 2 : 1.8} />
                    {active && <span>{t.label}</span>}
                    {!active && <span>{t.label}</span>}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </EventCtx.Provider>
  );
}
