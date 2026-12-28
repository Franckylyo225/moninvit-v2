import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { isPublicWedding } from "@/lib/public-wedding.functions";
import { shortAddress } from "@/lib/short-address";

/**
 * L'adresse courte d'une invitation, telle que les pages d'ouverture l'affichent.
 * Toute autre adresse inconnue garde la page 404 du site.
 */
export const Route = createFileRoute("/$slug")({
  beforeLoad: async ({ params, location }) => {
    const slug = shortAddress(params.slug);
    if (!slug || !(await isPublicWedding({ data: { slug } }))) throw notFound();
    throw redirect({
      to: "/e/$slug",
      params: { slug },
      // Le lien personnel d'un invité (?g=…) garde son jeton.
      search: location.search as never,
      // Provisoire : l'organisateur peut changer d'adresse.
      statusCode: 307,
    });
  },
});
