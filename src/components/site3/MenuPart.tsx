// Généré par scripts/convert-site-page.mjs depuis les maquettes du site vitrine V3.
// Les retouches à la main sont possibles, mais une nouvelle conversion les écrase.
/* eslint-disable */
import { Link } from "@tanstack/react-router";
import { whatsappSupportUrl } from "@/lib/support-contact";

export const MenuCss = "";

export function MenuMenu({ onMenu }: { onMenu: () => void }) {
  return (
    <>
      <div className="wrap">
        <div className="nav">
          <Link to="/" className="row" style={{ gap: "8px", fontWeight: "800", fontSize: "20px" }}>
            <img
              src="/media/a53d13c7-logo-moninvit.png"
              alt="MonInvit.com"
              style={{ height: "30px", width: "auto", display: "block" }}
            />
          </Link>
          <div style={{ flex: "1" }}></div>
          <button
            type="button"
            onClick={onMenu}
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "999px",
              background: "#16110F",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            aria-label="Fermer"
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
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="eb" style={{ color: "#8A807B", marginTop: "10px" }}>
          {"Événements"}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
            marginTop: "12px",
          }}
        >
          <Link
            to="/mariages"
            style={{
              background: "#FFFFFF",
              border: "1px solid #EEE8E3",
              borderRadius: "18px",
              padding: "14px",
              fontWeight: "700",
              fontSize: "14.5px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "22px" }}>{"💍"}</span>
            {"Mariage"}
          </Link>
          <Link
            to="/evenements/entreprise"
            style={{
              background: "#FFFFFF",
              border: "1px solid #EEE8E3",
              borderRadius: "18px",
              padding: "14px",
              fontWeight: "700",
              fontSize: "14.5px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "22px" }}>{"🏢"}</span>
            {"Entreprise et gala"}
          </Link>
          <Link
            to="/evenements"
            style={{
              background: "#FFFFFF",
              border: "1px solid #EEE8E3",
              borderRadius: "18px",
              padding: "14px",
              fontWeight: "700",
              fontSize: "14.5px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "22px" }}>{"🎂"}</span>
            {"Anniversaire"}
          </Link>
          <Link
            to="/evenements"
            style={{
              background: "#FFFFFF",
              border: "1px solid #EEE8E3",
              borderRadius: "18px",
              padding: "14px",
              fontWeight: "700",
              fontSize: "14.5px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "22px" }}>{"🕊️"}</span>
            {"Baptême"}
          </Link>
          <Link
            to="/evenements"
            style={{
              background: "#FFFFFF",
              border: "1px solid #EEE8E3",
              borderRadius: "18px",
              padding: "14px",
              fontWeight: "700",
              fontSize: "14.5px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "22px" }}>{"🎀"}</span>
            {"Inauguration"}
          </Link>
          <Link
            to="/evenements"
            style={{
              background: "#FFFFFF",
              border: "1px solid #EEE8E3",
              borderRadius: "18px",
              padding: "14px",
              fontWeight: "700",
              fontSize: "14.5px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "22px" }}>{"🕯️"}</span>
            {"Hommage"}
          </Link>
        </div>
        <div style={{ marginTop: "18px" }}>
          <Link
            to="/modeles"
            className="row"
            style={{
              justifyContent: "space-between",
              padding: "16px 0",
              borderBottom: "1px solid #E6DFDA",
              fontWeight: "700",
              fontSize: "19px",
            }}
          >
            {"Modèles"}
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
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          <Link
            to="/tarifs"
            className="row"
            style={{
              justifyContent: "space-between",
              padding: "16px 0",
              borderBottom: "1px solid #E6DFDA",
              fontWeight: "700",
              fontSize: "19px",
            }}
          >
            {"Tarifs"}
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
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          <Link
            to="/comment-ca-marche"
            className="row"
            style={{
              justifyContent: "space-between",
              padding: "16px 0",
              borderBottom: "1px solid #E6DFDA",
              fontWeight: "700",
              fontSize: "19px",
            }}
          >
            {"Comment ça marche"}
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
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          <Link
            to="/guide"
            className="row"
            style={{
              justifyContent: "space-between",
              padding: "16px 0",
              borderBottom: "1px solid #E6DFDA",
              fontWeight: "700",
              fontSize: "19px",
            }}
          >
            {"Guide de l'organisatrice"}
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
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          <Link
            to="/blog"
            className="row"
            style={{
              justifyContent: "space-between",
              padding: "16px 0",
              borderBottom: "1px solid #E6DFDA",
              fontWeight: "700",
              fontSize: "19px",
            }}
          >
            {"Blog"}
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
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
        <div
          className="card"
          style={{
            marginTop: "22px",
            padding: "18px",
            background: "#16110F",
            color: "#FFFFFF",
            borderColor: "#16110F",
          }}
        >
          <b style={{ fontSize: "17px" }}>{"Votre page prête en 10 minutes"}</b>
          <div style={{ color: "#A39A95", fontSize: "14px", marginTop: "4px" }}>
            {"Création gratuite, paiement à la publication."}
          </div>
          <Link to="/bienvenue" className="btn b-acc" style={{ width: "100%", marginTop: "14px" }}>
            {"Créer mon invitation"}
          </Link>
        </div>
        <Link to="/login" className="btn b-line" style={{ width: "100%", marginTop: "10px" }}>
          {"Connexion"}
        </Link>
        <a
          href={whatsappSupportUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="row"
          style={{
            justifyContent: "center",
            gap: "8px",
            margin: "18px 0 30px",
            fontWeight: "700",
            fontSize: "14.5px",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#25A35A" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2z" />
          </svg>
          {"Une question ? WhatsApp"}
        </a>
      </div>
    </>
  );
}
