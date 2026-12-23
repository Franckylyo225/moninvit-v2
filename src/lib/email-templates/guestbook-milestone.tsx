import * as React from "react";
import { Heading, Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, fonts, h1, panel, siteUrl, smallText, text } from "./_brand";

interface Props {
  milestone?: number;
  coupleLabel?: string;
  eventId?: string;
  email?: string;
}

const plural = (n: number) => (n > 1 ? "s" : "");

/** Le livre d'or franchit un palier (10, 20, 50, 100…) : l'organisateur est prévenu. */
const Email = ({ milestone = 10, coupleLabel = "", eventId = "", email = "" }: Props) => (
  <EmailLayout
    preview={`${milestone} mot${plural(milestone)} dans votre livre d'or`}
    label="Livre d'or"
    eyebrow="Un cap est franchi"
    recipient={email}
  >
    <Heading as="h1" style={h1}>
      {coupleLabel ? `${coupleLabel}, vos invités vous écrivent` : "Vos invités vous écrivent"}
    </Heading>
    <Section style={{ ...panel, textAlign: "center" }}>
      <Text
        style={{
          fontFamily: fonts.sans,
          fontSize: "44px",
          fontWeight: 800,
          lineHeight: "1.1",
          color: brand.ink,
          textAlign: "center",
          margin: 0,
        }}
      >
        {milestone.toLocaleString("fr-FR")}
      </Text>
      <Text
        style={{
          fontFamily: fonts.sans,
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "1.4px",
          color: brand.faint,
          textAlign: "center",
          margin: "6px 0 0",
        }}
      >
        MOT{milestone > 1 ? "S" : ""} DANS VOTRE LIVRE D'OR
      </Text>
    </Section>
    <Text style={text}>
      Vos invités ont laissé {milestone.toLocaleString("fr-FR")} mot{plural(milestone)}. Prenez le
      temps de les lire, et de valider ceux qui attendent votre accord.
    </Text>
    <EmailButton href={eventId ? `${siteUrl}/app/e/${eventId}/livre-or` : `${siteUrl}/app`}>
      Ouvrir le livre d'or
    </EmailButton>
    <Text style={smallText}>Vous pouvez couper ces e-mails dans les réglages du livre d'or.</Text>
  </EmailLayout>
);

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => {
    const n = Number(data?.milestone ?? 10);
    return `${n.toLocaleString("fr-FR")} mot${plural(n)} dans votre livre d'or`;
  },
  displayName: "Palier du livre d'or atteint",
  previewData: { milestone: 20, coupleLabel: "Amina & Kwame", eventId: "x" },
} satisfies TemplateEntry;

export default Email;
