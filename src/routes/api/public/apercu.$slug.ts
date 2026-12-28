import { createFileRoute } from "@tanstack/react-router";

/**
 * L'image d'un lien d'invitation (WhatsApp, Facebook…) : la carte du thème,
 * l'enveloppe au nom de l'invité (`?g=<jeton>`), ou le merci après la fête.
 *
 * Une seule adresse est valable par version de la carte (`?v=`) : les autres y
 * renvoient sans rien dessiner. L'hébergeur garde l'image, et changer
 * l'adresse au hasard ne fait pas travailler le serveur.
 */
export const Route = createFileRoute("/api/public/apercu/$slug")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const { OG_IMAGE_URL } = await import("@/lib/og-image");
        const away = (to: string) =>
          new Response(null, {
            status: 302,
            headers: { Location: to, "Cache-Control": "public, max-age=0, s-maxage=60" },
          });
        try {
          const { cardPath, cardToken } = await import("@/lib/link-card/model");
          const { drawCard, publicCard } = await import("@/lib/link-card/card.server");
          const url = new URL(request.url);
          const token = cardToken(url.searchParams.get("g"));
          const card = await publicCard(params.slug, token);
          // Événement inconnu ou non publié : l'image du site, sans dire lequel des deux.
          if (!card) return away(OG_IMAGE_URL);

          const guest = card.personal ? token : null;
          const asked = [...url.searchParams.keys()].sort().join();
          const exact =
            url.searchParams.get("v") === card.version &&
            url.searchParams.get("g") === guest &&
            asked === (guest ? "g,v" : "v");
          if (!exact) return away(cardPath(params.slug, card.version, guest));

          const { jpeg, complete } = await drawCard(card.content, url.origin);
          return new Response(new Uint8Array(jpeg), {
            headers: {
              "Content-Type": "image/jpeg",
              "Cache-Control": complete
                ? "public, max-age=86400, s-maxage=2592000"
                : "public, max-age=0, s-maxage=60",
              // La carte porte des noms de personnes : pas dans Google Images.
              "X-Robots-Tag": "noindex",
            },
          });
        } catch (error) {
          console.error("[apercu] carte non dessinée", error);
          return away(OG_IMAGE_URL);
        }
      },
    },
  },
});
