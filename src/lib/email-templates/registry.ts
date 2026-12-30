import type { ComponentType } from "react";
import { template as rsvpMilestoneTemplate } from "./rsvp-milestone";
import { template as adminNewUserTemplate } from "./admin-new-user";
import { template as supportUserReplyTemplate } from "./support-user-reply";
import { template as supportAdminMessageTemplate } from "./support-admin-message";
import { template as welcomeTemplate } from "./welcome";
import { template as guestbookMilestoneTemplate } from "./guestbook-milestone";
import { template as dailySummaryTemplate } from "./daily-summary";
import { template as legacyChoiceTemplate } from "./legacy-choice";
import { template as purchaseConfirmationTemplate } from "./purchase-confirmation";

export interface TemplateEntry {
  component: ComponentType<any>;
  subject: string | ((data: Record<string, any>) => string);
  displayName?: string;
  previewData?: Record<string, any>;
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string;
}

export const TEMPLATES: Record<string, TemplateEntry> = {
  "rsvp-milestone": rsvpMilestoneTemplate,
  "admin-new-user": adminNewUserTemplate,
  "support-user-reply": supportUserReplyTemplate,
  "support-admin-message": supportAdminMessageTemplate,
  welcome: welcomeTemplate,
  "guestbook-milestone": guestbookMilestoneTemplate,
  "daily-summary": dailySummaryTemplate,
  "purchase-confirmation": purchaseConfirmationTemplate,
  "legacy-choice": legacyChoiceTemplate,
};
