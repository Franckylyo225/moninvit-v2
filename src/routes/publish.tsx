import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useWedding } from "@/lib/wedding-store";

/**
 * Ancienne page de publication, au tarif unique de la V1.
 *
 * La publication passe désormais par l'offre de l'événement (Standard ou
 * Premium) : cette adresse, encore citée par des liens et des e-mails, renvoie
 * vers la page d'offre de l'événement actif.
 */
export const Route = createFileRoute("/publish")({
  head: () => ({
    meta: [
      { title: "Publier mon invitation — MonInvit.com" },
      { name: "robots", content: "noindex" },
    ],
  }),
  ssr: false,
  component: PublishRedirect,
});

function PublishRedirect() {
  const { eventId, loading } = useWedding();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (eventId) {
      void navigate({
        to: "/app/e/$id/offre",
        params: { id: eventId },
        search: { intent: "publish" },
        replace: true,
      });
    } else {
      void navigate({ to: "/app", replace: true });
    }
  }, [eventId, loading, navigate]);

  return (
    <div
      role="status"
      className="grid min-h-dvh place-items-center bg-white font-site text-v3-muted"
    >
      <span className="text-[14px]">Chargement</span>
    </div>
  );
}
