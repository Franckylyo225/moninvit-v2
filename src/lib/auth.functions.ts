import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
export const checkEmailAvailability = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ email: z.string().email() }).parse(data))
  .handler(async ({ data }) => {
    const { rateLimit, RULES } = await import("@/lib/rate-limit.server");
    await rateLimit(RULES.emailCheck);
    // La fonction SQL `email_exists` n'existe pas sur Neon : la vérification
    // lit `profiles` directement. C'est une commodité d'inscription, pas un
    // contrôle d'authentification.
    const { emailExists } = await import("@/lib/admin-stats.server");
    const exists = await emailExists(data.email);
    return { available: !exists };
  });
