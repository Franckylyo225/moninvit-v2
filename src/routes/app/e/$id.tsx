import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Home, Calendar, Users, Share2, Eye, Menu, ChevronDown, X, BarChart3, BookOpen, Settings, Link2, Bell, HelpCircle, LogOut, Grid3X3 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getEditorEvent } from "@/lib/event.functions";
import type { EditorEvent, EditorCeremony, EditorTheme } from "@/lib/event.functions";
import { createContext, useContext } from "react";

interface EventEditorContext {
  event: EditorEvent;
  ceremonies: EditorCeremony[];
  themes: EditorTheme[];
  reload: () => void;
}

const EventCtx = createContext<EventEditorContext | null>(null);

export function useEditorEvent() {
  const ctx = useContext(EventCtx);
  if (!ctx) throw new Error("useEditorEvent must be used within AppEventLayout");
  return ctx;
}

export const Route = createFileRoute("/app/e/$id")({
  head: () => ({ meta: [{ title: "MonInvit" }] }),
  loader: async ({ params }) => {
    const data = await getEditorEvent({ data: { eventId: params.id } });
    return data;
  },
  component: AppEventLayout,
});

function AppEventLayout() {
  const data = Route.useLoaderData();
  const navigate = useNavigate();
  const { id } = Route.useParams();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [reloadKey, setReloadKey] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) navigate({ to: "/login" });
    });
  }, [navigate]);

  if (!data || !data.event) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-greige font-ui text-encre-900">
        <div className="text-center">
          <p className="text-[16px] font-bold">Événement introuvable</p>
          <Link to="/dashboard" className="mt-3 inline-block text-[14px] text-framboise-500">
            Retour au tableau de bord
          </Link>
        </div>
      </div>
    );
  }

  const { event, ceremonies, themes } = data;
  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "Mon événement";

  const initials = [event.partner1Name, event.partner2Name]
    .filter(Boolean)
    .map((n) => n[0]?.toUpperCase())
    .join("&");

  const isPremium = event.tier === "premium";
  const eventDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })
    : "";

  const isEdition = pathname.includes("/edition");

  const tabs = [
    { to: "/app/e/$id/accueil" as const, label: "Accueil", Icon: Home },
    { to: "/app/e/$id/programme" as const, label: "Programme", Icon: Calendar },
    { to: "/app/e/$id/invites" as const, label: "Invités", Icon: Users },
    { to: "/app/e/$id/partage" as const, label: "Partage", Icon: Share2 },
    { to: "/app/e/$id/page" as const, label: "Ma page", Icon: Eye },
  ];

  return (
    <EventCtx.Provider
      value={{
        event,
        ceremonies,
        themes,
        reload: () => setReloadKey((k) => k + 1),
      }}
    >
      {/* Drawer (C1-Tiroir) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex" onClick={() => setDrawerOpen(false)}>
          <div className="h-full w-[300px] overflow-y-auto bg-greige shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 pt-4">
              <div className="flex items-center gap-2">
                <img src="/media/a53d13c7-logo-moninvit.png" alt="MonInvit" className="h-5" />
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="grid size-8 place-items-center rounded-full hover:bg-encre-100">
                <X className="size-4" />
              </button>
            </div>

            {/* Current event card */}
            <div className="mx-3 mt-4 rounded-carte bg-white px-3 py-3 ring-2 ring-framboise-500/20">
              <div className="flex items-center gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-full bg-encre-900 text-[11px] font-bold text-white">
                  {initials || "MI"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold">{title}</p>
                  <p className="text-[11px] text-encre-500">
                    {event.family} · {eventDate}
                  </p>
                  <div className="mt-1 flex gap-1">
                    <span className={`rounded-pilule px-2 py-0.5 text-[10px] font-bold ${event.isPublished ? "bg-green-100 text-green-700" : "bg-champagne-500/15 text-champagne-700"}`}>
                      {event.isPublished ? "En ligne" : "Brouillon"}
                    </span>
                    <span className="rounded-pilule bg-encre-100 px-2 py-0.5 text-[10px] font-bold text-encre-600">
                      {isPremium ? "Premium choisi" : "Standard"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Event nav */}
            <div className="mt-4 px-3">
              <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-encre-400">Cet événement</p>
              <nav className="mt-1 flex flex-col">
                {[
                  { to: "/app/e/$id/statistiques" as const, label: "Statistiques des réponses", Icon: BarChart3 },
                  { to: "/app/e/$id/livre-or" as const, label: "Livre d'or", Icon: BookOpen, premium: true },
                  { to: "/app/e/$id/plan-de-table" as const, label: "Plan de table", Icon: Grid3X3, premium: true },
                  { to: "/app/e/$id/partage" as const, label: "Lien de relecture", Icon: Link2 },
                ].map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    params={{ id }}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between rounded-champ px-3 py-2.5 text-[14px] transition hover:bg-encre-50"
                  >
                    <span className="flex items-center gap-3">
                      <item.Icon className="size-5 text-encre-500" />
                      {item.label}
                    </span>
                    {item.premium && !isPremium && (
                      <span className="rounded-pilule bg-champagne-500/10 px-2 py-0.5 text-[10px] font-bold text-champagne-700">
                        Premium
                      </span>
                    )}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Account nav */}
            <div className="mt-4 border-t border-encre-100 px-3 pt-4">
              <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-encre-400">Mon compte</p>
              <nav className="mt-1 flex flex-col">
                {[
                  { label: "Mes événements", Icon: Home, to: "/dashboard" },
                  { label: "Notifications", Icon: Bell, to: "/app/notifications" },
                  { label: "Aide et support", Icon: HelpCircle, to: "/app/help" },
                ].map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 rounded-champ px-3 py-2.5 text-left text-[14px] transition hover:bg-encre-50"
                  >
                    <item.Icon className="size-5 text-encre-500" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Profile */}
            <div className="mt-auto border-t border-encre-100 px-3 pb-6 pt-3">
              <Link
                to="/app/profile"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-champ px-1 py-2 transition hover:bg-encre-50"
              >
                <div className="grid size-8 shrink-0 place-items-center rounded-full bg-framboise-500 text-[11px] font-bold text-white">
                  {initials?.[0] || "U"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold">{event.partner1Name || "Mon profil"}</p>
                  <p className="text-[11px] text-encre-500">Mon profil</p>
                </div>
                <LogOut className="size-4 text-encre-400" />
              </Link>
            </div>
          </div>
          <div className="flex-1" />
        </div>
      )}

      <div className="flex min-h-dvh flex-col bg-greige font-ui text-encre-900">
        {/* Top header — hidden in edition mode */}
        {!isEdition && (
          <header className="sticky top-0 z-30 border-b border-encre-100 bg-greige/95 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-xl items-center justify-between gap-3 px-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="flex size-8 items-center justify-center text-encre-500"
                  aria-label="Menu"
                >
                  <Menu className="size-5" />
                </button>
                <div className="grid size-8 place-items-center rounded-full bg-encre-900 text-[11px] font-bold text-white">
                  {initials || "MI"}
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[14px] font-bold leading-tight">{title}</span>
                  <ChevronDown className="size-3.5 text-encre-500" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                {event.isPublished ? (
                  <span className="rounded-pilule bg-green-100 px-2.5 py-1 text-[11px] font-bold text-green-700">
                    En ligne
                  </span>
                ) : (
                  <span className="flex items-center gap-1 rounded-pilule border border-encre-200 px-2.5 py-1 text-[11px] font-bold text-encre-500">
                    <span className="size-1.5 rounded-full bg-champagne-500" />
                    Brouillon
                  </span>
                )}
              </div>
            </div>
          </header>
        )}

        {/* Main content */}
        <main className="mx-auto w-full max-w-xl flex-1">
          <Outlet />
        </main>

        {/* Bottom nav — hidden in edition mode */}
        {!isEdition && (
          <nav
            className="fixed inset-x-0 bottom-0 z-30 border-t border-encre-100 bg-greige/95 backdrop-blur"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
          >
            <ul className="mx-auto flex h-16 max-w-xl items-stretch justify-around px-1">
              {tabs.map((t, i) => {
                const isLast = i === tabs.length - 1;
                const resolved = t.to.replace("$id", id);
                const planPath = `/app/e/${id}/plan-de-table`;
                const statsPath = `/app/e/${id}/statistiques`;
                const livreOrPath = `/app/e/${id}/livre-or`;
                const active =
                  pathname === resolved ||
                  pathname.startsWith(resolved + "/") ||
                  (t.label === "Invités" && pathname.startsWith(planPath)) ||
                  (t.label === "Accueil" && (pathname.startsWith(statsPath) || pathname.startsWith(livreOrPath)));
                return (
                  <li key={t.label + i} className="flex-1">
                    <Link
                      to={t.to}
                      params={{ id }}
                      className="flex h-full min-h-11 flex-col items-center justify-center gap-1 transition active:scale-95"
                    >
                      <t.Icon
                        size={22}
                        strokeWidth={active ? 2 : 1.6}
                        className={active ? "text-framboise-500" : "text-encre-400"}
                      />
                      <span
                        className={`text-[10px] leading-none ${
                          active ? "font-bold text-framboise-500" : "text-encre-400"
                        }`}
                      >
                        {t.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </EventCtx.Provider>
  );
}
