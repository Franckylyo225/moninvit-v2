import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Accent, SitePage } from "@/components/site3/SitePage";
import { whatsappSupportUrl } from "@/lib/support-contact";
import { fbq } from "@/lib/facebook-pixel";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — MonInvit.com" },
      {
        name: "description",
        content:
          "Une question sur votre invitation en ligne ? Écrivez-nous sur WhatsApp, à contact@moninvit.com ou via le formulaire de contact MonInvit.",
      },
      { property: "og:title", content: "Contact — MonInvit.com" },
      {
        property: "og:description",
        content: "Contactez l'équipe MonInvit.com : questions, assistance et partenariats.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Merci d'indiquer votre nom." })
    .max(100, { message: "Nom trop long (100 caractères max)." }),
  email: z
    .string()
    .trim()
    .email({ message: "Adresse e-mail invalide." })
    .max(255, { message: "E-mail trop long." }),
  subject: z
    .string()
    .trim()
    .min(1, { message: "Merci d'indiquer un sujet." })
    .max(150, { message: "Sujet trop long (150 caractères max)." }),
  message: z
    .string()
    .trim()
    .min(10, { message: "Votre message doit faire au moins 10 caractères." })
    .max(2000, { message: "Message trop long (2000 caractères max)." }),
});

const CONTACT_EMAIL = "contact@moninvit.com";

function ContactPage() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  function update(key: keyof typeof values, v: string) {
    setValues((s) => ({ ...s, [key]: v }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0]);
        if (!next[k]) next[k] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    const d = parsed.data;
    const body = `Nom : ${d.name}\nE-mail : ${d.email}\n\n${d.message}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      d.subject,
    )}&body=${encodeURIComponent(body)}`;
    fbq("track", "Contact", { subject: d.subject });
    setSent(true);
  }

  return (
    <SitePage
      eyebrow="Contact"
      title={
        <>
          Parlons de <Accent>votre événement.</Accent>
        </>
      }
      intro="Une question, une hésitation, une idée ? Notre équipe basée à Abidjan vous répond sous 24 heures ouvrées."
    >
      <div
        className="g s3contact"
        style={{
          gridTemplateColumns: "1fr 1.4fr",
          gap: "20px",
          maxWidth: "1000px",
          margin: "0 auto",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="card" style={{ padding: "30px" }}>
            <h2 className="h3">Le plus rapide : WhatsApp</h2>
            <p className="mut" style={{ margin: "8px 0 0" }}>
              Une question sur votre page ou un paiement ? Écrivez-nous, nous répondons dans la
              journée.
            </p>
            <a
              href={whatsappSupportUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn b-ink sm full"
              style={{ marginTop: "18px" }}
            >
              Écrire sur WhatsApp
            </a>
          </div>
          <div className="card" style={{ padding: "30px" }}>
            <h2 className="h3">Par e-mail</h2>
            <p className="mut" style={{ margin: "8px 0 0" }}>
              Nous lisons tout, et nous répondons à tout.
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              style={{
                display: "inline-block",
                marginTop: "14px",
                fontWeight: 700,
                color: "#C2163F",
              }}
            >
              {CONTACT_EMAIL}
            </a>
            <dl style={{ margin: "20px 0 0", display: "grid", gap: "12px" }}>
              <div>
                <dt className="mut" style={{ fontSize: "13px", fontWeight: 700 }}>
                  Délai de réponse
                </dt>
                <dd style={{ margin: "2px 0 0" }}>Sous 24 h ouvrées</dd>
              </div>
              <div>
                <dt className="mut" style={{ fontSize: "13px", fontWeight: 700 }}>
                  Localisation
                </dt>
                <dd style={{ margin: "2px 0 0" }}>Abidjan, Côte d'Ivoire</dd>
              </div>
            </dl>
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          noValidate
          className="card s3contact-form"
          style={{ padding: "34px" }}
        >
          <h2 className="h3">Nous écrire</h2>
          <div className="g c2" style={{ gap: "16px", marginTop: "20px" }}>
            <Field
              label="Nom complet"
              id="name"
              value={values.name}
              error={errors.name}
              onChange={(v) => update("name", v)}
              maxLength={100}
              autoComplete="name"
            />
            <Field
              label="E-mail"
              id="email"
              type="email"
              value={values.email}
              error={errors.email}
              onChange={(v) => update("email", v)}
              maxLength={255}
              autoComplete="email"
            />
          </div>
          <div style={{ marginTop: "16px" }}>
            <Field
              label="Sujet"
              id="subject"
              value={values.subject}
              error={errors.subject}
              onChange={(v) => update("subject", v)}
              maxLength={150}
            />
          </div>
          <div style={{ marginTop: "16px" }}>
            <label htmlFor="message" className="fld">
              Message
            </label>
            <textarea
              id="message"
              rows={6}
              maxLength={2000}
              value={values.message}
              onChange={(e) => update("message", e.target.value)}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={errors.message ? "message-err" : undefined}
              className="inp"
              style={{ resize: "vertical" }}
            />
            {errors.message ? (
              <p id="message-err" className="err">
                {errors.message}
              </p>
            ) : null}
          </div>

          <button type="submit" className="btn b-acc s3contact-btn" style={{ marginTop: "24px" }}>
            Envoyer le message
          </button>

          {sent ? (
            <p
              className="prose"
              style={{
                margin: "18px 0 0",
                background: "#F6F3EF",
                borderRadius: "16px",
                padding: "14px 16px",
                fontSize: "14.5px",
              }}
            >
              Votre messagerie s'ouvre avec le message prérempli. Si rien ne se passe, écrivez-nous
              directement à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          ) : null}
        </form>
      </div>
      <style>{CONTACT_CSS}</style>
    </SitePage>
  );
}

const CONTACT_CSS =
  "@media (max-width:760px){.site3 .s3contact{grid-template-columns:1fr !important}.site3 .s3contact-form{padding:24px 20px !important}.site3 .s3contact-btn{width:100%}}";

function Field({
  label,
  id,
  value,
  onChange,
  error,
  type = "text",
  maxLength,
  autoComplete,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  maxLength?: number;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="fld">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        maxLength={maxLength}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        className="inp"
      />
      {error ? (
        <p id={`${id}-err`} className="err">
          {error}
        </p>
      ) : null}
    </div>
  );
}
