import * as React from "react";
import { Heading, Text } from "@react-email/components";
import { EmailButton, EmailLayout, NotePanel } from "./_layout";
import { brand, h1, text } from "./_brand";

interface EmailChangeEmailProps {
  siteName: string;
  // oldEmail est l'adresse actuelle. Pour la moitié « nouvelle adresse » d'un
  // changement sécurisé, `email` vaut la nouvelle adresse : on affiche oldEmail.
  oldEmail: string;
  email: string;
  newEmail: string;
  confirmationUrl: string;
}

export const EmailChangeEmail = ({ oldEmail, newEmail, confirmationUrl, email }: EmailChangeEmailProps) => (
  <EmailLayout preview="Confirmez votre nouvelle adresse e-mail" label="Sécurité" eyebrow="Changement d'adresse" recipient={email}>
    <Heading as="h1" style={h1}>
      Confirmez votre nouvelle adresse
    </Heading>
    <Text style={text}>
      Vous avez demandé à remplacer l'adresse de votre compte <strong style={{ color: brand.ink }}>{oldEmail}</strong> par{" "}
      <strong style={{ color: brand.ink }}>{newEmail}</strong>.
    </Text>
    <EmailButton href={confirmationUrl}>Confirmer le changement</EmailButton>
    <NotePanel title="Ce n'est pas vous ?">
      Ne cliquez pas : votre adresse ne change pas. Écrivez-nous pour sécuriser votre compte.
    </NotePanel>
  </EmailLayout>
);

export default EmailChangeEmail;
