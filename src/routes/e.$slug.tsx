import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { usePageView } from "@/hooks/use-page-view";
import { InvitationNotFound } from "@/components/public/InvitationNotFound";
import { InvitationCover } from "@/components/public/InvitationCover";
import { OpeningPage } from "@/components/public/opening/OpeningPage";
import { resolveOpening } from "@/components/public/opening/config";

import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { getGuestByInviteToken, getPublicWedding } from "@/lib/public-wedding.functions";
import { loadTemplate } from "@/components/invitation-templates";
import { TemplatePending, useTemplate } from "@/components/invitation-templates/use-template";
import { loadLegacyInvitation, useLegacyInvitation } from "@/legacy-v1";
import type { LegacyPageData } from "@/legacy-v1/data";
import { TemplateRsvpForm } from "@/components/invitation-templates/rsvp-form";
import { IdentifiedRsvp } from "@/components/invitation-templates/rsvp-identified";
import { ParticleCanvas, RsvpBurstOverlay } from "@/components/particles/ParticleCanvas";
import { AmbientMusicPlayer } from "@/components/music/AmbientMusicPlayer";
import { V2GuestbookForm } from "@/components/invitation-templates/v2/guestbook-form";
import { isV2Theme } from "@/lib/themes-v2";
import { familyOfTheme } from "@/components/invitation-v3/family";
import { hasOpeningPage } from "@/lib/opening-pages";
import {
  readList,
  type EventSpeaker,
  type EventPerk,
  type EventPartner,
} from "@/lib/entreprise-sections";
import { RevealOnScroll } from "@/components/site/RevealOnScroll";
import type {
  BackgroundBase,
  Ceremony,
  Couple,
  EventType,
  TemplateId,
  ThemeId,
} from "@/lib/wedding-store";
import { resolveTheme } from "@/lib/wedding-theme";
import { buildPageModel } from "@/lib/page-model";
import { readCustomFields, readProgram, readStores, readTexts } from "@/lib/wedding-store";
import { isPaletteId, type PaletteId } from "@/lib/wedding-palette";
import { ThemeRoot } from "@/components/theme/ThemeRoot";
import { eventTypeMeta, normalizeEventType } from "@/lib/ceremony-meta";
import { cardToken, linkPreview, type CardEvent, type CardStep } from "@/lib/link-card/model";
import { eventName, hostName, pageFamily, shareDescription, shareTitle } from "@/lib/event-family";
import type {
  ParticleColorMode,
  ParticleIntensity,
  ParticleSize,
  ParticleSlug,
} from "@/lib/particles/types";

type Design = "v1" | "v2";
/** `?design=` compare les deux versions d'une page venue de la V1 (page « Design »). */
const askedDesign = (search: unknown): Design | undefined => {
  const d = (search as { design?: unknown } | undefined)?.design;
  return d === "v1" || d === "v2" ? d : undefined;
};

const publicWeddingQuery = (slug: string, design?: Design) =>
  queryOptions({
    queryKey: ["public-wedding", slug, design ?? "live"],
    queryFn: () => getPublicWedding({ data: { slug, design } }),
    staleTime: 30_000,
  });

export const Route = createFileRoute("/e/$slug")({
  loaderDeps: ({ search }) => ({ design: askedDesign(search) }),
  head: ({ params, loaderData, match }) => {
    const w = (loaderData as { wedding?: Record<string, unknown> | null } | undefined)?.wedding;
    const bride = (w?.partner1_name as string | undefined) ?? "";
    const groom = (w?.partner2_name as string | undefined) ?? "";
    const family = pageFamily({
      family: w?.event_type as string | undefined,
      theme: w?.theme as string | undefined,
      partner1Name: bride,
      partner2Name: groom,
    });
    // La carte du lien (thème, enveloppe d'un invité ou merci) et ses textes.
    const preview = linkPreview(
      params.slug,
      (w ?? {}) as CardEvent,
      ((loaderData as { ceremonies?: CardStep[] } | undefined)?.ceremonies ?? []) as CardStep[],
      {
        title: (w?.share_title as string | undefined) || shareTitle(family, bride, groom),
        description:
          (w?.share_description as string | undefined) ||
          (w?.intro_message as string | undefined) ||
          shareDescription(family),
        token: cardToken((match.search as { g?: unknown } | undefined)?.g),
      },
    );
    const url = `/e/${params.slug}`;
    // Pas d'og:url : Facebook irait lire cette adresse-là au lieu du lien partagé.
    const meta: Array<Record<string, string>> = [
      { title: preview.title },
      { name: "description", content: preview.description },
      // Noms, date et lieu d'une fête privée : le lien se partage, il ne se cherche
      // pas sur Google. Les aperçus WhatsApp et Facebook n'en dépendent pas.
      { name: "robots", content: "noindex" },
      { property: "og:title", content: preview.title },
      { property: "og:description", content: preview.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: preview.title },
      { name: "twitter:description", content: preview.description },
    ];
    if (w) {
      meta.push(
        { property: "og:image", content: preview.image },
        { property: "og:image:type", content: "image/jpeg" },
        { property: "og:image:alt", content: preview.alt },
        { name: "twitter:image", content: preview.image },
      );
    }
    return { meta, links: [{ rel: "canonical", href: url }] };
  },
  // Introuvable dès le chargement : le serveur répond alors en 404.
  loader: async ({ context, params, deps }) => {
    const data = await context.queryClient.ensureQueryData(
      publicWeddingQuery(params.slug, deps.design),
    );
    if (!data?.wedding) throw notFound();
    if (data.legacy) {
      await loadLegacyInvitation().catch(() => undefined);
      return { ...data, templateTheme: "rose-elegance" as ThemeId };
    }
    // Le thème est là avant le rendu, sur le serveur comme dans le navigateur.
    // S'il manque (connexion coupée), la page s'ouvre et le redemande.
    const templateTheme = (data.wedding.theme as ThemeId) ?? "rose-elegance";
    await loadTemplate(templateTheme).catch(() => undefined);
    return { ...data, templateTheme };
  },
  component: PublicInvitationPage,
  notFoundComponent: InvitationNotFound,
  errorComponent: InvitationNotFound,
});

type GuestPrefill = {
  id: string;
  name: string;
};

/**
 * Identifie l'invité à partir du token présent dans le lien personnel (?g=...).
 *
 * La recherche passe par une fonction serveur, et plus par un appel direct à
 * la base depuis le navigateur : `guests` est une table privée, et seul le
 * token — secret, propre à une personne — en ouvre une ligne.
 */
function useGuestFromInviteToken(slug: string) {
  const [guest, setGuest] = useState<GuestPrefill | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const found = new URLSearchParams(window.location.search).get("g");
    if (!found) return;
    let cancelled = false;
    void getGuestByInviteToken({ data: { slug, token: found } })
      .then(({ guest: row }) => {
        if (cancelled || !row) return;
        setToken(found);
        setGuest({ id: row.id, name: row.name ?? "" });
      })
      // Un token invalide ou expiré n'est pas une erreur de page : l'invitation
      // s'affiche, simplement sans l'accueil nominatif.
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return { token, guest };
}

function usePublicWedding() {
  const { slug } = Route.useParams();
  const { design } = Route.useLoaderDeps();
  // Les données arrivées avec la page servent de départ : pas de second appel.
  const initialData = Route.useLoaderData();
  const { data } = useSuspenseQuery({ ...publicWeddingQuery(slug, design), initialData });
  // Les deux versions côte à côte : rien n'est compté ni enregistré.
  return { slug, data, comparing: !!design };
}

function PublicInvitationPage() {
  const { data } = usePublicWedding();
  return data.legacy ? <LegacyInvitationPage /> : <CurrentInvitationPage />;
}

/** Invitation partagée avant la V2, gardée avec son design d'origine. */
function LegacyInvitationPage() {
  const { slug, data, comparing } = usePublicWedding();
  const { token, guest } = useGuestFromInviteToken(slug);
  const legacy = useLegacyInvitation();
  usePageView(comparing ? null : data.wedding?.id);
  if (!data.wedding || !data.legacy) throw notFound();
  return legacy.Page ? (
    <legacy.Page
      slug={slug}
      data={{
        wedding: data.legacy.wedding as LegacyPageData["wedding"],
        ceremonies: data.legacy.ceremonies,
        storySteps: data.storySteps,
        rsvpCount: data.rsvpCount,
      }}
      guest={guest}
      inviteToken={token}
      preview={comparing}
    />
  ) : (
    <TemplatePending failed={legacy.failed} onRetry={legacy.retry} />
  );
}

function CurrentInvitationPage() {
  const { slug, data, comparing } = usePublicWedding();
  const [rsvpBurst, setRsvpBurst] = useState(false);
  const eventId = data.wedding?.id ?? null;
  const [showSplash, setShowSplash] = useState(false);
  const { token: inviteToken, guest: guestPrefill } = useGuestFromInviteToken(slug);

  const splashOff =
    comparing ||
    (data.wedding as { splash_enabled?: boolean | null } | null)?.splash_enabled === false ||
    !hasOpeningPage((data.wedding as { event_type?: string | null } | null)?.event_type);
  // Sans page d'ouverture, le contenu écrit par le serveur se voit tout de suite.
  const [contentRevealed, setContentRevealed] = useState(splashOff);

  useEffect(() => {
    if (!eventId || typeof window === "undefined") return;
    if (splashOff) {
      setContentRevealed(true);
      return;
    }
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const key = `splash_seen_${eventId}`;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(key) !== null;
    } catch {
      /* storage unavailable */
    }
    if (reduced || seen) {
      setContentRevealed(true);
      return;
    }
    try {
      window.sessionStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
    setShowSplash(true);
  }, [eventId, splashOff]);

  const handleSplashOpenStart = useCallback(() => {
    // Révèle la page derrière les deux moitiés qui s'écartent
    setContentRevealed(true);
  }, []);

  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
    setContentRevealed(true);
  }, []);

  usePageView(comparing ? null : eventId);

  if (!data.wedding) throw notFound();

  const w = data.wedding;
  const rawCouple: Couple = {
    partner1Name: w.partner1_name,
    partner2Name: w.partner2_name,
    eventDate: w.event_date ?? "",
    city: w.city ?? "Abidjan",
    rsvpDeadline: (w as { rsvp_deadline?: string | null }).rsvp_deadline ?? undefined,
    introMessage: w.intro_message ?? "",
    coupleStory: w.couple_story ?? undefined,
    storyEnabled: (w as { story_enabled?: boolean | null }).story_enabled ?? true,
    storyTitle: (w as { story_title?: string | null }).story_title ?? undefined,
    storyBody: (w as { story_body?: string | null }).story_body ?? undefined,
    storyImages: readTexts((w as { story_images?: unknown }).story_images),
    storyStyle:
      ((w as { story_style?: Record<string, unknown> | null })
        .story_style as Couple["storyStyle"]) ?? {},
    storyLayout:
      ((w as { story_layout?: string | null }).story_layout as Couple["storyLayout"]) ?? "left",
    storyPhotoShape:
      ((w as { story_photo_shape?: string | null })
        .story_photo_shape as Couple["storyPhotoShape"]) ?? "rounded",
    speakers: readList<EventSpeaker>((w as { speakers?: unknown }).speakers),
    perks: readList<EventPerk>((w as { perks?: unknown }).perks),
    partners: readList<EventPartner>((w as { partners?: unknown }).partners),
    themeBlockEnabled: (w as { theme_block_enabled?: boolean | null }).theme_block_enabled ?? false,
    themeBlockTitle: (w as { theme_block_title?: string | null }).theme_block_title ?? undefined,
    themeBlockBody: (w as { theme_block_body?: string | null }).theme_block_body ?? undefined,
    themeBlockReference:
      (w as { theme_block_reference?: string | null }).theme_block_reference ?? undefined,
    themeBlockStyle:
      ((w as { theme_block_style?: Record<string, unknown> | null })
        .theme_block_style as Couple["themeBlockStyle"]) ?? {},
    storySteps: ((data as { storySteps?: Array<Record<string, unknown>> }).storySteps ?? []).map(
      (row) => ({
        id: String(row.id),
        year: (row.year as string | null) ?? null,
        title: (row.title as string | null) ?? null,
        text: (row.text as string | null) ?? null,
        photoUrl: (row.photo_url as string | null) ?? null,
      }),
    ),
    galleryEnabled: (w as { gallery_enabled?: boolean | null }).gallery_enabled ?? false,
    galleryTitle: (w as { gallery_title?: string | null }).gallery_title ?? undefined,
    galleryImages: readTexts((w as { gallery_images?: unknown }).gallery_images),
    galleryDisplay:
      ((w as { gallery_display?: string | null }).gallery_display as Couple["galleryDisplay"]) ??
      "grid",
    heroImageUrl: w.hero_image_url ?? undefined,
    templateId: (w.template_id as TemplateId) ?? "terracotta",
    theme: (w.theme as ThemeId) ?? "rose-elegance",
    palette: isPaletteId((w as { palette?: string | null }).palette)
      ? ((w as { palette?: string | null }).palette as PaletteId)
      : undefined,
    eventType: normalizeEventType((w as { event_type?: string | null }).event_type),
    accent: w.accent ?? undefined,
    accentColor: (w as { accent_color?: string | null }).accent_color ?? undefined,
    backgroundBase:
      ((w as { background_base?: string | null }).background_base as BackgroundBase | null) ??
      undefined,
    secondaryColor:
      ((w as { secondary_color?: string | null }).secondary_color as string | null) ?? undefined,
    ornamentColor:
      ((w as { ornament_color?: string | null }).ornament_color as string | null) ?? undefined,
    textColor: ((w as { text_color?: string | null }).text_color as string | null) ?? undefined,
    customFontTitle: (w as { custom_font_title?: string | null }).custom_font_title ?? null,
    customFontBody: (w as { custom_font_body?: string | null }).custom_font_body ?? null,

    hashtag: w.hashtag ?? undefined,
    slug: w.slug ?? undefined,
    isPublished: true,
    publishedAt: (w as { published_at?: string | null }).published_at ?? undefined,
    isLocked: true,
    contactName: (w as { contact_name?: string | null }).contact_name ?? undefined,
    contactPhone: (w as { contact_phone?: string | null }).contact_phone ?? undefined,
    contactEmail: (w as { contact_email?: string | null }).contact_email ?? undefined,
    dressCodeEnabled: (w as { dress_code_enabled?: boolean | null }).dress_code_enabled ?? false,
    dressCodeTitle: (w as { dress_code_title?: string | null }).dress_code_title ?? undefined,
    dressCodeDisplay:
      (w as { dress_code_display?: string | null }).dress_code_display === "moodboard"
        ? "moodboard"
        : "palette",
    dressCodeNote: (w as { dress_code_note?: string | null }).dress_code_note ?? undefined,
    dressCodeColors: readTexts((w as { dress_code_colors?: unknown }).dress_code_colors),
    dressCodeImages: readTexts((w as { dress_code_images?: unknown }).dress_code_images),
    customInfoTitle: (w as { custom_info_title?: string | null }).custom_info_title ?? undefined,
    customInfoBody: (w as { custom_info_body?: string | null }).custom_info_body ?? undefined,
    caption: (w as { caption?: string | null }).caption ?? undefined,
    countdownEnabled: (w as { countdown_enabled?: boolean | null }).countdown_enabled ?? true,
    countdownUnits: ((w as { countdown_units?: string[] | null })
      .countdown_units as Couple["countdownUnits"]) ?? ["days", "hours", "minutes", "seconds"],
    countdownStyle:
      ((w as { countdown_style?: Record<string, unknown> | null })
        .countdown_style as Couple["countdownStyle"]) ?? {},
    practicalInfoEnabled:
      (w as { practical_info_enabled?: boolean | null }).practical_info_enabled ?? false,
    practicalParking: (w as { practical_parking?: string | null }).practical_parking ?? undefined,
    practicalAccommodation:
      (w as { practical_accommodation?: string | null }).practical_accommodation ?? undefined,
    practicalContactName:
      (w as { practical_contact_name?: string | null }).practical_contact_name ?? undefined,
    practicalContactPhone:
      (w as { practical_contact_phone?: string | null }).practical_contact_phone ?? undefined,
    practicalCustomFields: readCustomFields(
      (w as { practical_custom_fields?: unknown }).practical_custom_fields,
    ),
    registryEnabled: (w as { registry_enabled?: boolean | null }).registry_enabled ?? false,
    registryTitle: (w as { registry_title?: string | null }).registry_title ?? undefined,
    registryNote: (w as { registry_note?: string | null }).registry_note ?? undefined,
    registryStores: readStores((w as { registry_stores?: unknown }).registry_stores),
    particleEffectSlug:
      ((w as { particle_effect_slug?: string | null })
        .particle_effect_slug as ParticleSlug | null) ?? null,
    particleIntensity:
      ((w as { particle_intensity?: string | null }).particle_intensity as ParticleIntensity) ??
      "normal",
    particleSpeed: (w as { particle_speed?: number | null }).particle_speed ?? 1,
    particleSize:
      ((w as { particle_size?: string | null }).particle_size as ParticleSize) ?? "normal",
    particleColorMode:
      ((w as { particle_color_mode?: string | null }).particle_color_mode as ParticleColorMode) ??
      "auto",
    particleTriggerOpen:
      (w as { particle_trigger_open?: boolean | null }).particle_trigger_open ?? true,
    particleTriggerLoop:
      (w as { particle_trigger_loop?: boolean | null }).particle_trigger_loop ?? false,
    particleTriggerRsvp:
      (w as { particle_trigger_rsvp?: boolean | null }).particle_trigger_rsvp ?? true,
    musicEnabled: (w as { music_enabled?: boolean | null }).music_enabled ?? false,
    musicSlug: ((w as { music_slug?: string | null }).music_slug as string | null) ?? null,
    hasGuestbook: !!(w as { has_guestbook?: boolean | null }).has_guestbook,
    guestbookTitle: (w as { guestbook_title?: string | null }).guestbook_title ?? undefined,
    guestbookSubtitle:
      (w as { guestbook_subtitle?: string | null }).guestbook_subtitle ?? undefined,
    splashEnabled: (w as { splash_enabled?: boolean | null }).splash_enabled ?? true,
    splashBgMode:
      ((w as { splash_bg_mode?: string | null }).splash_bg_mode as Couple["splashBgMode"]) ??
      "theme",
    splashBgColor: (w as { splash_bg_color?: string | null }).splash_bg_color ?? null,
    splashBgImageUrl: (w as { splash_bg_image_url?: string | null }).splash_bg_image_url ?? null,
    splashKicker: (w as { splash_kicker?: string | null }).splash_kicker ?? null,
    splashTapLabel: (w as { splash_tap_label?: string | null }).splash_tap_label ?? null,
    splashShowDate: (w as { splash_show_date?: boolean | null }).splash_show_date ?? true,
    openingPageModel:
      (w as { opening_page_model?: string | null }).opening_page_model ?? "classique",
    openingPageEffect: (w as { opening_page_effect?: string | null }).opening_page_effect ?? "tap",
    openingPageConfig:
      ((w as { opening_page_config?: Record<string, unknown> | null }).opening_page_config as
        Couple["openingPageConfig"] | null) ?? {},
  };

  const rawCeremonies: Ceremony[] = (data.ceremonies ?? []).map((c) => ({
    id: c.id,
    type: (c.type as Ceremony["type"]) ?? "autre",
    label: c.label ?? "",
    name: c.name ?? "",
    date: c.date ?? "",
    timeStart: c.time_start ?? "",
    timeEnd: c.time_end ?? undefined,
    venue: c.venue ?? "",
    mapsUrl: c.maps_url ?? undefined,
    dressCode: c.dress_code ?? undefined,
    color: c.color ?? "#993556",
    capacity: c.capacity ?? undefined,
    notes: c.notes ?? undefined,
    program: readProgram(c.program),
    status: (c.status as Ceremony["status"]) ?? "publiée",
    publicSlug: c.public_slug ?? "",
    sortOrder: c.sort_order ?? 0,
  }));
  // Ce que les invités voient : date principale, programme publié, contenus
  // masqués retirés, un seul contact (le même calcul que l'aperçu de l'éditeur).
  const { couple, ceremonies } = buildPageModel(rawCouple, rawCeremonies);

  // ---- RSVP visibility: enabled toggle + optional quota
  const rsvpEnabled = !!w.rsvp_enabled;
  const rsvpQuota = typeof w.rsvp_quota === "number" && w.rsvp_quota > 0 ? w.rsvp_quota : null;
  const rsvpCount = data.rsvpCount ?? 0;
  const quotaReached = rsvpQuota != null && rsvpCount >= rsvpQuota;
  const quotaBehavior = w.rsvp_quota_behavior === "hide" ? "hide" : "message";

  const resolved = resolveTheme(couple);
  const eventFamily = pageFamily({ ...couple, family: couple.eventType });
  const opening = resolveOpening(couple, eventFamily);
  // Override couple.accent with resolved accent so templates that read couple.accent
  // reflect the user's chosen colour.
  const coupleTheme: Couple = { ...couple, accent: resolved.accent };
  const template = useTemplate(coupleTheme.theme);
  const Template = template.Template;

  // Parcours V3 (thèmes V2) : qui reçoit, quel événement, jusqu'à quand.
  const ownersLabel = hostName(eventFamily, coupleTheme.partner1Name, coupleTheme.partner2Name);
  const guestbookPublic = (w as { guestbook_public?: boolean | null }).guestbook_public !== false;
  const frDay = (
    iso?: string,
    opts: Intl.DateTimeFormatOptions = {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  ) => {
    const d = iso ? new Date(`${iso.slice(0, 10)}T12:00:00`) : null;
    return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR", opts) : "";
  };
  const eventLine = [
    eventTypeMeta[eventFamily].label,
    frDay(coupleTheme.eventDate),
    coupleTheme.city,
  ]
    .filter(Boolean)
    .join(" · ");
  // Le nom de l'événement, comme le thème l'affiche : pour une entreprise, le
  // second champ porte le nom de l'événement et le premier l'organisateur.
  const eventTitle = eventName(eventFamily, coupleTheme.partner1Name, coupleTheme.partner2Name);
  // La première photo de galerie ne sert de repli que si la galerie est visible.
  const eventPhoto =
    coupleTheme.heroImageUrl ||
    (coupleTheme.galleryEnabled ? coupleTheme.galleryImages?.[0] : undefined) ||
    undefined;
  const deadlineLabel = couple.rsvpDeadline
    ? `Avant le ${frDay(couple.rsvpDeadline, { day: "numeric", month: "short" })}`
    : undefined;

  // Le livre d'or est une section de la page, sur tous les thèmes. Les thèmes
  // classiques le lisent par le contexte (voir TemplateBottomSections).
  const guestbookSlot = coupleTheme.hasGuestbook ? (
    <V2GuestbookForm
      eventId={w.id}
      owners={ownersLabel}
      theme={coupleTheme.theme}
      isPublic={guestbookPublic}
    />
  ) : null;
  const rsvpSlot = !rsvpEnabled ? null : quotaReached ? (
    quotaBehavior === "hide" ? null : isV2Theme(coupleTheme.theme) ? (
      <div className="mi-rsvp-v2 mi-rsvp-done">
        <h2 className="k-h2">Il n'y a plus de place disponible</h2>
        <p className="k-p">
          Le nombre maximum d'invités a été atteint. Merci de votre compréhension.
        </p>
      </div>
    ) : (
      <section className="mt-12 w-full max-w-full px-5 py-8 text-center sm:px-8">
        <p className="font-serif text-xl italic" style={{ color: resolved.accent }}>
          Il n'y a plus de place disponible
        </p>
        <p className="mt-2 text-sm opacity-70">
          Le nombre maximum d'invités a été atteint. Merci de votre compréhension.
        </p>
      </section>
    )
  ) : guestPrefill && inviteToken ? (
    <IdentifiedRsvp
      theme={coupleTheme.theme}
      slug={slug}
      token={inviteToken}
      guestName={guestPrefill.name}
      ceremonies={ceremonies}
      onConfirmed={() => {
        if (coupleTheme.particleTriggerRsvp !== false) setRsvpBurst(true);
      }}
    />
  ) : (
    <TemplateRsvpForm
      theme={coupleTheme.theme}
      slug={slug}
      eventId={comparing ? undefined : w.id}
      ceremonies={ceremonies}
      owners={ownersLabel}
      eventLine={eventLine}
      eventTitle={eventTitle}
      eventPhoto={eventPhoto}
      deadline={deadlineLabel}
      guestbook={coupleTheme.hasGuestbook ? { eventId: w.id, isPublic: guestbookPublic } : null}
      onConfirmed={() => {
        if (coupleTheme.particleTriggerRsvp !== false) setRsvpBurst(true);
      }}
    />
  );

  const cover = (seenKey?: string) => (
    <InvitationCover
      // Hors mariage, le second champ n'est pas un second prénom.
      names={(eventFamily === "mariage"
        ? [coupleTheme.partner1Name, coupleTheme.partner2Name]
        : [coupleTheme.partner1Name]
      ).filter((n) => !!n?.trim())}
      theme={resolved}
      seenKey={seenKey}
    />
  );

  return (
    <>
      {contentRevealed ? null : cover(eventId ? `splash_seen_${eventId}` : undefined)}
      {showSplash &&
      opening.enabled &&
      hasOpeningPage((data.wedding as { event_type?: string | null } | null)?.event_type) ? (
        <OpeningPage
          opening={opening}
          greeting={guestPrefill?.name ? `Bonjour ${guestPrefill.name.split(" ")[0]}` : null}
          partner1Name={coupleTheme.partner1Name}
          partner2Name={coupleTheme.partner2Name}
          eventDate={coupleTheme.eventDate}
          city={coupleTheme.city}
          theme={resolved}
          onDone={handleSplashDone}
          onOpenStart={handleSplashOpenStart}
          family={eventFamily}
          couple={coupleTheme}
          ceremonies={ceremonies}
          pending={cover()}
        />
      ) : null}
      <ThemeRoot
        couple={coupleTheme}
        className={`relative invitation-content${contentRevealed ? " revealed" : ""}`}
      >
        {coupleTheme.particleEffectSlug ? (
          <ParticleCanvas
            config={{
              slug: coupleTheme.particleEffectSlug as ParticleSlug,
              intensity: (coupleTheme.particleIntensity ?? "normal") as ParticleIntensity,
              speed: coupleTheme.particleSpeed ?? 1,
              size: (coupleTheme.particleSize ?? "normal") as ParticleSize,
              colorMode: (coupleTheme.particleColorMode ?? "auto") as ParticleColorMode,
              accentColor: resolved.accent,
              ornamentColor: resolved.ornament,
            }}
            burstOnMount={coupleTheme.particleTriggerOpen ? 24 : 0}
            loop={!!coupleTheme.particleTriggerLoop}
            active={contentRevealed}
          />
        ) : null}

        {rsvpBurst ? (
          <RsvpBurstOverlay
            accentColor={resolved.accent}
            ornamentColor={resolved.ornament}
            onDone={() => setRsvpBurst(false)}
          />
        ) : null}

        <RevealOnScroll>
          {Template ? (
            <Template
              couple={coupleTheme}
              ceremonies={ceremonies}
              rsvpSlot={rsvpSlot}
              guestbookSlot={guestbookSlot}
            />
          ) : (
            <TemplatePending failed={template.failed} onRetry={template.retry} />
          )}
        </RevealOnScroll>
        <AmbientMusicPlayer slug={coupleTheme.musicSlug} enabled={coupleTheme.musicEnabled} />
      </ThemeRoot>
    </>
  );
}
