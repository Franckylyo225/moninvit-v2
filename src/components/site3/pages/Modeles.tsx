// Généré par scripts/convert-site-page.mjs depuis les maquettes du site vitrine V3.
// Les retouches à la main sont possibles, mais une nouvelle conversion les écrase.
/* eslint-disable */
import { ThemeCatalogue, type CatalogueTheme } from "@/components/site3/ThemeCatalogue";
import { Link } from "@tanstack/react-router";
import { whatsappSupportUrl } from "@/lib/support-contact";

export const ModelesCss =
  "@media (max-width:760px){.site3 .s3modeles1{padding:30px 0 40px !important}.site3 .s3modeles2{padding-bottom:50px !important}.site3 .s3modeles3{gap:12px !important}.site3 .s3modeles4{height:150px !important}.site3 .s3modeles5{font-size:34px !important}.site3 .s3modeles6{font-size:13.5px !important}.site3 .s3modeles7{height:150px !important}.site3 .s3modeles8{font-size:34px !important}.site3 .s3modeles9{font-size:13.5px !important}.site3 .s3modeles10{height:150px !important}.site3 .s3modeles11{font-size:34px !important}.site3 .s3modeles12{font-size:13.5px !important}.site3 .s3modeles13{height:150px !important}.site3 .s3modeles14{font-size:34px !important}.site3 .s3modeles15{font-size:13.5px !important}.site3 .s3modeles16{height:150px !important}.site3 .s3modeles17{font-size:34px !important}.site3 .s3modeles18{font-size:13.5px !important}.site3 .s3modeles19{height:150px !important}.site3 .s3modeles20{font-size:34px !important}.site3 .s3modeles21{font-size:13.5px !important}.site3 .s3modeles22{height:150px !important}.site3 .s3modeles23{font-size:34px !important}.site3 .s3modeles24{font-size:13.5px !important}.site3 .s3modeles25{height:150px !important}.site3 .s3modeles26{font-size:34px !important}.site3 .s3modeles27{font-size:13.5px !important}.site3 .s3modeles28{padding:40px 0 64px !important}.site3 .s3modeles29{padding:44px 24px !important}}";

export function ModelesSections({ themes }: { themes: CatalogueTheme[] }) {
  return (
    <>
      <section className="s3modeles1" style={{ padding: "70px 0 70px" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div style={{ margin: "0 auto", maxWidth: "860px" }}>
            <span className="eb">{"Les modèles"}</span>
            <h1 className="h1" style={{ marginTop: "18px" }}>
              {"Trouvez la page qui vous ressemble."}
            </h1>
            <p className="lead" style={{ margin: "20px auto 0", maxWidth: "680px" }}>
              {`${themes.length} thèmes créés pour nos cérémonies. Changez de thème à tout moment, vos textes et photos suivent.`}
            </p>
          </div>
        </div>
      </section>
      <ThemeCatalogue themes={themes} />
      <section className="sec dark">
        <div className="wrap">
          <div
            className="row stack"
            style={{ justifyContent: "space-between", alignItems: "flex-end", gap: "20px" }}
          >
            <div style={{ maxWidth: "760px" }}>
              <div className="eb">{"Les ouvertures"}</div>
              <h2 className="h2" style={{ marginTop: "14px", color: "#FFFFFF" }}>
                {"Une entrée qui fait parler."}
              </h2>
              <p className="lead" style={{ margin: "18px 0 0", color: "#CFC7C2" }}>
                {
                  "Avant d'arriver sur l'invitation, vos invités ouvrent une enveloppe, lèvent un rideau, coupent un ruban. En musique."
                }
              </p>
            </div>
            <span
              className="pill"
              style={{ background: "#E82050", color: "#FFFFFF", height: "36px", padding: "0 16px" }}
            >
              {"Inclus en Premium"}
            </span>
          </div>
          <div className="g c4 m2 s3modeles3" style={{ marginTop: "44px", gap: "16px" }}>
            <div
              className="s3modeles4"
              style={{
                borderRadius: "24px",
                background: "#F3EDE3",
                height: "200px",
                position: "relative",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                color: "#7E0E1F",
              }}
            >
              <span className="s3modeles5" style={{ fontSize: "44px" }}>
                {"✉️"}
              </span>
              <b className="s3modeles6" style={{ fontSize: "15px" }}>
                {"Enveloppe et sceau"}
              </b>
              <span
                style={{
                  position: "absolute",
                  right: "12px",
                  bottom: "12px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "30px",
                  background: "rgba(255,255,255,.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
            <div
              className="s3modeles7"
              style={{
                borderRadius: "24px",
                background: "#FBE3E9",
                height: "200px",
                position: "relative",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                color: "#E82050",
              }}
            >
              <span className="s3modeles8" style={{ fontSize: "44px" }}>
                {"🌸"}
              </span>
              <b className="s3modeles9" style={{ fontSize: "15px" }}>
                {"Rideau de pétales"}
              </b>
              <span
                style={{
                  position: "absolute",
                  right: "12px",
                  bottom: "12px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "30px",
                  background: "rgba(255,255,255,.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
            <div
              className="s3modeles10"
              style={{
                borderRadius: "24px",
                background: "#0E1838",
                height: "200px",
                position: "relative",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                color: "#F3D99A",
              }}
            >
              <span className="s3modeles11" style={{ fontSize: "44px" }}>
                {"✨"}
              </span>
              <b className="s3modeles12" style={{ fontSize: "15px" }}>
                {"Ciel étoilé"}
              </b>
              <span
                style={{
                  position: "absolute",
                  right: "12px",
                  bottom: "12px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "30px",
                  background: "rgba(255,255,255,.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
            <div
              className="s3modeles13"
              style={{
                borderRadius: "24px",
                background: "#F3EDE3",
                height: "200px",
                position: "relative",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                color: "#B3122B",
              }}
            >
              <span className="s3modeles14" style={{ fontSize: "44px" }}>
                {"🎀"}
              </span>
              <b className="s3modeles15" style={{ fontSize: "15px" }}>
                {"Ruban inaugural"}
              </b>
              <span
                style={{
                  position: "absolute",
                  right: "12px",
                  bottom: "12px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "30px",
                  background: "rgba(255,255,255,.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
            <div
              className="s3modeles16"
              style={{
                borderRadius: "24px",
                background: "#5A0F1C",
                height: "200px",
                position: "relative",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                color: "#F6E2C6",
              }}
            >
              <span className="s3modeles17" style={{ fontSize: "44px" }}>
                {"💌"}
              </span>
              <b className="s3modeles18" style={{ fontSize: "15px" }}>
                {"Carte velours"}
              </b>
              <span
                style={{
                  position: "absolute",
                  right: "12px",
                  bottom: "12px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "30px",
                  background: "rgba(255,255,255,.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
            <div
              className="s3modeles19"
              style={{
                borderRadius: "24px",
                background: "#151210",
                height: "200px",
                position: "relative",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                color: "#C9A86A",
              }}
            >
              <span className="s3modeles20" style={{ fontSize: "44px" }}>
                {"🕯️"}
              </span>
              <b className="s3modeles21" style={{ fontSize: "15px" }}>
                {"Flamme du souvenir"}
              </b>
              <span
                style={{
                  position: "absolute",
                  right: "12px",
                  bottom: "12px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "30px",
                  background: "rgba(255,255,255,.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
            <div
              className="s3modeles22"
              style={{
                borderRadius: "24px",
                background: "#0E2547",
                height: "200px",
                position: "relative",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                color: "#C9D0DA",
              }}
            >
              <span className="s3modeles23" style={{ fontSize: "44px" }}>
                {"◐"}
              </span>
              <b className="s3modeles24" style={{ fontSize: "15px" }}>
                {"Lignes Art déco"}
              </b>
              <span
                style={{
                  position: "absolute",
                  right: "12px",
                  bottom: "12px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "30px",
                  background: "rgba(255,255,255,.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
            <div
              className="s3modeles25"
              style={{
                borderRadius: "24px",
                background: "#F6F1E8",
                height: "200px",
                position: "relative",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                color: "#C66B3D",
              }}
            >
              <span className="s3modeles26" style={{ fontSize: "44px" }}>
                {"◧"}
              </span>
              <b className="s3modeles27" style={{ fontSize: "15px" }}>
                {"Mosaïque douce"}
              </b>
              <span
                style={{
                  position: "absolute",
                  right: "12px",
                  bottom: "12px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "30px",
                  background: "rgba(255,255,255,.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="g c3" style={{ gap: "18px" }}>
            <div className="card" style={{ padding: "28px" }}>
              <span
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "16px",
                  background: "#FCE6EC",
                  color: "#E82050",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 20l4-1 11-11-3-3L5 16z" />
                </svg>
              </span>
              <h3 className="h3" style={{ marginTop: "18px" }}>
                {"Tout se personnalise"}
              </h3>
              <p className="mut" style={{ margin: "8px 0 0" }}>
                {"Couleurs, typographies, photos, sections : le thème s'adapte à vous."}
              </p>
            </div>
            <div className="card" style={{ padding: "28px" }}>
              <span
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "16px",
                  background: "#FCE6EC",
                  color: "#E82050",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="22"
                  height="22"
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
              </span>
              <h3 className="h3" style={{ marginTop: "18px" }}>
                {"Pensés pour le téléphone"}
              </h3>
              <p className="mut" style={{ margin: "8px 0 0" }}>
                {"Chaque modèle est conçu d'abord pour l'écran de vos invités."}
              </p>
            </div>
            <div className="card" style={{ padding: "28px" }}>
              <span
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "16px",
                  background: "#FCE6EC",
                  color: "#E82050",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
                </svg>
              </span>
              <h3 className="h3" style={{ marginTop: "18px" }}>
                {"Changez quand vous voulez"}
              </h3>
              <p className="mut" style={{ margin: "8px 0 0" }}>
                {"Essayez un autre thème : vos textes, photos et réponses restent en place."}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="s3modeles28" style={{ padding: "40px 0 110px" }}>
        <div className="wrap">
          <div
            className="dark s3modeles29"
            style={{
              borderRadius: "36px",
              padding: "80px 60px",
              position: "relative",
              overflow: "hidden",
              textAlign: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                right: "-120px",
                top: "-120px",
                width: "360px",
                height: "360px",
                borderRadius: "999px",
                background: "radial-gradient(circle,rgba(232,32,80,.45),rgba(232,32,80,0) 70%)",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                left: "-100px",
                bottom: "-140px",
                width: "320px",
                height: "320px",
                borderRadius: "999px",
                background: "radial-gradient(circle,rgba(232,32,80,.25),rgba(232,32,80,0) 70%)",
              }}
            ></div>
            <h2
              className="h2"
              style={{ position: "relative", maxWidth: "760px", margin: "0 auto" }}
            >
              {"Votre thème vous attend."}
            </h2>
            <p
              className="lead"
              style={{
                position: "relative",
                color: "#CFC7C2",
                margin: "18px auto 0",
                maxWidth: "600px",
              }}
            >
              {"Essayez tous les modèles gratuitement. Vous payez seulement en publiant."}
            </p>
            <div
              className="row stack"
              style={{
                position: "relative",
                justifyContent: "center",
                marginTop: "34px",
                gap: "12px",
              }}
            >
              <Link to="/bienvenue" className="btn b-acc">
                {"Créer mon invitation"}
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
              <a
                href={whatsappSupportUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{ background: "rgba(255,255,255,.1)", color: "#FFFFFF" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#25A35A" aria-hidden="true">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2z" />
                </svg>
                {"Une question ? WhatsApp"}
              </a>
            </div>
            <div
              style={{
                position: "relative",
                marginTop: "22px",
                color: "#A39A95",
                fontSize: "14px",
              }}
            >
              {"Création gratuite · Paiement unique à la publication · Aide 7 j / 7"}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
