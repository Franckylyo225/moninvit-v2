import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { fbq } from "@/lib/facebook-pixel";
import { cleanPath, isPreviewRoute } from "@/lib/analytics";

/**
 * Track a Facebook Pixel PageView on every client-side route change.
 * The initial PageView is already emitted when the pixel script loads.
 */
export function useFacebookPixelPageView() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (isPreviewRoute(pathname)) return;
    fbq("track", "PageView", { page_path: cleanPath(pathname) });
  }, [pathname]);
}
