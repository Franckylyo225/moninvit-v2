/**
 * Génère les modèles HTML que Supabase envoie lui-même (Authentication → Email Templates)
 * à partir de la mise en page React des e-mails MonInvit, pour garder un seul design.
 *
 *   npx tsx scripts/render-supabase-emails.tsx
 *
 * Sortie : supabase-moninvit/emails/*.html, à coller dans le tableau de bord Supabase.
 * Les {{ .Variables }} sont celles des modèles Go de Supabase.
 */
import * as React from "react";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@react-email/components";
import { Heading, Link, Text } from "@react-email/components";
import { CodePanel, EmailButton, EmailLayout, NotePanel } from "../src/lib/email-templates/_layout";
import { brand, h1, smallText, text } from "../src/lib/email-templates/_brand";

const RECIPIENT = "{{ .Email }}";
const NOT_YOU = "Vous pouvez ignorer cet e-mail : sans ce code, personne ne peut utiliser votre adresse.";

const templates: Record<string, { subject: string; node: React.ReactElement }> = {
  confirmation: {
    subject: "Votre code de confirmation MonInvit",
    node: (
      <EmailLayout preview="Votre code de confirmation MonInvit" label="Sécurité" eyebrow="Confirmez votre adresse" recipient={RECIPIENT}>
        <Heading as="h1" style={h1}>
          Voici votre code
        </Heading>
        <Text style={text}>
          Pour terminer votre inscription, saisissez ce code dans MonInvit. Ne le partagez avec personne, même pas avec
          notre équipe.
        </Text>
        <CodePanel code="{{ .Token }}" hint="Valable une heure" />
        <NotePanel title="Ce n'est pas vous ?">{NOT_YOU}</NotePanel>
      </EmailLayout>
    ),
  },
  recovery: {
    subject: "Réinitialiser votre mot de passe MonInvit",
    node: (
      <EmailLayout preview="Choisissez un nouveau mot de passe" label="Sécurité" eyebrow="Réinitialisation" recipient={RECIPIENT}>
        <Heading as="h1" style={h1}>
          Un nouveau mot de passe ?
        </Heading>
        <Text style={text}>
          Nous avons reçu une demande pour changer le mot de passe de votre compte. Touchez le bouton pour en choisir un
          nouveau, ou saisissez le code ci-dessous sur la page de réinitialisation.
        </Text>
        <EmailButton href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery">
          Choisir un nouveau mot de passe
        </EmailButton>
        <CodePanel code="{{ .Token }}" hint="Le lien et le code sont valables une heure" />
        <Text style={smallText}>
          Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :
          <br />
          <Link
            href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery"
            style={{ color: brand.ink, wordBreak: "break-all" }}
          >
            {"{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery"}
          </Link>
        </Text>
        <NotePanel title="Ce n'est pas vous ?">
          Ignorez ce message : votre mot de passe actuel reste valable et votre compte est protégé.
        </NotePanel>
      </EmailLayout>
    ),
  },
  magic_link: {
    subject: "Votre code de connexion MonInvit",
    node: (
      <EmailLayout preview="Votre code de connexion MonInvit" label="Sécurité" eyebrow="Connexion" recipient={RECIPIENT}>
        <Heading as="h1" style={h1}>
          Votre code de connexion
        </Heading>
        <Text style={text}>Saisissez ce code dans MonInvit pour vous connecter. Ne le partagez avec personne.</Text>
        <CodePanel code="{{ .Token }}" hint="Valable une heure" />
        <NotePanel title="Ce n'est pas vous ?">{NOT_YOU}</NotePanel>
      </EmailLayout>
    ),
  },
  email_change: {
    subject: "Confirmez votre nouvelle adresse MonInvit",
    node: (
      <EmailLayout preview="Confirmez votre nouvelle adresse" label="Sécurité" eyebrow="Changement d'adresse" recipient={RECIPIENT}>
        <Heading as="h1" style={h1}>
          Confirmez votre nouvelle adresse
        </Heading>
        <Text style={text}>
          Vous avez demandé à utiliser <strong style={{ color: brand.ink }}>{"{{ .NewEmail }}"}</strong> pour votre
          compte MonInvit. Saisissez ce code pour confirmer le changement.
        </Text>
        <CodePanel code="{{ .Token }}" hint="Valable une heure" />
        <NotePanel title="Ce n'est pas vous ?">
          Ignorez ce message : votre adresse actuelle reste celle de votre compte.
        </NotePanel>
      </EmailLayout>
    ),
  },
};

const outDir = resolve(import.meta.dirname, "../supabase-moninvit/emails");
for (const [name, { subject, node }] of Object.entries(templates)) {
  const html = await render(node);
  writeFileSync(resolve(outDir, `${name}.html`), html);
  console.log(`${name}.html  (objet : ${subject})`);
}
