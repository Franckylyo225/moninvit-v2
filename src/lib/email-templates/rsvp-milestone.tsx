import * as React from "react";
import { Heading, Link, Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, fonts, h1, panel, siteUrl, smallText, text } from "./_brand";

interface Props {
  milestone?: number;
  coupleLabel?: string;
  slug?: string;
  email?: string;
}

const MESSAGES: Record<number, string> = {
  10: "Dix confirmations : votre événement fait déjà parler de lui.",
  20: "20 confirmations : le cercle proche se dessine.",
  50: "50 invités confirmés. Un beau cap.",
  100: "Le cap des 100 confirmations est franchi.",
  200: "200 confirmations : une grande fête se prépare.",
  500: "500 invités confirmés : un rassemblement d'exception.",
  1000: "1 000 confirmations.",
  2000: "Plus de 2 000 invités ont dit oui.",
};

const Email = ({ milestone = 10, coupleLabel = "", slug = "", email = "" }: Props) => {
  const message =
    MESSAGES[milestone] ?? `Vous avez atteint ${milestone} confirmations de présence.`;
  const publicUrl = slug ? `${siteUrl}/e/${slug}` : `${siteUrl}/app`;
  return (
    <EmailLayout
      preview={`${milestone} confirmation${milestone > 1 ? "s" : ""}${coupleLabel ? ` pour ${coupleLabel}` : ""}`}
      label="Réponses"
      eyebrow="Un cap est franchi"
      recipient={email}
    >
      <Heading as="h1" style={h1}>
        {coupleLabel ? `${coupleLabel}, vos invités répondent` : "Vos invités répondent"}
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
          CONFIRMATION{milestone > 1 ? "S" : ""} DE PRÉSENCE
        </Text>
      </Section>
      <Text style={text}>{message}</Text>
      <EmailButton href={`${siteUrl}/app`}>Voir mes invités</EmailButton>
      <Text style={smallText}>
        Pour recevoir plus de réponses, repartagez votre lien :{" "}
        <Link href={publicUrl} style={{ color: brand.ink, fontWeight: 700 }}>
          {publicUrl.replace(/^https?:\/\//, "")}
        </Link>
      </Text>
    </EmailLayout>
  );
};

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => {
    const n = Number(data?.milestone ?? 10);
    return `${n.toLocaleString("fr-FR")} confirmation${n > 1 ? "s" : ""}${data?.coupleLabel ? ` pour ${data.coupleLabel}` : ""}`;
  },
  displayName: "Palier de réponses atteint",
  previewData: { milestone: 50, coupleLabel: "Amina & Kwame", slug: "amina-kwame" },
} satisfies TemplateEntry;

export default Email;
