import { useEffect } from "react";
import { recordPageView } from "@/lib/public-content.functions";

/**
 * Records one page view per visitor session for a published invitation page.
 * Deduplicated with sessionStorage so a reload during the same visit doesn't
 * inflate the counter.
 */
export function usePageView(eventId?: string | null) {
  useEffect(() => {
    if (!eventId || typeof window === "undefined") return;
    const key = `mi_view_${eventId}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      /* storage unavailable — count the view anyway */
    }
    // Une vue non comptée n'est pas une erreur à remonter au visiteur.
    void recordPageView({
      data: {
        eventId,
        referrer: document.referrer ? document.referrer.slice(0, 300) : null,
      },
    }).catch(() => {});
  }, [eventId]);
}
