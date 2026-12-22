import * as React from "react";
import { Heading, Text } from "@react-email/components";
import { EmailButton, EmailLayout, NotePanel } from "./_layout";
import { h1, text } from "./_brand";

interface MagicLinkEmailProps {
  siteName: string;
  confirmationUrl: string;
}

export const MagicLinkEmail = ({ confirmationUrl }: MagicLinkEmailProps) => (
  <EmailLayout preview="Votre lien de connexion MonInvit" label="Sécurité" eyebrow="Connexion">
    <Heading as="h1" style={h1}>
      Votre lien de connexion
    </Heading>
    <Text style={text}>Cliquez sur le bouton pour vous connecter à votre espace MonInvit. Ce lien expire dans quelques minutes.</Text>
    <EmailButton href={confirmationUrl}>Me connecter</EmailButton>
    <NotePanel title="Ce n'est pas vous ?">Ignorez cet e-mail : personne ne pourra se connecter sans ce lien.</NotePanel>
  </EmailLayout>
);

export default MagicLinkEmail;
