import * as React from "react";
import { Heading, Link, Section, Text } from "@react-email/components";
import type { SummaryContent } from "@/lib/daily-summary";
import type { TemplateEntry } from "./registry";
import { EmailButton, EmailLayout } from "./_layout";
import { brand, fonts, h1, panel, siteUrl, smallText, text } from "./_brand";

interface Props extends Partial<SummaryContent> {
  eventId?: string;
  eventLabel?: string;
  /** « Livre d'or », ou « Registre de condoléances » pour un hommage. */
  guestbookTitle?: string;
  email?: string;
}

const NO_TOTALS = { confirmed: 0, heads: 0, declined: 0, pending: 0 };
const s = (n: number) => (n > 1 ? "s" : "");
const nb = (n: number) => n.toLocaleString("fr-FR");

/** « 3 nouvelles réponses et 1 nouveau message » */
function headline(replies: number, words: number): string {
  const parts = [
    replies ? `${nb(replies)} nouvelle${s(replies)} réponse${s(replies)}` : "",
    words ? `${nb(words)} ${words > 1 ? "nouveaux messages" : "nouveau message"}` : "",
  ].filter(Boolean);
  return parts.join(" et ");
}

const sectionTitle = {
  fontFamily: fonts.sans,
  fontSize: "17px",
  fontWeight: 800,
  color: brand.ink,
  margin: "26px 0 4px",
};
const line = {
  borderTop: `1px solid ${brand.softBorder}`,
  padding: "12px 0",
};
const name = { ...text, fontSize: "15px", fontWeight: 700, color: brand.ink, margin: 0 };
const detail = { ...text, fontSize: "14px", margin: "2px 0 0" };

function Figure({ value, label }: { value: number; label: string }) {
  return (
    <td align="center" valign="top" width="25%" style={{ fontFamily: fonts.sans }}>
      <div style={{ fontSize: "26px", fontWeight: 800, lineHeight: "1.2", color: brand.ink }}>
        {nb(value)}
      </div>
      <div style={{ fontSize: "12px", lineHeight: "1.35", color: brand.muted }}>{label}</div>
    </td>
  );
}

function Line({ who, what, quote }: { who: string; what?: string; quote?: string | null }) {
  return (
    <Section style={line}>
      <Text style={name}>{who}</Text>
      {what ? <Text style={detail}>{what}</Text> : null}
      {quote ? <Text style={{ ...detail, color: brand.muted }}>« {quote} »</Text> : null}
    </Section>
  );
}

/** Le résumé du soir d'un événement Premium. Envoyé seulement s'il y a du nouveau. */
const Email = ({
  replies = [],
  moreReplies = 0,
  newReplies = 0,
  words = [],
  moreWords = 0,
  newWords = 0,
  totals = NO_TOTALS,
  eventId = "",
  eventLabel = "",
  guestbookTitle = "Livre d'or",
  email = "",
}: Props) => {
  const base = eventId ? `${siteUrl}/app/e/${eventId}` : `${siteUrl}/app`;
  const page = eventId ? (newReplies ? "/invites" : "/livre-or") : "";
  return (
    <EmailLayout
      preview={`${headline(newReplies, newWords)}${eventLabel ? ` pour ${eventLabel}` : ""}`}
      label="Résumé du soir"
      eyebrow={eventLabel || undefined}
      reason={`Cet e-mail est envoyé parce que le résumé du soir est actif sur votre compte${email ? ` ${email}` : " MonInvit"}.`}
    >
      <Heading as="h1" style={h1}>
        {headline(newReplies, newWords)}
      </Heading>

      {newReplies ? (
        <>
          <Section style={{ ...panel, padding: "18px 10px", margin: "0 0 6px" }}>
            <table role="presentation" width="100%" cellPadding={0} cellSpacing={0}>
              <tbody>
                <tr>
                  <Figure value={totals.confirmed} label={`confirmé${s(totals.confirmed)}`} />
                  <Figure value={totals.heads} label={`attendu${s(totals.heads)} en tout`} />
                  <Figure value={totals.declined} label={`absent${s(totals.declined)}`} />
                  <Figure value={totals.pending} label="sans réponse" />
                </tr>
              </tbody>
            </table>
          </Section>
          <Text style={sectionTitle}>Réponses</Text>
          {replies.map((r, i) => (
            <Line
              key={i}
              who={r.name}
              what={
                r.coming
                  ? `Présence confirmée${r.heads > 1 ? ` · ${nb(r.heads)} personnes` : ""}`
                  : "Ne pourra pas venir"
              }
              quote={r.message}
            />
          ))}
          {moreReplies ? (
            <Text style={smallText}>
              Et {nb(moreReplies)} autre{s(moreReplies)} réponse{s(moreReplies)}.
            </Text>
          ) : null}
        </>
      ) : null}

      {newWords ? (
        <>
          <Text style={sectionTitle}>{guestbookTitle}</Text>
          {words.map((w, i) => (
            <Line
              key={i}
              who={w.name}
              what={
                w.state === "private"
                  ? "Message privé, à lire dans votre espace"
                  : w.state === "pending"
                    ? "À valider avant publication"
                    : undefined
              }
              quote={w.message}
            />
          ))}
          {moreWords ? (
            <Text style={smallText}>
              Et {nb(moreWords)} autre{s(moreWords)} message{s(moreWords)}.
            </Text>
          ) : null}
        </>
      ) : null}

      <div style={{ height: "18px" }} />
      <EmailButton href={`${base}${page}`}>
        {newReplies ? "Voir mes invités" : "Lire les messages"}
      </EmailButton>
      <Text style={smallText}>
        Ce résumé part seulement les soirs où il y a du nouveau. Vous pouvez l'arrêter dans vos{" "}
        <Link
          href={`${siteUrl}/app/notifications-prefs`}
          style={{ color: brand.ink, fontWeight: 700 }}
        >
          alertes par e-mail
        </Link>
        .
      </Text>
    </EmailLayout>
  );
};

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => {
    const news = headline(Number(data?.newReplies ?? 0), Number(data?.newWords ?? 0));
    return data?.eventLabel ? `${data.eventLabel} : ${news}` : `Résumé du soir : ${news}`;
  },
  displayName: "Résumé du soir (Premium)",
  previewData: {
    eventId: "x",
    eventLabel: "Amina & Kwame",
    newReplies: 3,
    replies: [
      { name: "Awa Koné", coming: true, heads: 3, message: "Nous serons là, avec les enfants." },
      { name: "Yann Kouassi", coming: true, heads: 1, message: null },
      { name: "Aya Traoré", coming: false, heads: 0, message: null },
    ],
    newWords: 2,
    words: [
      { name: "Tante Adjoua", message: "Que votre maison soit pleine de rires.", state: "public" },
      { name: "Clément Yao", message: null, state: "private" },
    ],
    totals: { confirmed: 48, heads: 92, declined: 6, pending: 31 },
  },
} satisfies TemplateEntry;

export default Email;
