import * as React from "react";
import { Body, Container, Head, Html, Img, Link, Preview, Section, Text } from "@react-email/components";
import { LEGAL_ENTITY } from "@/lib/legal-entity";
import { WHATSAPP_BUSINESS_NUMBER } from "@/lib/support-contact";
import {
  body as bodyStyle,
  brand,
  buttonCell,
  buttonLink,
  buttonWrap,
  codeBox,
  codeHint,
  codeLabel,
  container,
  eyebrow as eyebrowStyle,
  fonts,
  footer,
  footerBrand,
  footerText,
  headerLabel,
  headerRow,
  logoHeartUrl,
  main,
  notePanel,
  noteText,
  panel,
  signoff as signoffStyle,
  siteUrl,
  wordmark,
} from "./_brand";

const whatsappUrl = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}`;

interface LayoutProps {
  /** Ligne d'aperçu dans la boîte de réception. Obligatoire. */
  preview: string;
  /** Catégorie en haut à droite : BIENVENUE, SÉCURITÉ, RÉPONSES… */
  label?: string;
  /** Mot d'accroche framboise au-dessus du titre. */
  eyebrow?: string;
  /** Adresse du compte, citée dans la mention de pied de page. */
  recipient?: string;
  /** Remplace la mention de pied de page (e-mails internes à l'équipe). */
  reason?: string;
  /** Signature « À très vite, L'équipe MonInvit ». Affichée par défaut. */
  signoff?: boolean;
  children: React.ReactNode;
}

/**
 * L'enveloppe commune à tous les e-mails MonInvit : en-tête, corps,
 * signature, pied de page sombre. Les modèles ne fournissent que leur contenu.
 *
 * `renderShellHtml` plus bas en est le jumeau en chaîne de caractères, pour
 * les envois construits à partir de HTML stocké en base.
 */
export function EmailLayout({ preview, label, eyebrow, recipient, reason, signoff = true, children }: LayoutProps) {
  return (
    <Html lang="fr" dir="ltr">
      <Head>
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light" />
        <meta name="x-apple-disable-message-reformatting" />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={headerRow}>
            <table role="presentation" width="100%" cellPadding={0} cellSpacing={0}>
              <tbody>
                <tr>
                  <td>
                    <table role="presentation" cellPadding={0} cellSpacing={0}>
                      <tbody>
                        <tr>
                          <td style={{ paddingRight: "8px" }}>
                            <Img src={logoHeartUrl} width="20" height="20" alt="" style={{ display: "block", border: 0 }} />
                          </td>
                          <td style={wordmark}>MonInvit</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                  {label ? (
                    <td align="right" style={headerLabel}>
                      {label}
                    </td>
                  ) : null}
                </tr>
              </tbody>
            </table>
          </Section>

          <Section style={bodyStyle}>
            {eyebrow ? <Text style={eyebrowStyle}>{eyebrow}</Text> : null}
            {children}
          </Section>

          {signoff ? (
            <Section style={signoffStyle}>
              <Text style={{ fontFamily: fonts.sans, fontSize: "14px", lineHeight: "1.6", color: brand.bodyInk, margin: 0 }}>
                À très vite,
                <br />
                <strong style={{ color: brand.ink }}>L'équipe MonInvit</strong>
                <br />
                <span style={{ fontSize: "13px", color: brand.faint }}>
                  Une question ? Répondez simplement à cet e-mail ou écrivez-nous sur{" "}
                  <Link href={whatsappUrl} style={{ color: brand.ink, fontWeight: 700 }}>
                    WhatsApp
                  </Link>
                  .
                </span>
              </Text>
            </Section>
          ) : null}

          <Section style={footer}>
            <table role="presentation" width="100%" cellPadding={0} cellSpacing={0}>
              <tbody>
                <tr>
                  <td style={footerBrand}>
                    <strong style={{ color: "#FFFFFF", fontSize: "13px" }}>MonInvit</strong> · {brand.tagline}
                    <br />
                    {LEGAL_ENTITY.name} · Abidjan, Côte d'Ivoire
                  </td>
                  <td align="right" style={{ ...footerBrand, color: brand.footerLink, whiteSpace: "nowrap" }}>
                    <Link href={`${siteUrl}/contact`} style={{ color: brand.footerLink, textDecoration: "underline" }}>
                      Aide
                    </Link>
                    {"  ·  "}
                    <Link
                      href={`${siteUrl}/politique-de-confidentialite`}
                      style={{ color: brand.footerLink, textDecoration: "underline" }}
                    >
                      Confidentialité
                    </Link>
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} style={footerText}>
                    {reason ??
                      `E-mail de service lié à votre compte${recipient ? ` ${recipient}` : " MonInvit"}. Il est envoyé même en cas de désinscription des offres.`}
                  </td>
                </tr>
              </tbody>
            </table>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

/** Bouton principal, en tableau pour Outlook. Un seul par e-mail. */
export function EmailButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <table role="presentation" cellPadding={0} cellSpacing={0} style={buttonWrap}>
      <tbody>
        <tr>
          <td align="center" style={buttonCell} {...({ bgcolor: brand.ink } as Record<string, string>)}>
            <a href={href} style={buttonLink}>
              {children}
            </a>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

/** Le code à six chiffres, en grand dans un encadré beige. */
export function CodePanel({ code, hint }: { code: string; hint?: string }) {
  return (
    <Section style={{ ...panel, padding: "26px 16px" }}>
      <Text style={codeLabel}>VOTRE CODE</Text>
      <Text style={codeBox}>{code}</Text>
      {hint ? <Text style={codeHint}>{hint}</Text> : null}
    </Section>
  );
}

/** Petit encadré d'information, titre en gras puis texte. */
export function NotePanel({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <Section style={notePanel}>
      <Text style={noteText}>
        {title ? <strong style={{ color: brand.ink }}>{title} </strong> : null}
        {children}
      </Text>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */

/**
 * Jumeau en chaîne de `EmailLayout`, pour les envois assemblés à partir de
 * fragments HTML stockés en base (automatisations, campagnes).
 *
 * `contentHtml` est inséré tel quel : à l'appelant d'échapper.
 */
export function renderShellHtml(opts: {
  contentHtml: string;
  eyebrow?: string;
  preheader?: string;
  label?: string;
  reason?: string;
}): string {
  const { contentHtml, eyebrow = "", preheader = "", label = "", reason = "" } = opts;
  const f = fonts.sans;
  return `<!doctype html>
<html lang="fr"><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta name="x-apple-disable-message-reformatting"/>
<meta name="color-scheme" content="light only"/>
<style>
  body{margin:0;padding:0;background:${brand.pageBg}}
  .content h1{margin:0 0 14px;font-family:${f};font-size:28px;line-height:1.18;font-weight:800;letter-spacing:-.6px;color:${brand.ink}}
  .content p{margin:0 0 18px}
  .content a{color:${brand.ink};font-weight:700}
  .content .note{font-size:13px;color:${brand.muted}}
  .content .box{background:${brand.panelBg};border-radius:16px;padding:16px 18px;margin:0 0 20px;font-size:14px;color:${brand.bodyInk}}
  @media (max-width:620px){ .card{width:100% !important} .px{padding-left:22px !important;padding-right:22px !important} .content h1{font-size:24px !important} }
</style></head>
<body style="margin:0;padding:0;background:${brand.pageBg}">
<div style="display:none;max-height:0;overflow:hidden">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${brand.pageBg}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" class="card" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#FFFFFF;border-radius:24px;overflow:hidden">
<tr><td class="px" style="padding:26px 40px 22px;border-bottom:1px solid ${brand.softBorder}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
  <td><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-right:8px"><img src="${logoHeartUrl}" width="20" height="20" alt="" style="display:block;border:0"></td><td style="font-family:${f};font-size:18px;font-weight:800;color:${brand.ink};letter-spacing:-.2px">MonInvit</td></tr></table></td>
  ${label ? `<td align="right" style="font-family:${f};font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${brand.faint}">${label}</td>` : ""}
</tr></table></td></tr>
<tr><td class="px content" style="padding:34px 40px 8px;font-family:${f};font-size:15px;line-height:1.6;color:${brand.bodyInk}">
  ${eyebrow ? `<div style="font-family:${f};font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${brand.primary};margin:0 0 10px">${eyebrow}</div>` : ""}
  ${contentHtml}
</td></tr>
<tr><td class="px" style="padding:10px 40px 34px;font-family:${f};font-size:14px;line-height:1.6;color:${brand.bodyInk}">À très vite,<br><b style="color:${brand.ink}">L'équipe MonInvit</b><br><span style="font-size:13px;color:${brand.faint}">Une question ? Répondez simplement à cet e-mail ou écrivez-nous sur <a href="${whatsappUrl}" style="color:${brand.ink};font-weight:700">WhatsApp</a>.</span></td></tr>
<tr><td class="px" style="background:${brand.footerBg};padding:24px 40px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
  <td style="font-family:${f};font-size:12px;line-height:1.6;color:${brand.footerInk}"><b style="color:#FFFFFF;font-size:13px">MonInvit</b> · ${brand.tagline}<br>${LEGAL_ENTITY.name} · Abidjan, Côte d'Ivoire</td>
  <td align="right" style="font-family:${f};font-size:12px;color:${brand.footerLink};white-space:nowrap"><a href="${siteUrl}/contact" style="color:${brand.footerLink};text-decoration:underline">Aide</a> &nbsp;·&nbsp; <a href="${siteUrl}/politique-de-confidentialite" style="color:${brand.footerLink};text-decoration:underline">Confidentialité</a></td></tr>
  <tr><td colspan="2" style="padding-top:12px;font-family:${f};font-size:11px;line-height:1.5;color:${brand.footerFaint}">${reason || "Vous recevez cet e-mail parce que vous avez un compte MonInvit."}</td></tr></table></td></tr>
</table></td></tr></table>
</body></html>`;
}
