import * as React from "react";
import { Heading, Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, h1, panel, siteUrl, text } from "./_brand";

interface Props {
  subject?: string;
  message?: string;
  firstName?: string;
  email?: string;
}

/** Les mots de l'équipe sont cités tels quels : on garde les retours à la ligne. */
const quote: React.CSSProperties = { ...text, margin: 0, whiteSpace: "pre-wrap", color: brand.ink };

const SupportUserReplyEmail = ({ subject = "", message = "", firstName = "", email = "" }: Props) => (
  <EmailLayout preview="L'équipe MonInvit a répondu à votre message" label="Support" eyebrow="Nouvelle réponse" recipient={email}>
    <Heading as="h1" style={h1}>
      {firstName ? `${firstName}, nous` : "Nous"} vous avons répondu
    </Heading>
    <Text style={text}>Notre équipe vient de répondre{subject ? ` à votre demande « ${subject} »` : " à votre demande"}.</Text>
    <Section style={panel}>
      <Text style={quote}>{message}</Text>
    </Section>
    <EmailButton href={`${siteUrl}/app/support`}>Répondre dans MonInvit</EmailButton>
  </EmailLayout>
);

export const template = {
  component: SupportUserReplyEmail,
  subject: (data: Record<string, any>) =>
    data?.["subject"] ? `Réponse du support : ${data["subject"]}` : "Réponse du support MonInvit",
  displayName: "Support · réponse à la cliente",
  previewData: {
    subject: "Problème de paiement",
    message: "Bonjour, votre paiement a bien été enregistré. Votre page est en ligne.",
    firstName: "Awa",
  },
} satisfies TemplateEntry;

export default SupportUserReplyEmail;
