import * as React from "react";
import { Heading, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, fonts, h1, siteUrl, text } from "./_brand";

interface Props {
  firstName?: string;
  email?: string;
}

const STEPS = [
  { title: "Choisissez votre événement", desc: "Mariage, anniversaire, baptême, gala…" },
  { title: "Donnez vie à votre page", desc: "Un thème, vos photos, la date et le lieu." },
  { title: "Partagez un seul lien", desc: "Sur WhatsApp, et suivez les réponses en direct." },
];

/** M1 · Bienvenue, envoyé une fois l'adresse confirmée (ou au premier passage Google). */
const WelcomeEmail = ({ firstName = "", email = "" }: Props) => (
  <EmailLayout preview="Votre compte MonInvit est prêt" label="Bienvenue" eyebrow="Votre compte est prêt" recipient={email}>
    <Heading as="h1" style={h1}>
      Bienvenue{firstName ? ` ${firstName}` : ""}.
    </Heading>
    <Text style={text}>
      Merci d'avoir rejoint MonInvit. En 10 minutes, votre invitation est en ligne et vos invités peuvent répondre
      depuis leur téléphone.
    </Text>
    <table role="presentation" cellPadding={0} cellSpacing={0} style={{ margin: "8px 0 10px" }}>
      <tbody>
        {STEPS.map((s, i) => (
          <tr key={s.title}>
            <td valign="top" style={{ padding: "0 14px 16px 0" }}>
              <div
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "30px",
                  background: i === 0 ? brand.primary : brand.panelBg,
                  color: i === 0 ? "#FFFFFF" : brand.ink,
                  fontFamily: fonts.sans,
                  fontSize: "13px",
                  fontWeight: 800,
                  lineHeight: "30px",
                  textAlign: "center",
                }}
              >
                {i + 1}
              </div>
            </td>
            <td style={{ padding: "0 0 16px", fontFamily: fonts.sans, fontSize: "14px", lineHeight: "1.5", color: brand.bodyInk }}>
              <b style={{ color: brand.ink }}>{s.title}</b>
              <br />
              {s.desc}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    <EmailButton href={`${siteUrl}/creer`}>Créer mon invitation</EmailButton>
  </EmailLayout>
);

export const template = {
  component: WelcomeEmail,
  subject: "Bienvenue sur MonInvit",
  displayName: "M1 · Bienvenue",
  previewData: { firstName: "Awa", email: "awa@example.com" },
} satisfies TemplateEntry;

export default WelcomeEmail;
