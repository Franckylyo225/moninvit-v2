import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useWedding } from "@/lib/wedding-store";

/**
 * Ancienne adresse du livre d'or (menu de la V1). Le livre d'or vit
 * désormais dans l'espace de chaque événement : on y renvoie.
 */
export const Route = createFileRoute("/app/guestbook")({
  head: () => ({
    meta: [{ title: "Livre d'or — MonInvit" }, { name: "robots", content: "noindex" }],
  }),
  component: GuestbookRedirect,
});

function GuestbookRedirect() {
  const { loading, account, events, activeEventId } = useWedding();
  if (loading) return null;
  if (!account.isAuthenticated) return <Navigate to="/login" replace />;
  const id = activeEventId ?? events[0]?.id;
  return id ? (
    <Navigate to="/app/e/$id/livre-or" params={{ id }} replace />
  ) : (
    <Navigate to="/app" replace />
  );
}
