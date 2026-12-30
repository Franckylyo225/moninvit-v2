/**
 * Mesure d'audience (Google Analytics 4).
 *
 * Deux règles, tenues ici et nulle part ailleurs :
 *   - rien ne part sans l'accord du visiteur. Avant sa réponse, les événements
 *     attendent dans la mémoire de la page ; un refus les efface ;
 *   - aucune donnée personnelle : les adresses perdent leurs paramètres et les
 *     liens d'invitation (qui contiennent les prénoms) sont masqués, titre compris.
 */
import type { CreationFamily } from "@/lib/creation-fields";

export const GA_ID = "G-YZ4VKXCWED";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Les étapes de la création à l'achat. */
export type AnalyticsEvent =
  | "invitation_creation_started"
  | "event_type_selected"
  | "event_details_completed"
  | "theme_selected"
  | "invitation_generated"
  | "invitation_preview_viewed"
  | "signup_prompt_viewed"
  | "registration_started"
  | "login_started"
  | "sign_up"
  | "login"
  | "email_verified"
  | "draft_recovered"
  | "draft_recovery_failed"
  | "invitation_editor_opened"
  | "premium_activation_started"
  | "begin_checkout"
  | "purchase";

/** Tout ce qu'un événement peut porter. Une liste fermée : pas de texte saisi. */
export interface AnalyticsParams {
  event_type?: CreationFamily;
  theme_tier?: "standard" | "premium";
  method?: "google" | "email";
  /** `invitation_first` : créer avant de s'inscrire. `account_first` : l'ancien parcours. */
  flow_version?: "invitation_first" | "account_first";
  step?: string;
  /** D'où vient le visiteur : utm_source, sinon le site d'origine. */
  acquisition_source?: string;
  error_code?: string;
  offer?: "standard" | "premium";
  published?: boolean;
  transaction_id?: string;
  value?: number;
  currency?: "XOF";
  items?: { item_id: string; item_name: string; price: number; quantity: 1 }[];
}

/* ------------------------------------------------------ adresses propres --- */

/** Ces adresses contiennent les prénoms choisis pour l'invitation. */
const NAMED_PAGES = /^\/(e|invitation|livre-or|table)\/[^/]+/i;
/** Les seuls paramètres d'adresse utiles à la mesure. */
const KEPT_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
  "gclid",
  "gbraid",
  "wbraid",
];

export function cleanUrl(href: string): string {
  try {
    const url = new URL(href);
    const kept = new URLSearchParams();
    for (const k of KEPT_PARAMS) {
      const v = url.searchParams.get(k);
      // Une adresse e-mail glissée dans une campagne ne passe pas non plus.
      if (v && !v.includes("@")) kept.set(k, v);
    }
    const query = kept.toString();
    return `${url.origin}${cleanPath(url.pathname)}${query ? `?${query}` : ""}`;
  } catch {
    return "";
  }
}

/** Le site d'où vient le visiteur, jamais la page précise. */
function cleanReferrer(): string {
  try {
    return `${new URL(document.referrer).origin}/`;
  } catch {
    return "";
  }
}

function pageFields() {
  const { href, origin, pathname } = window.location;
  const location = cleanUrl(href);
  return {
    page_location: location,
    page_path: location.slice(origin.length),
    page_title: NAMED_PAGES.test(pathname) ? "Page d'un événement — MonInvit" : document.title,
    page_referrer: cleanReferrer(),
  };
}

function readSource(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const tidy = (v: string) =>
    v
      .toLowerCase()
      .replace(/^www\./, "")
      .slice(0, 40);
  const utm = new URLSearchParams(window.location.search).get("utm_source");
  if (utm && /^[\w.-]{1,40}$/.test(utm)) return tidy(utm);
  try {
    const from = new URL(document.referrer);
    return from.host === window.location.host ? undefined : tidy(from.hostname);
  } catch {
    return undefined;
  }
}

/** Lue à l'arrivée : les liens du site ne gardent pas les paramètres de campagne. */
const source = readSource();
/** Le chemin de la page, sans les prénoms qu'un lien d'invitation contient. */
export const cleanPath = (pathname: string) => {
  // Un lien d'invitation mal recopié mène à une page inconnue, prénoms compris.
  if (pathname === unknownPath) return "/404";
  return (
    pathname
      .replace(NAMED_PAGES, "/$1/-")
      .split("/")
      // Ni e-mail ni numéro, même écrit avec des séparateurs.
      .map((part) =>
        /@|%40/i.test(part) || /^[+\d\s().-]{7,}$/.test(part.replace(/%2B|%20/gi, "+"))
          ? "-"
          : part,
      )
      .join("/")
  );
};
let unknownPath: string | null = null;
/** Appelé par la page d'erreur 404, avant l'envoi de la page vue. */
export function markUnknownPath(pathname: string) {
  unknownPath = pathname;
}

/** « facebook », « google.com »… jamais une adresse complète. Rien sans accord. */
export const acquisitionSource = () => (allowed ? source : undefined);

/**
 * `/theme-thumb/*` sert d'aperçu (vignettes, téléphone de l'accueil en iframe) :
 * jamais de mesure d'audience ni de pixel, quel que soit le consentement.
 */
export function isPreviewRoute(
  path: string = typeof window === "undefined" ? "" : window.location.pathname,
) {
  return path.startsWith("/theme-thumb/");
}

/** Le vrai site seulement : ni ordinateur de développement, ni adresse d'essai Vercel. */
const onRealSite = () => /^(www\.)?moninvit\.com$/.test(window.location.hostname);
/** L'administration, c'est l'équipe : ses visites ne sont pas de l'audience. */
const onAdmin = () => /^\/admin(\/|$)/.test(window.location.pathname);

/* ----------------------------------------------------------------- envoi --- */

// IMPORTANT : gtag.js n'accepte QUE l'objet `arguments` dans dataLayer.
// Pousser un tableau (…args) fait silencieusement ignorer tous les hits.
export function gtag(...args: unknown[]) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === "function") {
    (window.gtag as (...a: unknown[]) => void)(...args);
    return;
  }
  function push(this: unknown) {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  }
  push(...(args as []));
}

/** `null` : le visiteur n'a pas encore répondu. */
let allowed: boolean | null = null;
/** Le visiteur a dit non : rien n'est mesuré, pas même un simple nombre. */
export const analyticsRefused = () => allowed === false;
let loaded = false;
let lastPath: string | null = null;
type Waiting = { name: AnalyticsEvent; params: Record<string, unknown>; once?: string };
let waiting: Waiting[] = [];

/** Réponse du visiteur, au chargement ou quand il la change. */
export function setAnalyticsConsent(ok: boolean) {
  if (typeof window === "undefined" || isPreviewRoute()) return;
  allowed = ok;
  if (!ok) waiting = [];
  trackPageView();
}

/** L'interrupteur prévu par Google : même déjà chargé, son script n'envoie plus rien. */
function syncSwitch(on: boolean) {
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = !on;
}

function load() {
  if (loaded) return;
  loaded = true;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
  gtag("js", new Date());
  // Vaut aussi pour les mesures automatiques de Google (défilement, durée).
  gtag("set", pageFields());
  // Les vues de pages sont envoyées manuellement (application single-page).
  gtag("config", GA_ID, { anonymize_ip: true, send_page_view: false, ...pageFields() });
}

/** Envoie une vue de page GA4 (sans doublon pour la même page), puis ce qui attendait. */
export function trackPageView() {
  if (typeof window === "undefined" || isPreviewRoute()) return;
  const measured = allowed === true && onRealSite() && !onAdmin();
  syncSwitch(measured);
  if (!measured) return;
  load();
  const path = window.location.pathname;
  if (lastPath !== path) {
    lastPath = path;
    const fields = pageFields();
    gtag("set", fields);
    gtag("event", "page_view", fields);
  }
  const queue = waiting;
  waiting = [];
  queue.forEach(send);
}

const SENT_KEY = "mi-mesure";
/** Vrai la première fois. Sans mémoire dans le navigateur : vrai pour cette page. */
const sentHere = new Set<string>();
function firstTime(key: string): boolean {
  if (sentHere.has(key)) return false;
  sentHere.add(key);
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(SENT_KEY) ?? "[]");
    const list = Array.isArray(raw) ? raw : [];
    if (list.includes(key)) return false;
    localStorage.setItem(SENT_KEY, JSON.stringify([...list, key].slice(-60)));
  } catch {
    /* mémoire refusée */
  }
  return true;
}

function send({ name, params, once }: Waiting) {
  if (once && !firstTime(`${name}:${once}`)) return;
  gtag("event", name, params);
}

/**
 * Un événement. `once` : une clé (brouillon, paiement) pour laquelle il ne part
 * qu'une fois, même après un rechargement ou dans un second onglet.
 */
export function trackEvent(name: AnalyticsEvent, params: AnalyticsParams = {}, once?: string) {
  if (typeof window === "undefined" || allowed === false || isPreviewRoute()) return;
  if (!onRealSite() || onAdmin()) return;
  const item = { name, params: { ...pageFields(), ...params }, once };
  if (allowed && loaded) send(item);
  // Sans accord, rien ne part ni ne s'enregistre : la page fermée, tout est oublié.
  else if (waiting.length < 40) waiting.push(item);
}
