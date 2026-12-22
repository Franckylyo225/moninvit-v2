import * as React from "react";
import { Heading, Text } from "@react-email/components";
import { CodePanel, EmailLayout, NotePanel } from "./_layout";
import { h1, text } from "./_brand";

interface ReauthenticationEmailProps {
  token: string;
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <EmailLayout preview="Votre code de vérification MonInvit" label="Sécurité" eyebrow="Vérification">
    <Heading as="h1" style={h1}>
      Confirmez que c'est bien vous
    </Heading>
    <Text style={text}>Saisissez ce code dans MonInvit pour confirmer l'opération en cours. Ne le partagez avec personne.</Text>
    <CodePanel code={token} hint="Valable quelques minutes" />
    <NotePanel title="Ce n'est pas vous ?">Ignorez cet e-mail et changez votre mot de passe par précaution.</NotePanel>
  </EmailLayout>
);

export default ReauthenticationEmail;
