import * as React from "react";
import { Heading, Text } from "@react-email/components";
import { CodePanel, EmailButton, EmailLayout, NotePanel } from "./_layout";
import { h1, text } from "./_brand";

interface SignupEmailProps {
  siteName: string;
  siteUrl: string;
  recipient: string;
  token: string;
  confirmationUrl?: string;
  firstName?: string;
}

/** Code de confirmation d'adresse, à l'inscription. */
export const SignupEmail = ({ token, confirmationUrl, firstName, recipient }: SignupEmailProps) => (
  <EmailLayout preview="Votre code de confirmation MonInvit" label="Sécurité" eyebrow="Confirmez votre adresse" recipient={recipient}>
    <Heading as="h1" style={h1}>
      Voici votre code{firstName ? `, ${firstName}` : ""}
    </Heading>
    <Text style={text}>
      Pour terminer votre inscription, saisissez ce code dans MonInvit. Ne le partagez avec personne, même pas avec
      notre équipe.
    </Text>
    <CodePanel code={token} hint="À saisir dans MonInvit" />
    {confirmationUrl ? <EmailButton href={confirmationUrl}>Confirmer mon adresse</EmailButton> : null}
    <NotePanel title="Ce n'est pas vous ?">
      Vous pouvez ignorer cet e-mail : sans ce code, personne ne peut utiliser votre adresse.
    </NotePanel>
  </EmailLayout>
);

export default SignupEmail;
