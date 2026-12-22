import * as React from "react";
import { Heading, Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, h1, panel, siteUrl, smallText, text } from "./_brand";

interface AdminNewUserProps {
  userEmail?: string;
  userName?: string;
  signedUpAt?: string;
  totalUsers?: number;
}

const row: React.CSSProperties = { ...smallText, margin: "0 0 6px", color: brand.bodyInk };

const AdminNewUserEmail = ({ userEmail = "", userName = "", signedUpAt = "", totalUsers }: AdminNewUserProps) => (
  <EmailLayout
    preview={`Nouvelle inscription : ${userName || userEmail}`}
    label="Équipe"
    eyebrow="Nouvelle inscription"
    signoff={false}
    reason="E-mail interne, envoyé aux administrateurs de MonInvit à chaque inscription."
  >
    <Heading as="h1" style={h1}>
      {userName || "Un nouveau compte"} vient de s'inscrire
    </Heading>
    <Text style={text}>Un nouveau compte a été créé sur MonInvit.</Text>
    <Section style={panel}>
      {userName ? (
        <Text style={row}>
          <strong style={{ color: brand.ink }}>Nom :</strong> {userName}
        </Text>
      ) : null}
      <Text style={row}>
        <strong style={{ color: brand.ink }}>E-mail :</strong> {userEmail}
      </Text>
      {signedUpAt ? (
        <Text style={{ ...row, margin: 0 }}>
          <strong style={{ color: brand.ink }}>Inscription :</strong> {signedUpAt}
        </Text>
      ) : null}
      {typeof totalUsers === "number" ? (
        <Text style={{ ...row, margin: "6px 0 0" }}>
          <strong style={{ color: brand.ink }}>Comptes au total :</strong> {totalUsers}
        </Text>
      ) : null}
    </Section>
    <EmailButton href={`${siteUrl}/admin/users`}>Voir dans le back-office</EmailButton>
  </EmailLayout>
);

export const template = {
  component: AdminNewUserEmail,
  subject: (data: Record<string, any>) =>
    `Nouvelle inscription : ${data?.userName || data?.userEmail || "nouveau compte"}`,
  displayName: "Équipe · nouvelle inscription",
  previewData: { userEmail: "awa@example.com", userName: "Awa Koné", signedUpAt: "22/12/2026 14:30", totalUsers: 128 },
} satisfies TemplateEntry;

export default AdminNewUserEmail;
