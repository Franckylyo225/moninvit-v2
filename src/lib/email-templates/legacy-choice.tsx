import * as React from "react";
import { Heading, Section, Text } from "@react-email/components";
import { NEW_DESIGN_ADVANTAGES, SAME_FOR_BOTH } from "@/lib/legacy-advantages";
import type { TemplateEntry } from "./registry";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, h1, notePanel, noteText, panel, siteUrl, text } from "./_brand";

interface Props {
  eventId?: string;
  names?: string;
  /** Compte repris de la V1, sans mot de passe ni Google. */
  needsPassword?: boolean;
}

const point = { ...text, margin: "0 0 12px" };

/** Proposé une fois à qui a une invitation en ligne depuis la V1. */
const Email = ({ eventId = "", names = "", needsPassword = false }: Props) => (
  <EmailLayout
    preview="Votre invitation reste en ligne, identique. Un nouveau design vous attend, si vous le souhaitez."
    label="Votre invitation"
    eyebrow={names || undefined}
    reason="Cet e-mail vous est envoyé parce que votre invitation MonInvit est en ligne."
  >
    <Heading as="h1" style={h1}>
      Gardez votre page, ou passez au nouveau design
    </Heading>
    <Text style={text}>
      MonInvit fait peau neuve. Votre invitation, elle, n'a pas bougé : vos invités voient toujours
      la page que vous leur avez envoyée. À vous de décider si elle reste ainsi.
    </Text>

    <Section style={panel}>
      <Text style={{ ...point, fontWeight: 800, color: brand.ink }}>
        Ce que le nouveau design apporte
      </Text>
      {NEW_DESIGN_ADVANTAGES.map((a, i) => (
        <Text
          key={a.title}
          style={i === NEW_DESIGN_ADVANTAGES.length - 1 ? { ...point, margin: 0 } : point}
        >
          <strong style={{ color: brand.ink }}>{a.title}.</strong> {a.text}
        </Text>
      ))}
    </Section>

    <Text style={text}>
      Vous préférez votre page actuelle ? Vous pouvez la conserver, et changer d'avis plus tard.{" "}
      {SAME_FOR_BOTH}
    </Text>

    <EmailButton href={eventId ? `${siteUrl}/app/e/${eventId}/design` : `${siteUrl}/app`}>
      Comparer les deux versions
    </EmailButton>

    {needsPassword ? (
      <Section style={notePanel}>
        <Text style={noteText}>
          <strong style={{ color: brand.ink }}>Première connexion sur la nouvelle version ?</strong>{" "}
          Choisissez un nouveau mot de passe avec « Mot de passe oublié », ou continuez avec Google
          si votre compte utilise cette même adresse.
        </Text>
      </Section>
    ) : null}
  </EmailLayout>
);

export const template = {
  component: Email,
  subject: "Votre invitation : garder votre page ou passer au nouveau design",
  displayName: "Choix du design (pages V1)",
  previewData: {
    eventId: "00000000-0000-0000-0000-000000000000",
    names: "Aya & Marc",
    needsPassword: true,
  },
} satisfies TemplateEntry;
