import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { User } from "@supabase/supabase-js";
import { ArrowLeft, LogOut } from "lucide-react";
import { checkIsAdmin } from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

const CRUMB: Record<string, string> = {
  "/admin": "Tableau de bord",
  "/admin/users": "Utilisateurs",
  "/admin/events": "Événements",
  "/admin/payments": "Paiements",
  "/admin/tarifs": "Tarifs V2",
  "/admin/revenus": "Revenus V2",
  "/admin/themes": "Thèmes V2",
  "/admin/blog": "Blog",
  "/admin/emails": "E-mails",
  "/admin/campaigns": "Campagnes",
  "/admin/campaigns/report": "Rapport de campagne",
  "/admin/activity": "Activité",
  "/admin/support": "Support",
  "/admin/settings": "Réglages",
};

function AdminLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const check = useServerFn(checkIsAdmin);
  const [status, setStatus] = useState<"checking" | "ok" | "denied">("checking");
  const [user, setUser] = useState<User | null>(null);

  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginRoute) {
      setStatus("checking");
      setUser(null);
      return;
    }
    let cancelled = false;
    setStatus("checking");
    supabase.auth
      .getUser()
      .then(async ({ data, error }) => {
        if (cancelled) return;
        if (error || !data.user) {
          navigate({ to: "/admin/login", replace: true });
          return;
        }
        setUser(data.user);
        try {
          const role = await check();
          if (!cancelled) setStatus(role.isAdmin ? "ok" : "denied");
        } catch {
          if (!cancelled) setStatus("denied");
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("denied");
      });
    return () => {
      cancelled = true;
    };
  }, [check, navigate, isLoginRoute]);

  if (isLoginRoute) return <Outlet />;

  if (status === "checking") {
    return (
      <div className="grid min-h-screen place-items-center bg-greige">
        <p className="font-ui text-[11px] uppercase tracking-[0.3em] text-encre-400">Chargement…</p>
      </div>
    );
  }

  if (status === "denied") {
    return (
      <div className="grid min-h-screen place-items-center bg-greige px-6 text-center font-ui">
        <div className="max-w-sm space-y-3">
          <h1 className="font-titre text-[24px] font-semibold text-encre-900">Accès refusé</h1>
          <p className="text-[14px] text-encre-500">
            Cette section est réservée aux administrateurs de la plateforme.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-bouton bg-framboise-500 px-5 py-2.5 text-[14px] font-bold text-white transition hover:bg-framboise-600"
          >
            <ArrowLeft size={16} /> Retour au tableau de bord
          </Link>
        </div>
      </div>
    );
  }

  const title = CRUMB[pathname] ?? "Admin";

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate({ to: "/admin/login", replace: true });
  }

  return (
    <SidebarProvider>
      <AdminSidebar email={user?.email} />
      <SidebarInset className="bg-greige font-ui">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-encre-100 bg-greige/95 px-4 backdrop-blur">
          <SidebarTrigger className="rounded-champ text-encre-500" />
          <div className="flex items-center gap-2">
            <span className="rounded-champ bg-encre-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-encre-500">
              Admin
            </span>
            <span className="text-encre-300">/</span>
            <span className="font-titre text-[15px] font-semibold text-encre-900">{title}</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden max-w-[220px] truncate rounded-pilule bg-encre-100 px-3 py-1.5 text-[12px] text-encre-500 sm:inline">
              {user?.email}
            </span>
            <button
              onClick={handleLogout}
              title="Se déconnecter"
              className="inline-flex items-center gap-1.5 rounded-bouton border border-encre-200 bg-white px-3 py-1.5 text-[12px] font-bold text-encre-600 transition hover:bg-encre-50"
            >
              <LogOut size={13} /> Sortir
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
