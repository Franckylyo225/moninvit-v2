import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Ancienne adresse des invitations. Elle avait sa propre mise en page, avec ses
 * propres règles de date et de contenu : une seule page publique, `/e/$slug`.
 */
export const Route = createFileRoute("/invitation_/$slug")({
  beforeLoad: ({ params, location }) => {
    throw redirect({
      to: "/e/$slug",
      params: { slug: params.slug },
      search: location.search as never,
      statusCode: 301,
    });
  },
});
