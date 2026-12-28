import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth-middleware";

const input = z.object({
  eventId: z.string().uuid(),
  kind: z.enum(["carte", "enveloppe", "merci"]),
});

/** La carte du lien telle que les invités la recevront, pour l'organisateur. */
export const getLinkCard = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator((data) => input.parse(data))
  .handler(async ({ data, context }) => {
    const { ownerCard } = await import("./card.server");
    const origin = new URL(getRequest().url).origin;
    const jpeg = await ownerCard(data.eventId, context.userId, data.kind, origin);
    return { image: jpeg ? `data:image/jpeg;base64,${jpeg.toString("base64")}` : null };
  });
