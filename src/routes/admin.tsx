import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { User } from "@supabase/supabase-js";
import { ArrowLeft } from "lucide-react";
import { checkIsAdmin } from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/admin3/AdminShell";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const check = useServerFn(checkIsAdmin);
  const [status, setStatus] = useState<"checking" | "ok" | "denied">("checking");
  const [user, setUser] = useState<User | null>(null);

  const isLoginRoute = pathname === "/admin/login";
  // En quittant l'admin, l'adresse change avant que cet écran ne disparaisse.
  const leaving = !/^\/admin(\/|$)/.test(pathname);

  useEffect(() => {
    // Sans quoi la vérification ramènerait le visiteur à la connexion admin.
    if (leaving) return;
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
          if (cancelled) return;
          // Sans double authentification validée, retour à l'étape de code.
          if (role.isAdmin && !role.mfaVerified) {
            navigate({ to: "/admin/login", replace: true });
            return;
          }
          setStatus(role.isAdmin ? "ok" : "denied");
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
  }, [check, navigate, isLoginRoute, leaving]);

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

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate({ to: "/admin/login", replace: true });
  }

  return (
    <AdminShell email={user?.email} onLogout={() => void handleLogout()}>
      <Outlet />
    </AdminShell>
  );
}
