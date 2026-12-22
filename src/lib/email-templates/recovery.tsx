import * as React from "react";
import { Heading, Link, Text } from "@react-email/components";
import { EmailButton, EmailLayout, NotePanel } from "./_layout";
import { brand, h1, smallText, text } from "./_brand";

interface RecoveryEmailProps {
  siteName: string;
  confirmationUrl: string;
  token?: string;
  email?: string;
  firstName?: string;
}

/** M2 · Mot de passe oublié. */
export const RecoveryEmail = ({ confirmationUrl, email, firstName }: RecoveryEmailProps) => (
  <EmailLayout preview="Choisissez un nouveau mot de passe" label="Sécurité" eyebrow="Réinitialisation" recipient={email}>
    <Heading as="h1" style={h1}>
      Un nouveau mot de passe ?
    </Heading>
    <Text style={text}>
      {firstName ? `${firstName}, nous` : "Nous"} avons reçu une demande pour changer le mot de passe de votre compte.
      Cliquez sur le bouton pour en choisir un nouveau.
    </Text>
    <EmailButton href={confirmationUrl}>Choisir un nouveau mot de passe</EmailButton>
    <Text style={smallText}>
      Ce lien est valable une heure. Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :
      <br />
      <Link href={confirmationUrl} style={{ color: brand.ink, wordBreak: "break-all" }}>
        {confirmationUrl}
      </Link>
    </Text>
    <NotePanel title="Ce n'est pas vous ?">
      Ignorez ce message : votre mot de passe actuel reste valable et votre compte est protégé.
    </NotePanel>
  </EmailLayout>
);

export default RecoveryEmail;
