import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Ancien parcours de création, supprimé. Les e-mails de bienvenue déjà envoyés
 * pointent encore ici : on renvoie vers l'espace, qui propose de créer un
 * événement (ou demande la connexion).
 */
export const Route = createFileRoute("/creer")({
  beforeLoad: () => {
    throw redirect({ to: "/app", replace: true });
  },
});
