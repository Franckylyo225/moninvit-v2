// Server-only. Adresse IP du visiteur, telle que Vercel la transmet.
import { getRequest } from "@tanstack/react-start/server";

/** Première adresse de `x-forwarded-for` (posée par Vercel), sinon `x-real-ip`. */
export function clientIp(): string {
  try {
    const headers = getRequest()?.headers;
    const forwarded = headers?.get("x-forwarded-for")?.split(",")[0]?.trim();
    return forwarded || headers?.get("x-real-ip")?.trim() || "inconnue";
  } catch {
    return "inconnue";
  }
}
