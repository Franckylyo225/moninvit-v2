import * as React from "react";
import { Heading, Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, h1, panel, siteUrl, smallText, text } from "./_brand";

interface Props {
  subject?: string;
  message?: string;
  userEmail?: string;
  userName?: string;
  isNewTicket?: boolean;
}

const quote: React.CSSProperties = { ...text, margin: 0, whiteSpace: "pre-wrap", color: brand.ink };

const SupportAdminMessageEmail = ({ subject = "", message = "", userEmail = "", userName = "", isNewTicket = false }: Props) => (
  <EmailLayout
    preview={isNewTicket ? "Nouveau ticket support" : "Nouveau message support"}
    label="Équipe"
    eyebrow={isNewTicket ? "Nouveau ticket" : "Nouveau message"}
    signoff={false}
    reason="E-mail interne, envoyé aux administrateurs de MonInvit à chaque message de support."
  >
    <Heading as="h1" style={h1}>
      {subject || (isNewTicket ? "Nouveau ticket support" : "Nouveau message support")}
    </Heading>
    <Text style={text}>{userName || userEmail || "Une cliente"} vient d'écrire au support.</Text>
    <Section style={panel}>
      <Text style={quote}>{message}</Text>
    </Section>
    {userEmail ? (
      <Text style={smallText}>
        <strong style={{ color: brand.ink }}>E-mail :</strong> {userEmail}
      </Text>
    ) : null}
    <EmailButton href={`${siteUrl}/admin/support`}>Ouvrir le ticket</EmailButton>
  </EmailLayout>
);

export const template = {
  component: SupportAdminMessageEmail,
  subject: (data: Record<string, any>) =>
    `[Support] ${data?.["isNewTicket"] ? "Nouveau ticket" : "Nouveau message"}${data?.["subject"] ? ` : ${data["subject"]}` : ""}`,
  displayName: "Support · message d'une cliente (équipe)",
  previewData: {
    subject: "Problème de paiement",
    message: "Bonjour, je n'arrive pas à publier ma page après paiement.",
    userEmail: "awa@example.com",
    userName: "Awa Koné",
    isNewTicket: true,
  },
} satisfies TemplateEntry;

export default SupportAdminMessageEmail;
