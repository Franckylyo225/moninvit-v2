import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/app/e/$id/edition")({
  component: () => {
    const { id } = Route.useParams();
    return <Navigate to="/app/e/$id/page" params={{ id }} search={{ edit: true }} replace />;
  },
});
