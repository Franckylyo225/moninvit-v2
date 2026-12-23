// Généré par scripts/convert-site-page.mjs depuis les maquettes du site vitrine V3.
// Les retouches à la main sont possibles, mais une nouvelle conversion les écrase.
/* eslint-disable */
import { openConsentPreferences } from "@/lib/consent";
import { Link } from "@tanstack/react-router";
import { whatsappSupportUrl } from "@/lib/support-contact";

export const ShellCss =
  "@media (max-width:760px){.site3 .s3shell1{grid-template-columns:1fr 1fr !important}.site3 .s3shell2{grid-column:span 2 !important}}";

export function ShellHeader({ onMenu }: { onMenu: () => void }) {
  return (
    <>
      <div className="wrap">
        <div className="nav">
          <Link
            to="/"
            className="row"
            style={{ gap: "8px", fontWeight: "800", fontSize: "20px", letterSpacing: "-.02em" }}
          >
            <img
              src="/media/a53d13c7-logo-moninvit.png"
              alt="MonInvit.com"
              style={{ height: "30px", width: "auto", display: "block" }}
            />
          </Link>
          <div className="lk">
            <Link to="/mariages">{"Mariages"}</Link>
            <Link to="/evenements">{"Événements"}</Link>
            <Link to="/modeles">{"Modèles"}</Link>
            <Link to="/tarifs">{"Tarifs"}</Link>
            <Link to="/comment-ca-marche">{"Comment ça marche"}</Link>
          </div>
          <div style={{ flex: "1" }}></div>
          <div className="rt row" style={{ gap: "10px" }}>
            <Link to="/login" style={{ fontWeight: "700", fontSize: "15px", padding: "0 10px" }}>
              {"Connexion"}
            </Link>
            <Link to="/bienvenue" className="btn sm b-ink">
              {"Créer mon invitation"}
            </Link>
          </div>
          <Link
            to="/bienvenue"
            className="btn sm b-acc burger"
            style={{ height: "40px", padding: "0 16px", fontSize: "13.5px" }}
          >
            {"Créer"}
          </Link>
          <button
            type="button"
            onClick={onMenu}
            className="burger"
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "999px",
              background: "#FFFFFF",
              border: "1px solid #EEE8E3",
              alignItems: "center",
              justifyContent: "center",
            }}
            aria-label="Menu"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}

export function ShellFooter() {
  return (
    <>
      <footer className="dark" style={{ padding: "80px 0 36px" }}>
        <div className="wrap">
          <div
            className="g s3shell1"
            style={{ gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: "40px 24px" }}
          >
            <div className="s3shell2">
              <div className="row" style={{ gap: "8px", fontWeight: "800", fontSize: "22px" }}>
                <img
                  src="/media/logo-moninvit-blanc.png"
                  alt="MonInvit.com"
                  style={{ height: "30px", width: "auto", display: "block" }}
                />
              </div>
              <p style={{ color: "#A39A95", margin: "14px 0 22px", maxWidth: "320px" }}>
                {
                  "L'invitation en ligne de vos mariages, anniversaires, baptêmes, événements d'entreprise et hommages."
                }
              </p>
              <div className="row" style={{ gap: "8px", flexWrap: "wrap" }}>
                <span
                  className="pill"
                  style={{ background: "#1DC8F2", color: "#FFFFFF", height: "32px" }}
                >
                  {"Wave"}
                </span>
                <span
                  className="pill"
                  style={{ background: "#FF7900", color: "#FFFFFF", height: "32px" }}
                >
                  {"Orange Money"}
                </span>
                <span
                  className="pill"
                  style={{ background: "#FFCB05", color: "#16110F", height: "32px" }}
                >
                  {"MTN MoMo"}
                </span>
                <span
                  className="pill"
                  style={{ background: "#FFFFFF", color: "#16110F", height: "32px" }}
                >
                  {"Visa · Mastercard"}
                </span>
              </div>
              <div className="row" style={{ gap: "10px", marginTop: "22px" }}>
                <span
                  className="btn sm"
                  style={{ background: "#221C19", color: "#FFFFFF", height: "44px" }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="6" y="2" width="12" height="20" rx="2.5" />
                    <path d="M11 18h2" />
                  </svg>
                  {"Installer l'app"}
                </span>
              </div>
            </div>
            <div className="ft">
              <div
                style={{
                  fontWeight: "700",
                  fontSize: "14px",
                  color: "#FFFFFF",
                  marginBottom: "10px",
                }}
              >
                {"Événements"}
              </div>
              <Link to="/mariages">{"Mariage"}</Link>
              <Link to="/evenements">{"Anniversaire"}</Link>
              <Link to="/evenements">{"Baptême"}</Link>
              <Link to="/evenements/entreprise">{"Entreprise et gala"}</Link>
              <Link to="/evenements">{"Inauguration"}</Link>
              <Link to="/evenements">{"Hommage"}</Link>
            </div>
            <div className="ft">
              <div
                style={{
                  fontWeight: "700",
                  fontSize: "14px",
                  color: "#FFFFFF",
                  marginBottom: "10px",
                }}
              >
                {"Produit"}
              </div>
              <Link to="/modeles">{"Modèles"}</Link>
              <Link to="/tarifs">{"Tarifs"}</Link>
              <Link to="/comment-ca-marche">{"Comment ça marche"}</Link>
              <Link to="/guide">{"Guide de l'organisatrice"}</Link>
              <Link to="/blog">{"Blog"}</Link>
            </div>
            <div className="ft">
              <div
                style={{
                  fontWeight: "700",
                  fontSize: "14px",
                  color: "#FFFFFF",
                  marginBottom: "10px",
                }}
              >
                {"Aide"}
              </div>
              <Link to="/guide">{"Centre d'aide"}</Link>
              <a href={whatsappSupportUrl()} target="_blank" rel="noopener noreferrer">
                {"WhatsApp 7 j / 7"}
              </a>
              <Link to="/contact">{"Contact"}</Link>
              <Link to="/contact">{"Presse"}</Link>
            </div>
          </div>
          <div
            className="row stack"
            style={{
              justifyContent: "space-between",
              marginTop: "60px",
              paddingTop: "24px",
              borderTop: "1px solid #2A2421",
              color: "#8A807B",
              fontSize: "13.5px",
              gap: "14px",
            }}
          >
            <span>{`© ${new Date().getFullYear()} MonInvit · un service de New Wave Conception, Abidjan`}</span>
            <span className="row" style={{ gap: "18px", flexWrap: "wrap" }}>
              <Link to="/politique-de-confidentialite">{"Confidentialité"}</Link>
              <Link to="/conditions-generales-de-vente">{"Conditions"}</Link>
              <button
                type="button"
                onClick={() => openConsentPreferences()}
                style={{
                  background: "none",
                  border: 0,
                  padding: 0,
                  font: "inherit",
                  color: "inherit",
                }}
              >
                {"Cookies"}
              </button>
              <Link to="/mentions-legales">{"Mentions légales"}</Link>
              <span>{"Fait avec ♥ en Côte d'Ivoire"}</span>
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
