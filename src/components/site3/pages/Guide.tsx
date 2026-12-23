// Généré par scripts/convert-site-page.mjs depuis les maquettes du site vitrine V3.
// Les retouches à la main sont possibles, mais une nouvelle conversion les écrase.
/* eslint-disable */
import { Link } from "@tanstack/react-router";
import { whatsappSupportUrl } from "@/lib/support-contact";

export const GuideCss =
  "@media (max-width:760px){.site3 .s3guide1{padding:30px 0 40px !important}.site3 .s3guide2{padding-bottom:60px !important}.site3 .s3guide3{padding-bottom:60px !important}.site3 .s3guide4{padding-bottom:60px !important}.site3 .s3guide5{padding:36px 22px 0 !important;grid-template-columns:1fr !important}.site3 .s3guide6{padding-bottom:30px !important}.site3 .s3guide7{font-size:30px !important}.site3 .s3guide8{height:360px !important}.site3 .s3guide9{padding-bottom:60px !important}.site3 .s3guide10{padding:40px 0 64px !important}.site3 .s3guide11{padding:44px 24px !important}}";

export function GuideSections() {
  return (
    <>
      <section className="s3guide1" style={{ padding: "70px 0 70px" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div style={{ margin: "0 auto", maxWidth: "860px" }}>
            <span className="eb">{"Gratuit · pas à pas"}</span>
            <h1 className="h1" style={{ marginTop: "18px" }}>
              {"Le guide de l'organisatrice."}
            </h1>
            <p className="lead" style={{ margin: "20px auto 0", maxWidth: "680px" }}>
              {
                "Faire-part, liste d'invités, budget, déroulé du jour J : nos guides pratiques, écrits pour les événements d'ici."
              }
            </p>
            <div
              className="row"
              style={{
                margin: "30px auto 0",
                maxWidth: "560px",
                height: "60px",
                borderRadius: "999px",
                background: "#FFFFFF",
                border: "1px solid #E6DFDA",
                padding: "0 8px 0 22px",
                gap: "10px",
                color: "#8A807B",
              }}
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
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
              <span style={{ flex: "1", textAlign: "left" }}>
                {"Rechercher un guide : budget, dot, relances…"}
              </span>
              <span className="btn b-ink sm" style={{ height: "44px" }}>
                {"Rechercher"}
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="s3guide2" style={{ paddingBottom: "100px" }}>
        <div className="wrap">
          <div style={{ maxWidth: "760px" }}>
            <div className="eb">{"Par où commencer ?"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Trois parcours complets."}
            </h2>
            <p className="lead" style={{ margin: "18px 0 0" }}>
              {"Dans l'ordre où vous en aurez besoin."}
            </p>
          </div>
          <div className="g c3" style={{ marginTop: "36px" }}>
            <div className="card" style={{ overflow: "hidden" }}>
              <div className="ph ph-mariage" style={{ height: "160px", position: "relative" }}>
                <span
                  className="pill"
                  style={{
                    position: "absolute",
                    left: "16px",
                    bottom: "14px",
                    background: "#FFFFFF",
                    color: "#16110F",
                  }}
                >
                  {"💍 8 guides · 52 min"}
                </span>
              </div>
              <div style={{ padding: "24px" }}>
                <h3 className="h3">{"Organiser son mariage"}</h3>
                <div style={{ marginTop: "14px" }}>
                  <div
                    className="row"
                    style={{
                      padding: "10px 0",
                      borderTop: "1px solid #F1ECE8",
                      fontSize: "14.5px",
                    }}
                  >
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "24px",
                        background: "#F6F3EF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"1"}
                    </span>
                    {"Le calendrier, de J-6 mois au jour J"}
                  </div>
                  <div
                    className="row"
                    style={{
                      padding: "10px 0",
                      borderTop: "1px solid #F1ECE8",
                      fontSize: "14.5px",
                    }}
                  >
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "24px",
                        background: "#F6F3EF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"2"}
                    </span>
                    {"Dot, civil, religieux : le programme"}
                  </div>
                  <div
                    className="row"
                    style={{
                      padding: "10px 0",
                      borderTop: "1px solid #F1ECE8",
                      fontSize: "14.5px",
                    }}
                  >
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "24px",
                        background: "#F6F3EF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"3"}
                    </span>
                    {"Construire sa liste d'invités"}
                  </div>
                </div>
                <Link to="/bienvenue" className="btn b-ink sm" style={{ marginTop: "14px" }}>
                  {"Commencer le parcours"}
                </Link>
              </div>
            </div>
            <div className="card" style={{ overflow: "hidden" }}>
              <div className="ph ph-anniv" style={{ height: "160px", position: "relative" }}>
                <span
                  className="pill"
                  style={{
                    position: "absolute",
                    left: "16px",
                    bottom: "14px",
                    background: "#FFFFFF",
                    color: "#16110F",
                  }}
                >
                  {"🎂 5 guides · 30 min"}
                </span>
              </div>
              <div style={{ padding: "24px" }}>
                <h3 className="h3">{"Réussir un anniversaire"}</h3>
                <div style={{ marginTop: "14px" }}>
                  <div
                    className="row"
                    style={{
                      padding: "10px 0",
                      borderTop: "1px solid #F1ECE8",
                      fontSize: "14.5px",
                    }}
                  >
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "24px",
                        background: "#F6F3EF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"1"}
                    </span>
                    {"Choisir le lieu et la formule"}
                  </div>
                  <div
                    className="row"
                    style={{
                      padding: "10px 0",
                      borderTop: "1px solid #F1ECE8",
                      fontSize: "14.5px",
                    }}
                  >
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "24px",
                        background: "#F6F3EF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"2"}
                    </span>
                    {"Dress code : comment l'annoncer"}
                  </div>
                  <div
                    className="row"
                    style={{
                      padding: "10px 0",
                      borderTop: "1px solid #F1ECE8",
                      fontSize: "14.5px",
                    }}
                  >
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "24px",
                        background: "#F6F3EF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"3"}
                    </span>
                    {"La surprise sans fuite"}
                  </div>
                </div>
                <Link to="/bienvenue" className="btn b-ink sm" style={{ marginTop: "14px" }}>
                  {"Commencer le parcours"}
                </Link>
              </div>
            </div>
            <div className="card" style={{ overflow: "hidden" }}>
              <div className="ph ph-gala" style={{ height: "160px", position: "relative" }}>
                <span
                  className="pill"
                  style={{
                    position: "absolute",
                    left: "16px",
                    bottom: "14px",
                    background: "#FFFFFF",
                    color: "#16110F",
                  }}
                >
                  {"🏢 6 guides · 40 min"}
                </span>
              </div>
              <div style={{ padding: "24px" }}>
                <h3 className="h3">{"Un événement d'entreprise"}</h3>
                <div style={{ marginTop: "14px" }}>
                  <div
                    className="row"
                    style={{
                      padding: "10px 0",
                      borderTop: "1px solid #F1ECE8",
                      fontSize: "14.5px",
                    }}
                  >
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "24px",
                        background: "#F6F3EF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"1"}
                    </span>
                    {"Rétroplanning d'un séminaire"}
                  </div>
                  <div
                    className="row"
                    style={{
                      padding: "10px 0",
                      borderTop: "1px solid #F1ECE8",
                      fontSize: "14.5px",
                    }}
                  >
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "24px",
                        background: "#F6F3EF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"2"}
                    </span>
                    {"Gérer les inscriptions"}
                  </div>
                  <div
                    className="row"
                    style={{
                      padding: "10px 0",
                      borderTop: "1px solid #F1ECE8",
                      fontSize: "14.5px",
                    }}
                  >
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "24px",
                        background: "#F6F3EF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"3"}
                    </span>
                    {"L'accueil le jour J"}
                  </div>
                </div>
                <Link to="/bienvenue" className="btn b-ink sm" style={{ marginTop: "14px" }}>
                  {"Commencer le parcours"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="s3guide3" style={{ paddingBottom: "100px" }}>
        <div className="wrap">
          <div
            className="row stack"
            style={{ justifyContent: "space-between", alignItems: "flex-end", gap: "16px" }}
          >
            <div style={{ maxWidth: "760px" }}>
              <div className="eb">{"Les plus lus"}</div>
              <h2 className="h2" style={{ marginTop: "14px" }}>
                {"Les guides que tout le monde lit."}
              </h2>
            </div>
            <div className="row" style={{ gap: "8px", flexWrap: "wrap" }}>
              <span className="chip on" style={{ height: "36px", fontSize: "13.5px" }}>
                {"Tous"}
              </span>
              <span className="chip" style={{ height: "36px", fontSize: "13.5px" }}>
                {"Budget"}
              </span>
              <span className="chip" style={{ height: "36px", fontSize: "13.5px" }}>
                {"Invités"}
              </span>
              <span className="chip" style={{ height: "36px", fontSize: "13.5px" }}>
                {"Jour J"}
              </span>
            </div>
          </div>
          <div className="g c3" style={{ marginTop: "36px" }}>
            <Link
              to="/blog"
              className="card"
              style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="pill" style={{ background: "#FCE6EC", color: "#C2163F" }}>
                  {"Budget"}
                </span>
                <span className="mut" style={{ fontSize: "13px" }}>
                  {"9 min de lecture"}
                </span>
              </div>
              <b style={{ fontSize: "19px", lineHeight: "1.3", letterSpacing: "-.01em" }}>
                {"Budget de mariage : les postes qu'on oublie"}
              </b>
              <span
                className="row"
                style={{
                  gap: "6px",
                  color: "#E82050",
                  fontWeight: "700",
                  fontSize: "14.5px",
                  marginTop: "auto",
                }}
              >
                {"Lire"}
                <svg
                  width="16"
                  height="16"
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
              </span>
            </Link>
            <Link
              to="/blog"
              className="card"
              style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="pill" style={{ background: "#FCE6EC", color: "#C2163F" }}>
                  {"Invités"}
                </span>
                <span className="mut" style={{ fontSize: "13px" }}>
                  {"5 min de lecture"}
                </span>
              </div>
              <b style={{ fontSize: "19px", lineHeight: "1.3", letterSpacing: "-.01em" }}>
                {"Combien d'invités viendront vraiment ?"}
              </b>
              <span
                className="row"
                style={{
                  gap: "6px",
                  color: "#E82050",
                  fontWeight: "700",
                  fontSize: "14.5px",
                  marginTop: "auto",
                }}
              >
                {"Lire"}
                <svg
                  width="16"
                  height="16"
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
              </span>
            </Link>
            <Link
              to="/blog"
              className="card"
              style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="pill" style={{ background: "#FCE6EC", color: "#C2163F" }}>
                  {"Mariage"}
                </span>
                <span className="mut" style={{ fontSize: "13px" }}>
                  {"6 min de lecture"}
                </span>
              </div>
              <b style={{ fontSize: "19px", lineHeight: "1.3", letterSpacing: "-.01em" }}>
                {"Faire-part : les mentions à ne pas oublier"}
              </b>
              <span
                className="row"
                style={{
                  gap: "6px",
                  color: "#E82050",
                  fontWeight: "700",
                  fontSize: "14.5px",
                  marginTop: "auto",
                }}
              >
                {"Lire"}
                <svg
                  width="16"
                  height="16"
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
              </span>
            </Link>
            <a
              href={whatsappSupportUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="card"
              style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="pill" style={{ background: "#FCE6EC", color: "#C2163F" }}>
                  {"Conseils"}
                </span>
                <span className="mut" style={{ fontSize: "13px" }}>
                  {"4 min de lecture"}
                </span>
              </div>
              <b style={{ fontSize: "19px", lineHeight: "1.3", letterSpacing: "-.01em" }}>
                {"Relancer ses invités sur WhatsApp sans les froisser"}
              </b>
              <span
                className="row"
                style={{
                  gap: "6px",
                  color: "#E82050",
                  fontWeight: "700",
                  fontSize: "14.5px",
                  marginTop: "auto",
                }}
              >
                {"Lire"}
                <svg
                  width="16"
                  height="16"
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
              </span>
            </a>
            <Link
              to="/blog"
              className="card"
              style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="pill" style={{ background: "#FCE6EC", color: "#C2163F" }}>
                  {"Baptême"}
                </span>
                <span className="mut" style={{ fontSize: "13px" }}>
                  {"5 min de lecture"}
                </span>
              </div>
              <b style={{ fontSize: "19px", lineHeight: "1.3", letterSpacing: "-.01em" }}>
                {"Baptême : la liste d'invités en une soirée"}
              </b>
              <span
                className="row"
                style={{
                  gap: "6px",
                  color: "#E82050",
                  fontWeight: "700",
                  fontSize: "14.5px",
                  marginTop: "auto",
                }}
              >
                {"Lire"}
                <svg
                  width="16"
                  height="16"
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
              </span>
            </Link>
            <Link
              to="/blog"
              className="card"
              style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="pill" style={{ background: "#FCE6EC", color: "#C2163F" }}>
                  {"Hommage"}
                </span>
                <span className="mut" style={{ fontSize: "13px" }}>
                  {"6 min de lecture"}
                </span>
              </div>
              <b style={{ fontSize: "19px", lineHeight: "1.3", letterSpacing: "-.01em" }}>
                {"Annoncer des obsèques avec tact"}
              </b>
              <span
                className="row"
                style={{
                  gap: "6px",
                  color: "#E82050",
                  fontWeight: "700",
                  fontSize: "14.5px",
                  marginTop: "auto",
                }}
              >
                {"Lire"}
                <svg
                  width="16"
                  height="16"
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
              </span>
            </Link>
          </div>
        </div>
      </section>
      <section className="s3guide4" style={{ paddingBottom: "100px" }}>
        <div className="wrap">
          <div
            className="dark s3guide5"
            style={{
              borderRadius: "36px",
              padding: "60px 60px 0",
              display: "grid",
              gridTemplateColumns: "1.1fr 1fr",
              gap: "30px",
              overflow: "hidden",
              alignItems: "end",
            }}
          >
            <div className="s3guide6" style={{ paddingBottom: "60px" }}>
              <span className="eb">{"Checklist gratuite"}</span>
              <h2 className="h2 s3guide7" style={{ marginTop: "14px", fontSize: "42px" }}>
                {"La checklist du mariage, de J-6 mois au jour J."}
              </h2>
              <p className="lead" style={{ color: "#CFC7C2", margin: "16px 0 0" }}>
                {
                  "62 tâches classées par mois, à cocher au fur et à mesure. Recevez-la par e-mail, au format PDF."
                }
              </p>
              <div className="row stack" style={{ marginTop: "24px", gap: "10px" }}>
                <div
                  style={{
                    flex: "1",
                    height: "56px",
                    borderRadius: "999px",
                    background: "#221C19",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 22px",
                    color: "#8A807B",
                  }}
                >
                  {"Votre adresse e-mail"}
                </div>
                <span className="btn b-acc">{"Recevoir la checklist"}</span>
              </div>
              <div style={{ color: "#8A807B", fontSize: "13px", marginTop: "10px" }}>
                {"Pas de spam. Un e-mail, la checklist, c'est tout."}
              </div>
            </div>
            <div
              className="s3guide8"
              style={{
                display: "flex",
                justifyContent: "center",
                height: "440px",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "260px", height: "540px" }}>
                <div className="in">
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "#F6F3EF",
                      padding: "56px 16px 0",
                      fontSize: "13px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#E82050",
                        fontWeight: "700",
                        letterSpacing: ".08em",
                      }}
                    >
                      {"CHECKLIST · J-60"}
                    </div>
                    <div style={{ fontSize: "18px", fontWeight: "800", marginTop: "4px" }}>
                      {"Votre mariage, étape par étape"}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "11px 12px",
                        marginTop: "8px",
                      }}
                    >
                      <span
                        style={{
                          width: "20px",
                          height: "20px",
                          borderRadius: "6px",
                          background: "#16110F",
                          color: "#FFFFFF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "11px",
                        }}
                      >
                        {"✓"}
                      </span>
                      <span style={{ textDecoration: "line-through", color: "#8A807B" }}>
                        {"Choisir la date"}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "11px 12px",
                        marginTop: "8px",
                      }}
                    >
                      <span
                        style={{
                          width: "20px",
                          height: "20px",
                          borderRadius: "6px",
                          background: "#16110F",
                          color: "#FFFFFF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "11px",
                        }}
                      >
                        {"✓"}
                      </span>
                      <span style={{ textDecoration: "line-through", color: "#8A807B" }}>
                        {"Réserver la salle"}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "11px 12px",
                        marginTop: "8px",
                      }}
                    >
                      <span
                        style={{
                          width: "20px",
                          height: "20px",
                          borderRadius: "6px",
                          background: "#16110F",
                          color: "#FFFFFF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "11px",
                        }}
                      >
                        {"✓"}
                      </span>
                      <span style={{ textDecoration: "line-through", color: "#8A807B" }}>
                        {"Liste des invités"}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "11px 12px",
                        marginTop: "8px",
                      }}
                    >
                      <span
                        style={{
                          width: "20px",
                          height: "20px",
                          borderRadius: "6px",
                          border: "2px solid #CFC6C0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "11px",
                        }}
                      ></span>
                      <span style={{ fontWeight: "600" }}>{"Envoyer l'invitation"}</span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "11px 12px",
                        marginTop: "8px",
                      }}
                    >
                      <span
                        style={{
                          width: "20px",
                          height: "20px",
                          borderRadius: "6px",
                          border: "2px solid #CFC6C0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "11px",
                        }}
                      ></span>
                      <span style={{ fontWeight: "600" }}>{"Relancer les retardataires"}</span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "11px 12px",
                        marginTop: "8px",
                      }}
                    >
                      <span
                        style={{
                          width: "20px",
                          height: "20px",
                          borderRadius: "6px",
                          border: "2px solid #CFC6C0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "11px",
                        }}
                      ></span>
                      <span style={{ fontWeight: "600" }}>{"Plan de table"}</span>
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="s3guide9" style={{ paddingBottom: "100px" }}>
        <div className="wrap">
          <div style={{ maxWidth: "760px" }}>
            <div className="eb">{"Messages prêts à envoyer"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Copiez, adaptez, envoyez sur WhatsApp."}
            </h2>
          </div>
          <div className="g c3" style={{ marginTop: "36px" }}>
            <div className="card" style={{ padding: "24px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <b style={{ fontSize: "17px" }}>{"L'invitation"}</b>
                <span className="pill" style={{ background: "#16110F", color: "#FFFFFF" }}>
                  {"J-45"}
                </span>
              </div>
              <div
                style={{
                  background: "#DCF8C6",
                  borderRadius: "16px 4px 16px 16px",
                  padding: "12px 14px",
                  marginTop: "16px",
                  fontSize: "14.5px",
                }}
              >
                {
                  "Bonjour ! Konan et moi avons la joie de vous inviter à notre mariage le samedi 14 février. Tout est ici : moninvit.com/aya-konan 💛"
                }
                <div
                  style={{
                    textAlign: "right",
                    fontSize: "11px",
                    color: "#6B8E5A",
                    marginTop: "4px",
                  }}
                >
                  {"10:42 ✓✓"}
                </div>
              </div>
              <span className="btn b-line sm" style={{ marginTop: "16px" }}>
                {"Copier le message"}
              </span>
            </div>
            <div className="card" style={{ padding: "24px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <b style={{ fontSize: "17px" }}>{"La relance"}</b>
                <span className="pill" style={{ background: "#16110F", color: "#FFFFFF" }}>
                  {"J-15"}
                </span>
              </div>
              <div
                style={{
                  background: "#DCF8C6",
                  borderRadius: "16px 4px 16px 16px",
                  padding: "12px 14px",
                  marginTop: "16px",
                  fontSize: "14.5px",
                }}
              >
                {
                  "Petit rappel 😊 Pouvez-vous nous dire si vous serez des nôtres le 14 février ? Ça prend 10 secondes : moninvit.com/aya-konan"
                }
                <div
                  style={{
                    textAlign: "right",
                    fontSize: "11px",
                    color: "#6B8E5A",
                    marginTop: "4px",
                  }}
                >
                  {"10:42 ✓✓"}
                </div>
              </div>
              <span className="btn b-line sm" style={{ marginTop: "16px" }}>
                {"Copier le message"}
              </span>
            </div>
            <div className="card" style={{ padding: "24px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <b style={{ fontSize: "17px" }}>{"Le rappel"}</b>
                <span className="pill" style={{ background: "#16110F", color: "#FFFFFF" }}>
                  {"J-1"}
                </span>
              </div>
              <div
                style={{
                  background: "#DCF8C6",
                  borderRadius: "16px 4px 16px 16px",
                  padding: "12px 14px",
                  marginTop: "16px",
                  fontSize: "14.5px",
                }}
              >
                {
                  "C'est demain ! Rendez-vous à 10 h à la mairie de Cocody. L'itinéraire et le programme sont sur la page. À demain !"
                }
                <div
                  style={{
                    textAlign: "right",
                    fontSize: "11px",
                    color: "#6B8E5A",
                    marginTop: "4px",
                  }}
                >
                  {"10:42 ✓✓"}
                </div>
              </div>
              <span className="btn b-line sm" style={{ marginTop: "16px" }}>
                {"Copier le message"}
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="s3guide10" style={{ padding: "40px 0 110px" }}>
        <div className="wrap">
          <div
            className="dark s3guide11"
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
              {"Passez de la théorie à l'invitation."}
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
              {
                "Votre page MonInvit rassemble le programme, les lieux et les réponses. Créez-la en quelques minutes."
              }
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
