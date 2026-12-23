import * as React from "react";
import { SiteShell } from "./SiteShell";

/**
 * Page de contenu du site vitrine V3 (légal, contact…) : en-tête centré
 * (surtitre, titre, chapeau) puis le contenu, dans le gabarit commun.
 */
export function SitePage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <SiteShell css={PAGE_CSS}>
      <section className="s3page-hero" style={{ padding: "64px 0 48px" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div className="narrow">
            {eyebrow && <span className="eb">{eyebrow}</span>}
            <h1 className="h1 s3page-h1" style={{ marginTop: "18px", fontSize: "56px" }}>
              {title}
            </h1>
            {intro && (
              <p className="lead" style={{ margin: "20px auto 0", maxWidth: "640px" }}>
                {intro}
              </p>
            )}
          </div>
        </div>
      </section>
      <div className="s3page-body" style={{ paddingBottom: "110px" }}>
        <div className="wrap">{children}</div>
      </div>
    </SiteShell>
  );
}

/** Mot du titre mis en avant, en framboise. */
export function Accent({ children }: { children: React.ReactNode }) {
  return <span style={{ color: "#E82050" }}>{children}</span>;
}

const PAGE_CSS =
  "@media (max-width:760px){.site3 .s3page-hero{padding:32px 0 28px !important}.site3 .s3page-h1{font-size:36px !important}.site3 .s3page-body{padding-bottom:64px !important}.site3 .s3legal{padding:26px 20px !important}}";

/* ---------- Pages légales ---------- */

export function LegalBody({ children }: { children: React.ReactNode }) {
  return (
    <div className="card prose narrow s3legal" style={{ padding: "48px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "36px" }}>{children}</div>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-.02em", color: "#16110F" }}>
        {title}
      </h2>
      <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "12px" }}>
        {children}
      </div>
    </section>
  );
}

export function Meta({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ margin: 0 }}>
      <span className="pill" style={{ background: "#F6F3EF", color: "#6B625E", fontWeight: 600 }}>
        {children}
      </span>
    </p>
  );
}

export function Rows({ children }: { children: React.ReactNode }) {
  return (
    <dl
      style={{
        margin: "4px 0 0",
        border: "1px solid #EEE8E3",
        borderRadius: "20px",
        overflow: "hidden",
      }}
    >
      {children}
    </dl>
  );
}

export function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div
      className="s3row"
      style={{
        display: "flex",
        gap: "16px",
        padding: "14px 18px",
        borderTop: "1px solid #EEE8E3",
        alignItems: "baseline",
      }}
    >
      <dt
        style={{
          width: "200px",
          flex: "none",
          fontSize: "13px",
          fontWeight: 700,
          color: "#8A807B",
        }}
      >
        {label}
      </dt>
      <dd style={{ margin: 0, color: "#16110F" }}>{value}</dd>
    </div>
  );
}
