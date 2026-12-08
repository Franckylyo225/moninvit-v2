import * as React from "react";
import { Heading, Section, Text } from "@react-email/components";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, fonts, h1, panel, smallText, text } from "./_brand";

interface RecoveryEmailProps {
  siteName: string;
  confirmationUrl: string;
  token?: string;
  email?: string;
}

const lockIcon: React.CSSProperties = {
  display: "inline-block",
  width: "44px",
  height: "44px",
  lineHeight: "44px",
  borderRadius: "12px",
  backgroundColor: brand.panelBg,
  textAlign: "center",
  fontSize: "20px",
  marginBottom: "16px",
};

const warningPanel: React.CSSProperties = {
  backgroundColor: brand.panelBg,
  border: `1px solid ${brand.softBorder}`,
  borderRadius: "14px",
  padding: "16px 20px",
  margin: "0 0 22px",
};

const warningText: React.CSSProperties = {
  fontFamily: fonts.sans,
  fontSize: "14px",
  lineHeight: "1.6",
  color: brand.bodyInk,
  margin: 0,
};

export const RecoveryEmail = ({ confirmationUrl, email }: RecoveryEmailProps) => (
  <EmailLayout preview="Réinitialiser votre mot de passe" eyebrow="Sécurité du compte">
    <div style={lockIcon}>&#128274;</div>

    <Heading as="h1" style={h1}>
      Réinitialiser votre mot de passe
    </Heading>
    <Text style={text}>
      Vous avez demandé un nouveau mot de passe
      {email ? (
        <>
          {" "}pour le compte <strong>{email}</strong>
        </>
      ) : null}
      . Ce lien est valable 30 minutes.
    </Text>

    <EmailButton href={confirmationUrl}>Choisir un nouveau mot de passe</EmailButton>

    <Section style={warningPanel}>
      <Text style={warningText}>
        <strong>Ce n'était pas vous ?</strong> Ignorez cet e-mail : votre mot de passe ne
        change pas.
      </Text>
    </Section>

    <Text style={smallText}>
      Si vous continuez à recevoir ces messages sans les avoir demandés, contactez-nous
      à support@moninvit.com.
    </Text>
  </EmailLayout>
);

export default RecoveryEmail;
