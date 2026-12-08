import * as React from "react";
import { Heading, Hr, Section, Text } from "@react-email/components";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, codeBox, divider, fonts, h1, panel, smallText, text } from "./_brand";

interface SignupEmailProps {
  siteName: string;
  siteUrl: string;
  recipient: string;
  token: string;
  confirmationUrl?: string;
  firstName?: string;
}

const sectionLabel: React.CSSProperties = {
  fontFamily: fonts.sans,
  fontSize: "11px",
  fontWeight: 700,
  color: brand.goldDeep,
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  margin: "0 0 16px",
};

const stepNumber: React.CSSProperties = {
  display: "inline-block",
  width: "28px",
  height: "28px",
  lineHeight: "28px",
  borderRadius: "50%",
  backgroundColor: brand.primary,
  color: "#FFFFFF",
  fontFamily: fonts.sans,
  fontSize: "13px",
  fontWeight: 700,
  textAlign: "center",
};

const stepTitle: React.CSSProperties = {
  fontFamily: fonts.sans,
  fontSize: "15px",
  fontWeight: 700,
  color: brand.ink,
  margin: "0 0 2px",
};

const stepDesc: React.CSSProperties = {
  fontFamily: fonts.sans,
  fontSize: "14px",
  lineHeight: "1.5",
  color: brand.muted,
  margin: 0,
};

export const SignupEmail = ({ token, confirmationUrl, firstName }: SignupEmailProps) => (
  <EmailLayout preview="Bienvenue sur MonInvit, confirmez votre adresse" eyebrow="Confirmation d'adresse">
    <Heading as="h1" style={h1}>
      Bienvenue{firstName ? `, ${firstName}` : ""}.
    </Heading>
    <Text style={text}>
      Confirmez votre adresse e-mail pour sécuriser votre compte et recevoir
      les réponses de vos invités.
    </Text>

    {confirmationUrl ? (
      <EmailButton href={confirmationUrl}>Confirmer mon adresse</EmailButton>
    ) : null}

    <Text style={smallText}>Ou saisissez ce code dans l'application :</Text>

    <Section style={panel}>
      <Text style={codeBox}>{token}</Text>
    </Section>

    <Text style={smallText}>Le lien et le code expirent dans 24 heures.</Text>

    <Hr style={divider} />

    <Text style={sectionLabel}>Et ensuite ?</Text>

    <table role="presentation" cellPadding={0} cellSpacing={0} style={{ width: "100%", marginBottom: "16px" }}>
      <tbody>
        {[
          { n: "1", title: "Choisissez votre thème", desc: "Pensé pour votre événement, modifiable à tout moment." },
          { n: "2", title: "Ajoutez votre programme", desc: "Lieux, horaires, photos. L'aperçu se met à jour en direct." },
          { n: "3", title: "Publiez et partagez", desc: "Un lien à envoyer sur WhatsApp, les réponses arrivent ici." },
        ].map((step) => (
          <tr key={step.n}>
            <td style={{ verticalAlign: "top", width: "40px", paddingBottom: "18px" }}>
              <div style={stepNumber}>{step.n}</div>
            </td>
            <td style={{ verticalAlign: "top", paddingBottom: "18px" }}>
              <p style={stepTitle}>{step.title}</p>
              <p style={stepDesc}>{step.desc}</p>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </EmailLayout>
);

export default SignupEmail;
