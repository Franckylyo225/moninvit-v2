import type { EventFamily } from "@/server/types";
import {
  DEFAULT_WHATSAPP_INVITE_TEMPLATE,
  buildGuestInviteUrl,
  firstName,
  formatEventDate,
  renderWhatsAppInvite,
} from "@/lib/whatsapp-invite";

/** Message proposé par défaut, selon le type d'événement. */
const DEFAULTS: Record<EventFamily, string> = {
  mariage:
    "Bonjour {prenom}, {noms_maries} ont la joie de vous inviter à leur mariage, le {date}. Merci de confirmer votre présence ici : {lien_rsvp}",
  anniversaire:
    "Bonjour {prenom}, vous êtes invité·e à l'anniversaire de {noms_maries}, le {date}. Merci de confirmer votre présence ici : {lien_rsvp}",
  bapteme:
    "Bonjour {prenom}, vous êtes invité·e au baptême de {noms_maries}, le {date}. Merci de confirmer votre présence ici : {lien_rsvp}",
  entreprise:
    "Bonjour {prenom}, nous avons le plaisir de vous inviter à {noms_maries}, le {date}. Merci de confirmer votre présence ici : {lien_rsvp}",
  inauguration:
    "Bonjour {prenom}, nous avons le plaisir de vous inviter à l'inauguration de {noms_maries}, le {date}. Merci de confirmer votre présence ici : {lien_rsvp}",
  hommage:
    "Bonjour {prenom}, la famille vous convie à l'hommage rendu à {noms_maries}, le {date}. Merci de nous indiquer votre présence ici : {lien_rsvp}",
  autres:
    "Bonjour {prenom}, vous êtes invité·e à {noms_maries}, le {date}. Merci de confirmer votre présence ici : {lien_rsvp}",
};

export function defaultInviteTemplate(family: EventFamily): string {
  return DEFAULTS[family] ?? DEFAULTS.autres;
}

/**
 * Le modèle enregistré, ou celui de la famille si l'organisateur n'a rien
 * personnalisé (la valeur par défaut de la base parle de mariage pour tous).
 */
export function effectiveInviteTemplate(saved: string | null | undefined, family: EventFamily) {
  const t = saved?.trim();
  if (!t || t === DEFAULT_WHATSAPP_INVITE_TEMPLATE) return defaultInviteTemplate(family);
  return t;
}

export function isCustomTemplate(saved: string | null | undefined, family: EventFamily) {
  return effectiveInviteTemplate(saved, family) !== defaultInviteTemplate(family);
}

/** Variables utilisables dans le message, avec leur nom affiché. */
export const INVITE_VARIABLES = [
  { key: "prenom", label: "Prénom de l'invité" },
  { key: "noms_maries", label: "Vos noms" },
  { key: "date", label: "Date" },
  { key: "lien_rsvp", label: "Lien personnel" },
] as const;

export function eventNames(p1: string | null | undefined, p2: string | null | undefined) {
  const a = p1?.trim() ?? "";
  const b = p2?.trim() ?? "";
  return a && b ? `${a} & ${b}` : a || b;
}

export function renderInviteMessage(opts: {
  template: string;
  guestName: string;
  names: string;
  eventDate: string | null;
  slug: string | null;
  inviteToken?: string;
}) {
  return renderWhatsAppInvite(opts.template, {
    prenom: firstName(opts.guestName),
    noms_maries: opts.names,
    date: formatEventDate(opts.eventDate ?? ""),
    lien_rsvp: opts.slug
      ? buildGuestInviteUrl(opts.slug, opts.inviteToken)
      : "(lien disponible après publication)",
  });
}
