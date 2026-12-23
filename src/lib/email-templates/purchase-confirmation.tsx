import * as React from "react";
import { Heading, Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, fonts, h1, panel, siteUrl, smallText, text } from "./_brand";

// Confirmation d'achat : envoyée une seule fois, quand un paiement passe
// « réussi ». Sert de justificatif simple ; ce n'est pas une facture.

interface Props {
  email?: string;
  eventLabel?: string;
  eventId?: string;
  /** « Standard », « Premium », « Passage en Premium », « Livre d'or »… */
  offerLabel?: string;
  amountFcfa?: number;
  method?: string;
  paidAt?: string;
  reference?: string;
}

const fcfa = (n: number) => `${n.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} F CFA`;

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <tr>
      <td
        style={{
          fontFamily: fonts.sans,
          fontSize: "13px",
          color: brand.faint,
          padding: "7px 12px 7px 0",
          verticalAlign: "top",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </td>
      <td
        style={{
          fontFamily: fonts.sans,
          fontSize: strong ? "16px" : "14px",
          fontWeight: strong ? 800 : 600,
          color: brand.ink,
          padding: "7px 0",
          textAlign: "right",
          wordBreak: "break-word",
        }}
      >
        {value}
      </td>
    </tr>
  );
}

const Email = ({
  email = "",
  eventLabel = "",
  eventId = "",
  offerLabel = "Offre",
  amountFcfa = 0,
  method = "",
  paidAt = "",
  reference = "",
}: Props) => {
  const date = paidAt
    ? new Date(paidAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Africa/Abidjan",
      })
    : "";
  return (
    <EmailLayout
      preview={`Paiement de ${fcfa(amountFcfa)} confirmé${eventLabel ? ` pour ${eventLabel}` : ""}`}
      label="Paiement"
      eyebrow="Achat confirmé"
      recipient={email}
    >
      <Heading as="h1" style={h1}>
        Merci, votre paiement est bien reçu
      </Heading>
      <Text style={text}>
        Votre achat a bien été effectué
        {eventLabel ? (
          <>
            {" "}
            pour <strong style={{ color: brand.ink }}>{eventLabel}</strong>
          </>
        ) : null}
        . Votre offre est active dès maintenant.
      </Text>
      <Section style={panel}>
        <table role="presentation" width="100%" cellPadding={0} cellSpacing={0}>
          <tbody>
            <Row label="Achat" value={offerLabel} />
            <Row label="Montant payé" value={fcfa(amountFcfa)} strong />
            {method ? <Row label="Moyen de paiement" value={method} /> : null}
            {date ? <Row label="Date" value={date} /> : null}
            {reference ? <Row label="Référence" value={reference} /> : null}
          </tbody>
        </table>
      </Section>
      <EmailButton href={eventId ? `${siteUrl}/app/e/${eventId}` : `${siteUrl}/app`}>
        Ouvrir mon événement
      </EmailButton>
      <Text style={smallText}>
        Gardez cet e-mail comme justificatif de votre achat. Pour toute question, répondez
        simplement à ce message en indiquant la référence.
      </Text>
    </EmailLayout>
  );
};

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    `Paiement confirmé${data?.offerLabel ? ` : ${data.offerLabel}` : ""}${data?.eventLabel ? ` pour ${data.eventLabel}` : ""}`,
  displayName: "Confirmation d'achat",
  previewData: {
    email: "aya@example.com",
    eventLabel: "Aya & Konan",
    eventId: "",
    offerLabel: "Premium",
    amountFcfa: 29500,
    method: "Wave",
    paidAt: "2026-12-23T10:00:00Z",
    reference: "MI-8F3K2Q",
  },
} satisfies TemplateEntry;

export default Email;
