import { createFileRoute, redirect } from "@tanstack/react-router";

// L'ancienne galerie des thèmes est devenue la page Modèles.
export const Route = createFileRoute("/themes")({
  beforeLoad: () => {
    throw redirect({ to: "/modeles", statusCode: 301 });
  },
});
