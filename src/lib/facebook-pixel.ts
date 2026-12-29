/**
 * Pixel Facebook (Meta).
 *
 * Deux règles, tenues ici :
 *   - il ne se charge qu'avec l'accord « Publicité » (src/lib/consent.tsx) ;
 *   - il lit lui-même l'adresse de la page. Il reste donc à l'arrêt là où elle
 *     porte des prénoms (invitation, livre d'or, table) ou un jeton.
 */
import { cleanPath, isPreviewRoute } from "@/lib/analytics";

export const FB_PIXEL_ID = "262463860846118";

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

type Fbq = ((command: "init" | "track" | "trackCustom", ...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  push?: (x: unknown) => void;
  disablePushState?: boolean;
  allowDuplicatePageViews?: boolean;
};

export const FB_EVENTS = [
  "PageView",
  "Lead",
  "Purchase",
  "CompleteRegistration",
  "Contact",
] as const;

type FbEvent = (typeof FB_EVENTS)[number];

let allowed = false;
let started = false;
let lastPath: string | null = null;

/** Vrai si l'adresse de cette page ne doit pas partir chez Facebook. */
function privatePage(pathname: string, search = "", hash = "") {
  return (
    isPreviewRoute(pathname) ||
    pathname.startsWith("/reset-password") ||
    // `cleanPath` masque prénoms, e-mails et numéros : s'il change l'adresse, elle en contient.
    cleanPath(pathname) !== pathname ||
    /@|%40|token/i.test(search + hash)
  );
}
const onPrivatePage = () =>
  privatePage(window.location.pathname, window.location.search, window.location.hash);

export function fbq(
  command: "track" | "trackCustom",
  eventName: FbEvent | string,
  params?: Record<string, unknown>,
) {
  if (typeof window === "undefined" || !allowed || !started || onPrivatePage()) return;
  window.fbq?.(command, eventName, params);
}

/** La page précédente part aussi : si c'était une invitation, seul le site est gardé. */
function hideNamedReferrer() {
  try {
    const from = new URL(document.referrer);
    if (from.origin !== window.location.origin || !privatePage(from.pathname, from.search)) return;
    Object.defineProperty(document, "referrer", {
      configurable: true,
      get: () => `${from.origin}/`,
    });
  } catch {
    /* pas de page précédente */
  }
}

function start() {
  started = true;
  hideNamedReferrer();
  const n: Fbq = (window.fbq = function (this: unknown, ...args: unknown[]) {
    if (n.callMethod) n.callMethod.apply(this === window ? n : this, args);
    else n.queue?.push(args);
  });
  window._fbq ??= n;
  n.push = n as unknown as (x: unknown) => void;
  n.loaded = true;
  n.version = "2.0";
  n.queue = [];
  // Ni vue automatique à chaque changement d'adresse, ni relevé des clics.
  n.disablePushState = true;
  // Sans ce réglage, Facebook ignore toutes les pages après la première.
  n.allowDuplicatePageViews = true;
  (n as (...a: unknown[]) => void)("set", "autoConfig", false, FB_PIXEL_ID);
  n("init", FB_PIXEL_ID);

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

/** Met le pixel en marche ou en pause selon l'accord et la page, et compte la vue. */
export function syncFacebookPixel() {
  if (typeof window === "undefined") return;
  const on = allowed && !onPrivatePage();
  if (on && !started) start();
  if (!started) return;
  (window.fbq as ((...a: unknown[]) => void) | undefined)?.("consent", on ? "grant" : "revoke");
  const path = window.location.pathname;
  if (!on) lastPath = null;
  else if (path !== lastPath) {
    lastPath = path;
    fbq("track", "PageView");
  }
}

/** Réponse du visiteur sur la publicité, au chargement ou quand il la change. */
export function updateFacebookConsent(ok: boolean) {
  allowed = ok;
  syncFacebookPixel();
}
