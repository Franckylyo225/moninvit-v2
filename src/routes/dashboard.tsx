import { useEffect, useRef } from "react";
import { createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { useWedding } from "@/lib/wedding-store";
import { FIRST_ONBOARDING_STEP } from "@/lib/onboarding-steps";

/**
 * Ancien tableau de bord : toutes ses adresses renvoient vers le nouvel espace
 * (`/app`). Les liens d'e-mails, les favoris et les pages pas encore migrées
 * continuent ainsi de fonctionner, sans jamais afficher l'ancienne interface.
 */
export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "MonInvit" }, { name: "robots", content: "noindex" }] }),
  component: LegacyDashboardRedirect,
});

/** Rubrique de l'ancien tableau de bord → rubrique de l'événement dans `/app`. */
const SECTION: Record<string, string> = {
  ceremonies: "programme",
  guests: "invites",
  invites: "invites",
  share: "partage",
  preview: "page",
  vue: "page",
  landing: "page",
  stats: "statistiques",
};

function LegacyDashboardRedirect() {
  const { loading, account, events, activeEventId } = useWedding();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  // Le composant reste monté pendant la transition : sans ce verrou, l'effet
  // se relancerait sur la nouvelle adresse et renverrait vers l'accueil.
  const done = useRef(false);

  useEffect(() => {
    if (loading || done.current || !pathname.startsWith("/dashboard")) return;
    done.current = true;
    if (!account.isAuthenticated) {
      navigate({ to: "/login", replace: true });
      return;
    }
    const segment = pathname.split("/")[2] ?? "";
    if (segment === "events") {
      navigate({ to: "/app", replace: true });
      return;
    }
    if (segment === "billing") {
      navigate({ to: "/app/facturation", replace: true });
      return;
    }
    const id = activeEventId ?? events[0]?.id;
    if (!id) {
      navigate({ to: FIRST_ONBOARDING_STEP, replace: true });
      return;
    }
    const section = SECTION[segment] ?? "accueil";
    navigate({
      to: `/app/e/$id/${section}` as "/app/e/$id/accueil",
      params: { id },
      replace: true,
    });
  }, [loading, account.isAuthenticated, events, activeEventId, pathname, navigate]);

  return (
    <div className="v3-app flex min-h-dvh items-center justify-center bg-v3-bg" aria-busy="true">
      <span className="sr-only">Chargement de votre espace</span>
      <span className="size-8 animate-spin rounded-pilule border-[3px] border-v3-border border-t-v3-ink" />
    </div>
  );
}
