import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/app/e/$id/")({
  component: () => {
    const { id } = Route.useParams();
    return <Navigate to="/app/e/$id/accueil" params={{ id }} />;
  },
});
