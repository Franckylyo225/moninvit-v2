import * as React from "react";
import { Heading, Text } from "@react-email/components";
import { EmailButton, EmailLayout, NotePanel } from "./_layout";
import { h1, text } from "./_brand";

interface InviteEmailProps {
  siteName: string;
  siteUrl: string;
  confirmationUrl: string;
}

export const InviteEmail = ({ confirmationUrl }: InviteEmailProps) => (
  <EmailLayout preview="Vous êtes invitée à rejoindre MonInvit" label="Invitation" eyebrow="Accès à MonInvit">
    <Heading as="h1" style={h1}>
      Un compte vous attend
    </Heading>
    <Text style={text}>On vous a ouvert un accès à MonInvit. Acceptez l'invitation pour choisir votre mot de passe.</Text>
    <EmailButton href={confirmationUrl}>Accepter l'invitation</EmailButton>
    <NotePanel title="Vous n'attendiez pas cet e-mail ?">Ignorez-le : aucun compte ne sera activé.</NotePanel>
  </EmailLayout>
);

export default InviteEmail;
