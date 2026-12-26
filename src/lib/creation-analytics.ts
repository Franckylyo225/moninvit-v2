import { trackEvent, type AnalyticsEvent, type AnalyticsParams } from "@/lib/analytics";
import { awaitsAccount, readCreation, type CreationDraft } from "@/lib/creation-draft";

/**
 * Une étape de la création sans compte. Le type d'événement et la source
 * d'arrivée viennent du brouillon ; ses textes, jamais.
 */
export function trackCreation(
  name: AnalyticsEvent,
  params: AnalyticsParams = {},
  { once = false, draft = readCreation() }: { once?: boolean; draft?: CreationDraft | null } = {},
) {
  trackEvent(name, { ...creationParams(draft), ...params }, once ? draft?.id : undefined);
}

const ACCOUNT_FIRST = "account_first" as const;
const creationParams = (draft: CreationDraft | null): AnalyticsParams => ({
  flow_version: "invitation_first",
  event_type: draft?.family ?? undefined,
  acquisition_source: draft?.source,
});

/** Inscription et connexion : rattachées à la création si une invitation attend. */
export function trackAuth(
  name: "registration_started" | "login_started" | "sign_up" | "login" | "email_verified",
  method: "google" | "email",
  /** Compte concerné : une inscription ne se compte qu'une fois. Jamais envoyé. */
  userId?: string,
) {
  const draft = readCreation();
  const params = awaitsAccount(draft) ? creationParams(draft) : { flow_version: ACCOUNT_FIRST };
  trackEvent(name, { ...params, method }, userId);
}
