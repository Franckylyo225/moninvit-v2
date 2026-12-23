// Généré par scripts/convert-site-page.mjs depuis les maquettes du site vitrine V3.
// Les retouches à la main sont possibles, mais une nouvelle conversion les écrase.
/* eslint-disable */
import { Link } from "@tanstack/react-router";
import { whatsappSupportUrl } from "@/lib/support-contact";
import type { SitePrices } from "@/components/site3/prices";

export const MariagesCss =
  "@media (max-width:760px){.site3 .s3mariages1{padding:16px 0 30px !important}.site3 .s3mariages2{padding:0 0 40px !important}.site3 .s3mariages3{padding-top:30px !important}.site3 .s3mariages4{height:300px !important}.site3 .s3mariages5{height:300px !important}.site3 .s3mariages6{height:300px !important}.site3 .s3mariages7{height:300px !important}.site3 .s3mariages8{grid-template-columns:1fr !important;gap:30px !important;margin-top:60px !important}.site3 .s3mariages9{font-size:30px !important}.site3 .s3mariages10{height:460px !important}.site3 .s3mariages11{grid-template-columns:1fr !important;gap:30px !important;margin-top:60px !important}.site3 .s3mariages12{grid-template-columns:1fr !important;gap:30px !important;margin-top:60px !important}.site3 .s3mariages13{font-size:30px !important}.site3 .s3mariages14{height:460px !important}.site3 .s3mariages15{grid-template-columns:1fr !important;gap:30px !important;margin-top:60px !important}.site3 .s3mariages16{grid-template-columns:1fr !important}.site3 .s3mariages17{padding:40px 0 64px !important}.site3 .s3mariages18{padding:44px 24px !important}}";

export function MariagesSections({ P }: { P: SitePrices }) {
  return (
    <>
      <section className="s3mariages1" style={{ padding: "30px 0 80px" }}>
        <div className="wrap">
          <div
            className="ph ph-mariage s3d"
            style={{
              position: "relative",
              borderRadius: "40px",
              overflow: "hidden",
              height: "640px",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: "0",
                background:
                  "linear-gradient(90deg,rgba(22,17,15,.85) 0%,rgba(22,17,15,.45) 45%,rgba(22,17,15,0) 70%)",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                left: "64px",
                top: "50%",
                transform: "translateY(-50%)",
                maxWidth: "560px",
                color: "#FFFFFF",
              }}
            >
              <span className="pill" style={{ background: "#E82050", color: "#FFFFFF" }}>
                {"💍 Mariage"}
              </span>
              <h1 className="h1" style={{ marginTop: "20px" }}>
                {"Le faire-part de votre mariage, en une seule page."}
              </h1>
              <p className="lead" style={{ color: "#E6DFDA", margin: "18px 0 0" }}>
                {
                  "Dot, civil, bénédiction, réception : vos cérémonies, vos photos et les réponses de vos invités, sur un lien à partager sur WhatsApp."
                }
              </p>
              <div className="row stack" style={{ gap: "12px", marginTop: "28px" }}>
                <Link to="/bienvenue" className="btn b-acc">
                  {"Créer notre invitation"}
                </Link>
                <Link
                  to="/modeles"
                  className="btn"
                  style={{ background: "rgba(255,255,255,.14)", color: "#FFFFFF" }}
                >
                  {"Voir les thèmes mariage"}
                </Link>
              </div>
              <div style={{ marginTop: "18px", fontSize: "14px", color: "#CFC7C2" }}>
                {P.mariageStandard}
                {" F en Standard · "}
                {P.mariagePremium}
                {" F en Premium · payé à la publication"}
              </div>
            </div>
            <div style={{ position: "absolute", right: "70px", top: "40px" }}>
              <div className="phone" style={{ width: "270px", height: "560px" }}>
                <div className="in">
                  <div
                    className="ph ph-mariage"
                    style={{ position: "absolute", inset: "0 0 40% 0" }}
                  ></div>
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "linear-gradient(180deg,rgba(0,0,0,0) 30%,#FBF7F2 60%)",
                    }}
                  ></div>
                  <div
                    style={{
                      position: "absolute",
                      left: "0",
                      right: "0",
                      bottom: "34px",
                      textAlign: "center",
                      padding: "0 20px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "10px",
                        letterSpacing: ".3em",
                        color: "#9A7B4F",
                        fontWeight: "700",
                      }}
                    >
                      {"NOUS NOUS MARIONS"}
                    </div>
                    <div
                      className="inv"
                      style={{
                        fontSize: "42px",
                        lineHeight: "1",
                        marginTop: "10px",
                        fontWeight: "500",
                      }}
                    >
                      {"Aya & Konan"}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        letterSpacing: ".2em",
                        marginTop: "10px",
                        color: "#6B5A48",
                      }}
                    >
                      {"SAMEDI 14 FÉVRIER 2027 · ABIDJAN"}
                    </div>
                    <div
                      className="row"
                      style={{ justifyContent: "center", gap: "12px", marginTop: "16px" }}
                    >
                      <div style={{ textAlign: "center" }}>
                        <div className="inv" style={{ fontSize: "26px", fontWeight: "600" }}>
                          {"53"}
                        </div>
                        <div style={{ fontSize: "9px", letterSpacing: ".2em", color: "#9A7B4F" }}>
                          {"JOURS"}
                        </div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div className="inv" style={{ fontSize: "26px", fontWeight: "600" }}>
                          {"09"}
                        </div>
                        <div style={{ fontSize: "9px", letterSpacing: ".2em", color: "#9A7B4F" }}>
                          {"H"}
                        </div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div className="inv" style={{ fontSize: "26px", fontWeight: "600" }}>
                          {"41"}
                        </div>
                        <div style={{ fontSize: "9px", letterSpacing: ".2em", color: "#9A7B4F" }}>
                          {"MIN"}
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        marginTop: "18px",
                        height: "46px",
                        borderRadius: "999px",
                        background: "#16110F",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "13px",
                      }}
                    >
                      {"Je confirme ma présence"}
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
          <div
            className="ph ph-mariage s3m"
            style={{
              position: "relative",
              borderRadius: "40px",
              overflow: "hidden",
              height: "720px",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: "0",
                background: "linear-gradient(180deg,rgba(22,17,15,.1) 20%,rgba(22,17,15,.88) 70%)",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                left: "24px",
                right: "24px",
                bottom: "32px",
                color: "#FFFFFF",
              }}
            >
              <span className="pill" style={{ background: "#E82050", color: "#FFFFFF" }}>
                {"💍 Mariage"}
              </span>
              <h1 className="h1" style={{ marginTop: "20px" }}>
                {"Le faire-part de votre mariage, en une seule page."}
              </h1>
              <p className="lead" style={{ color: "#E6DFDA", margin: "18px 0 0" }}>
                {
                  "Dot, civil, bénédiction, réception : vos cérémonies, vos photos et les réponses de vos invités, sur un lien à partager sur WhatsApp."
                }
              </p>
              <div className="row stack" style={{ gap: "12px", marginTop: "28px" }}>
                <Link to="/bienvenue" className="btn b-acc">
                  {"Créer notre invitation"}
                </Link>
                <Link
                  to="/modeles"
                  className="btn"
                  style={{ background: "rgba(255,255,255,.14)", color: "#FFFFFF" }}
                >
                  {"Voir les thèmes mariage"}
                </Link>
              </div>
              <div style={{ marginTop: "18px", fontSize: "14px", color: "#CFC7C2" }}>
                {P.mariageStandard}
                {" F en Standard · "}
                {P.mariagePremium}
                {" F en Premium · payé à la publication"}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="s3mariages2" style={{ padding: "0 0 80px" }}>
        <div className="wrap">
          <div className="g c4 m2" style={{ gap: "14px" }}>
            <div className="card" style={{ padding: "24px" }}>
              <div
                style={{
                  fontSize: "36px",
                  fontWeight: "800",
                  letterSpacing: "-.03em",
                  color: "#16110F",
                }}
              >
                {"4"}
              </div>
              <div className="mut" style={{ fontSize: "14.5px" }}>
                {"cérémonies dans un même programme"}
              </div>
            </div>
            <div className="card" style={{ padding: "24px" }}>
              <div
                style={{
                  fontSize: "36px",
                  fontWeight: "800",
                  letterSpacing: "-.03em",
                  color: "#16110F",
                }}
              >
                {"∞"}
              </div>
              <div className="mut" style={{ fontSize: "14.5px" }}>
                {"invités, en Standard comme en Premium"}
              </div>
            </div>
            <div className="card" style={{ padding: "24px" }}>
              <div
                style={{
                  fontSize: "36px",
                  fontWeight: "800",
                  letterSpacing: "-.03em",
                  color: "#E82050",
                }}
              >
                {"30"}
              </div>
              <div className="mut" style={{ fontSize: "14.5px" }}>
                {"thèmes mariage, dont 15 Premium"}
              </div>
            </div>
            <div className="card" style={{ padding: "24px" }}>
              <div
                style={{
                  fontSize: "36px",
                  fontWeight: "800",
                  letterSpacing: "-.03em",
                  color: "#16110F",
                }}
              >
                {"12 mois"}
              </div>
              <div className="mut" style={{ fontSize: "14.5px" }}>
                {"en ligne en Premium, pour les souvenirs"}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec s3mariages3" style={{ paddingTop: "60px" }}>
        <div className="wrap">
          <div
            className="row stack"
            style={{ justifyContent: "space-between", alignItems: "flex-end", gap: "20px" }}
          >
            <div style={{ maxWidth: "760px" }}>
              <div className="eb">{"Les thèmes"}</div>
              <h2 className="h2" style={{ marginTop: "14px" }}>
                {"Des thèmes pensés pour nos mariages."}
              </h2>
              <p className="lead" style={{ margin: "18px 0 0" }}>
                {"Wax, nacre, ivoire, bogolan, oriental : 30 thèmes et des ouvertures animées."}
              </p>
            </div>
            <Link to="/modeles" className="btn b-line">
              {"Tous les thèmes"}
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
          <div className="g c4 m2" style={{ marginTop: "44px", gap: "16px" }}>
            <div>
              <div
                className="ph ph-mariage s3mariages4"
                style={{ height: "380px", borderRadius: "28px", position: "relative" }}
              >
                <span
                  className="pill"
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "14px",
                    background: "#E82050",
                    color: "#FFFFFF",
                  }}
                >
                  {"Premium"}
                </span>
                <div
                  className="inv"
                  style={{
                    position: "absolute",
                    left: "0",
                    right: "0",
                    bottom: "0",
                    padding: "18px",
                    borderRadius: "0 0 28px 28px",
                    background: "linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.6))",
                    color: "#FFFFFF",
                  }}
                >
                  <span style={{ fontSize: "28px" }}>{"Aya & Konan"}</span>
                </div>
              </div>
              <b style={{ display: "block", marginTop: "12px" }}>{"Arche aquarelle"}</b>
            </div>
            <div>
              <div
                className="ph ph-dot s3mariages5"
                style={{ height: "380px", borderRadius: "28px", position: "relative" }}
              >
                <span
                  className="pill"
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "14px",
                    background: "#FFFFFF",
                    color: "#16110F",
                  }}
                >
                  {"Standard"}
                </span>
                <div
                  className="inv"
                  style={{
                    position: "absolute",
                    left: "0",
                    right: "0",
                    bottom: "0",
                    padding: "18px",
                    borderRadius: "0 0 28px 28px",
                    background: "linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.6))",
                    color: "#FFFFFF",
                  }}
                >
                  <span style={{ fontSize: "28px" }}>{"Aya & Konan"}</span>
                </div>
              </div>
              <b style={{ display: "block", marginTop: "12px" }}>{"Nikah"}</b>
            </div>
            <div>
              <div
                className="ph ph-gala s3mariages6"
                style={{ height: "380px", borderRadius: "28px", position: "relative" }}
              >
                <span
                  className="pill"
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "14px",
                    background: "#E82050",
                    color: "#FFFFFF",
                  }}
                >
                  {"Premium"}
                </span>
                <div
                  className="inv"
                  style={{
                    position: "absolute",
                    left: "0",
                    right: "0",
                    bottom: "0",
                    padding: "18px",
                    borderRadius: "0 0 28px 28px",
                    background: "linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.6))",
                    color: "#FFFFFF",
                  }}
                >
                  <span style={{ fontSize: "28px" }}>{"Aya & Konan"}</span>
                </div>
              </div>
              <b style={{ display: "block", marginTop: "12px" }}>{"Nuit bogolan"}</b>
            </div>
            <div>
              <div
                className="ph ph-resto s3mariages7"
                style={{ height: "380px", borderRadius: "28px", position: "relative" }}
              >
                <span
                  className="pill"
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "14px",
                    background: "#FFFFFF",
                    color: "#16110F",
                  }}
                >
                  {"Standard"}
                </span>
                <div
                  className="inv"
                  style={{
                    position: "absolute",
                    left: "0",
                    right: "0",
                    bottom: "0",
                    padding: "18px",
                    borderRadius: "0 0 28px 28px",
                    background: "linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.6))",
                    color: "#FFFFFF",
                  }}
                >
                  <span style={{ fontSize: "28px" }}>{"Aya & Konan"}</span>
                </div>
              </div>
              <b style={{ display: "block", marginTop: "12px" }}>{"Ivoire classique"}</b>
            </div>
          </div>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="wrap">
          <div style={{ textAlign: "center", margin: "0 auto", maxWidth: "760px" }}>
            <div className="eb">{"Tout votre mariage"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Une page élégante pour vos invités. Un tableau de bord clair pour vous."}
            </h2>
          </div>
          <div
            className="g s3mariages8"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gap: "70px",
              alignItems: "center",
              marginTop: "110px",
            }}
          >
            <div>
              <div className="row" style={{ gap: "10px" }}>
                <span className="eb">{"Programme"}</span>
              </div>
              <h2 className="h2 s3mariages9" style={{ marginTop: "14px", fontSize: "42px" }}>
                {"Toutes vos cérémonies, au même endroit."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Chaque temps a son heure, son lieu et son itinéraire. Vos invités savent toujours où aller."
                }
              </p>
              <div
                style={{ marginTop: "22px", display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Dot, civil, religieux, réception"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Itinéraire Google Maps en un geste"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Changement visible par tous, aussitôt"}
                </span>
              </div>
            </div>
            <div
              className="s3mariages10"
              style={{
                background: "#EFE8E1",
                borderRadius: "36px",
                height: "560px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "260px", height: "520px" }}>
                <div className="in">
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "#FBF7F2",
                      padding: "60px 20px 0",
                    }}
                  >
                    <div className="inv" style={{ fontSize: "30px", textAlign: "center" }}>
                      {"Programme"}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        letterSpacing: ".2em",
                        textAlign: "center",
                        color: "#9A7B4F",
                        marginTop: "4px",
                      }}
                    >
                      {"SAMEDI 14 FÉVRIER"}
                    </div>
                    <div style={{ display: "flex", gap: "14px", marginTop: "20px" }}>
                      <div
                        className="inv"
                        style={{ fontSize: "24px", width: "50px", color: "#9A7B4F" }}
                      >
                        {"Ven."}
                      </div>
                      <div
                        style={{ flex: "1", borderLeft: "1px solid #E6D9C6", paddingLeft: "14px" }}
                      >
                        <b style={{ fontSize: "14px" }}>{"La dot"}</b>
                        <div style={{ fontSize: "12px", color: "#6B5A48" }}>
                          {"Domicile familial, Angré"}
                        </div>
                        <div
                          style={{
                            fontSize: "11px",
                            color: "#E82050",
                            fontWeight: "700",
                            marginTop: "4px",
                          }}
                        >
                          {"Itinéraire →"}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "14px", marginTop: "20px" }}>
                      <div
                        className="inv"
                        style={{ fontSize: "24px", width: "50px", color: "#9A7B4F" }}
                      >
                        {"10 h"}
                      </div>
                      <div
                        style={{ flex: "1", borderLeft: "1px solid #E6D9C6", paddingLeft: "14px" }}
                      >
                        <b style={{ fontSize: "14px" }}>{"Mariage civil"}</b>
                        <div style={{ fontSize: "12px", color: "#6B5A48" }}>
                          {"Mairie de Cocody"}
                        </div>
                        <div
                          style={{
                            fontSize: "11px",
                            color: "#E82050",
                            fontWeight: "700",
                            marginTop: "4px",
                          }}
                        >
                          {"Itinéraire →"}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "14px", marginTop: "20px" }}>
                      <div
                        className="inv"
                        style={{ fontSize: "24px", width: "50px", color: "#9A7B4F" }}
                      >
                        {"15 h"}
                      </div>
                      <div
                        style={{ flex: "1", borderLeft: "1px solid #E6D9C6", paddingLeft: "14px" }}
                      >
                        <b style={{ fontSize: "14px" }}>{"Bénédiction"}</b>
                        <div style={{ fontSize: "12px", color: "#6B5A48" }}>
                          {"Paroisse Saint-Jean"}
                        </div>
                        <div
                          style={{
                            fontSize: "11px",
                            color: "#E82050",
                            fontWeight: "700",
                            marginTop: "4px",
                          }}
                        >
                          {"Itinéraire →"}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "14px", marginTop: "20px" }}>
                      <div
                        className="inv"
                        style={{ fontSize: "24px", width: "50px", color: "#9A7B4F" }}
                      >
                        {"19 h"}
                      </div>
                      <div
                        style={{ flex: "1", borderLeft: "1px solid #E6D9C6", paddingLeft: "14px" }}
                      >
                        <b style={{ fontSize: "14px" }}>{"Réception"}</b>
                        <div style={{ fontSize: "12px", color: "#6B5A48" }}>{"Hôtel Ivoire"}</div>
                        <div
                          style={{
                            fontSize: "11px",
                            color: "#E82050",
                            fontWeight: "700",
                            marginTop: "4px",
                          }}
                        >
                          {"Itinéraire →"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
          <div
            className="g s3mariages11"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gap: "70px",
              alignItems: "center",
              marginTop: "110px",
            }}
          >
            <div
              className="s3d"
              style={{
                background: "#EFE8E1",
                borderRadius: "36px",
                height: "560px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "260px", height: "520px" }}>
                <div className="in">
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "#F6F3EF",
                      padding: "56px 16px 0",
                      fontSize: "12.5px",
                    }}
                  >
                    <div style={{ fontSize: "18px", fontWeight: "800" }}>{"Votre réponse"}</div>
                    <div style={{ color: "#8A807B", fontSize: "11.5px" }}>
                      {"Aya & Konan · 14 février"}
                    </div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "14px" }}>
                      <div style={{ flex: "1" }}>
                        <div style={{ fontWeight: "700", fontSize: "11px", marginBottom: "4px" }}>
                          {"Prénom"}
                        </div>
                        <div
                          style={{
                            height: "40px",
                            borderRadius: "12px",
                            background: "#FFFFFF",
                            border: "1.5px solid #E6DFDA",
                            display: "flex",
                            alignItems: "center",
                            padding: "0 10px",
                            fontWeight: "600",
                          }}
                        >
                          {"Mariam"}
                        </div>
                      </div>
                      <div style={{ flex: "1" }}>
                        <div style={{ fontWeight: "700", fontSize: "11px", marginBottom: "4px" }}>
                          {"Nom"}
                        </div>
                        <div
                          style={{
                            height: "40px",
                            borderRadius: "12px",
                            background: "#FFFFFF",
                            border: "1.5px solid #E6DFDA",
                            display: "flex",
                            alignItems: "center",
                            padding: "0 10px",
                            fontWeight: "600",
                          }}
                        >
                          {"Koné"}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontWeight: "700", fontSize: "11px", margin: "10px 0 4px" }}>
                      {"Téléphone"}
                    </div>
                    <div
                      style={{
                        height: "40px",
                        borderRadius: "12px",
                        background: "#FFFFFF",
                        border: "1.5px solid #E6DFDA",
                        display: "flex",
                        alignItems: "center",
                        padding: "0 10px",
                        fontWeight: "600",
                      }}
                    >
                      {"🇨🇮 +225 · 07 08 41 26 48"}
                    </div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                      <div
                        style={{
                          flex: "1",
                          border: "2px solid #16110F",
                          borderRadius: "14px",
                          padding: "10px",
                          background: "#FFFFFF",
                        }}
                      >
                        <b>{"🥂 Oui, avec joie"}</b>
                      </div>
                      <div
                        style={{
                          flex: "1",
                          border: "2px solid #EEE8E3",
                          borderRadius: "14px",
                          padding: "10px",
                          background: "#FFFFFF",
                          opacity: ".7",
                        }}
                      >
                        <b>{"Je ne pourrai pas"}</b>
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "10px 12px",
                        marginTop: "10px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span>{"Nombre de personnes"}</span>
                      <b style={{ fontSize: "18px" }}>{"− 2 +"}</b>
                    </div>
                    <div
                      style={{
                        marginTop: "14px",
                        height: "44px",
                        borderRadius: "999px",
                        background: "#E82050",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                      }}
                    >
                      {"Envoyer ma réponse"}
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
            <div className="s3m">
              <div className="row" style={{ gap: "10px" }}>
                <span className="eb">{"Réponses"}</span>
              </div>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "30px" }}>
                {"Vos invités répondent en un geste."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Prénom, nom, numéro de téléphone, présence et nombre de personnes. Chaque réponse arrive dans votre tableau de bord."
                }
              </p>
              <div
                style={{ marginTop: "22px", display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Liste exportable pour le traiteur"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Nom de l'accompagnant pour le plan de table"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Rappel automatique sur WhatsApp"}
                </span>
              </div>
            </div>
            <div className="s3d">
              <div className="row" style={{ gap: "10px" }}>
                <span className="eb">{"Réponses"}</span>
              </div>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "42px" }}>
                {"Vos invités répondent en un geste."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Prénom, nom, numéro de téléphone, présence et nombre de personnes. Chaque réponse arrive dans votre tableau de bord."
                }
              </p>
              <div
                style={{ marginTop: "22px", display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Liste exportable pour le traiteur"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Nom de l'accompagnant pour le plan de table"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Rappel automatique sur WhatsApp"}
                </span>
              </div>
            </div>
            <div
              className="s3m"
              style={{
                background: "#EFE8E1",
                borderRadius: "36px",
                height: "460px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "260px", height: "520px" }}>
                <div className="in">
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "#F6F3EF",
                      padding: "56px 16px 0",
                      fontSize: "12.5px",
                    }}
                  >
                    <div style={{ fontSize: "18px", fontWeight: "800" }}>{"Votre réponse"}</div>
                    <div style={{ color: "#8A807B", fontSize: "11.5px" }}>
                      {"Aya & Konan · 14 février"}
                    </div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "14px" }}>
                      <div style={{ flex: "1" }}>
                        <div style={{ fontWeight: "700", fontSize: "11px", marginBottom: "4px" }}>
                          {"Prénom"}
                        </div>
                        <div
                          style={{
                            height: "40px",
                            borderRadius: "12px",
                            background: "#FFFFFF",
                            border: "1.5px solid #E6DFDA",
                            display: "flex",
                            alignItems: "center",
                            padding: "0 10px",
                            fontWeight: "600",
                          }}
                        >
                          {"Mariam"}
                        </div>
                      </div>
                      <div style={{ flex: "1" }}>
                        <div style={{ fontWeight: "700", fontSize: "11px", marginBottom: "4px" }}>
                          {"Nom"}
                        </div>
                        <div
                          style={{
                            height: "40px",
                            borderRadius: "12px",
                            background: "#FFFFFF",
                            border: "1.5px solid #E6DFDA",
                            display: "flex",
                            alignItems: "center",
                            padding: "0 10px",
                            fontWeight: "600",
                          }}
                        >
                          {"Koné"}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontWeight: "700", fontSize: "11px", margin: "10px 0 4px" }}>
                      {"Téléphone"}
                    </div>
                    <div
                      style={{
                        height: "40px",
                        borderRadius: "12px",
                        background: "#FFFFFF",
                        border: "1.5px solid #E6DFDA",
                        display: "flex",
                        alignItems: "center",
                        padding: "0 10px",
                        fontWeight: "600",
                      }}
                    >
                      {"🇨🇮 +225 · 07 08 41 26 48"}
                    </div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                      <div
                        style={{
                          flex: "1",
                          border: "2px solid #16110F",
                          borderRadius: "14px",
                          padding: "10px",
                          background: "#FFFFFF",
                        }}
                      >
                        <b>{"🥂 Oui, avec joie"}</b>
                      </div>
                      <div
                        style={{
                          flex: "1",
                          border: "2px solid #EEE8E3",
                          borderRadius: "14px",
                          padding: "10px",
                          background: "#FFFFFF",
                          opacity: ".7",
                        }}
                      >
                        <b>{"Je ne pourrai pas"}</b>
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "10px 12px",
                        marginTop: "10px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span>{"Nombre de personnes"}</span>
                      <b style={{ fontSize: "18px" }}>{"− 2 +"}</b>
                    </div>
                    <div
                      style={{
                        marginTop: "14px",
                        height: "44px",
                        borderRadius: "999px",
                        background: "#E82050",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                      }}
                    >
                      {"Envoyer ma réponse"}
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
          <div
            className="g s3mariages12"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gap: "70px",
              alignItems: "center",
              marginTop: "110px",
            }}
          >
            <div>
              <div className="row" style={{ gap: "10px" }}>
                <span className="eb">{"Jour J"}</span>
                <span
                  className="pill"
                  style={{
                    background: "#16110F",
                    color: "#FFFFFF",
                    height: "24px",
                    fontSize: "11.5px",
                  }}
                >
                  {"Premium"}
                </span>
              </div>
              <h2 className="h2 s3mariages13" style={{ marginTop: "14px", fontSize: "42px" }}>
                {"Chacun trouve sa table en scannant un QR."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Imprimez le QR d'accueil. Vos invités le scannent ou tapent leur nom et découvrent leur table. Vous suivez les arrivées en direct."
                }
              </p>
              <div
                style={{ marginTop: "22px", display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Plan de table glisser-déposer"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Recherche par nom à l'entrée"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Présences en direct pour l'organisatrice"}
                </span>
              </div>
            </div>
            <div
              className="s3mariages14"
              style={{
                background: "#EFE8E1",
                borderRadius: "36px",
                height: "560px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "260px", height: "520px" }}>
                <div className="in">
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "#F6F3EF",
                      padding: "56px 16px 0",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "12px", color: "#8A807B", fontWeight: "700" }}>
                      {"BIENVENUE"}
                    </div>
                    <div style={{ fontSize: "20px", fontWeight: "800", marginTop: "4px" }}>
                      {"Adjoua, vous êtes à la"}
                    </div>
                    <div
                      style={{
                        margin: "16px auto 0",
                        width: "150px",
                        height: "150px",
                        borderRadius: "999px",
                        background: "#16110F",
                        color: "#FFFFFF",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <div style={{ fontSize: "12px", color: "#A39A95", letterSpacing: ".2em" }}>
                        {"TABLE"}
                      </div>
                      <div style={{ fontSize: "64px", fontWeight: "800", lineHeight: "1" }}>
                        {"7"}
                      </div>
                    </div>
                    <div style={{ marginTop: "16px", fontSize: "13px", color: "#6B625E" }}>
                      {"À droite de l'estrade, près de la piste"}
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(4,1fr)",
                        gap: "8px",
                        margin: "18px 10px 0",
                      }}
                    >
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"1"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"2"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"3"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"4"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"5"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"6"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E82050",
                          color: "#FFFFFF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"7"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"8"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"9"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"10"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"11"}
                      </div>
                      <div
                        style={{
                          aspectRatio: "1",
                          borderRadius: "999px",
                          background: "#E6DFDA",
                          color: "#8A807B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {"12"}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
          <div
            className="g s3mariages15"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gap: "70px",
              alignItems: "center",
              marginTop: "110px",
            }}
          >
            <div
              className="s3d"
              style={{
                background: "#EFE8E1",
                borderRadius: "36px",
                height: "560px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "260px", height: "520px" }}>
                <div className="in">
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "#F6F3EF",
                      padding: "56px 14px 0",
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        background: "#16110F",
                        color: "#FFFFFF",
                        borderRadius: "18px",
                        padding: "14px",
                      }}
                    >
                      <b style={{ fontSize: "12.5px" }}>{"Aya & Konan"}</b>
                      <div
                        className="inv"
                        style={{
                          fontStyle: "italic",
                          fontSize: "17px",
                          lineHeight: "1.3",
                          marginTop: "6px",
                        }}
                      >
                        {"« Merci pour vos mots, on les lit en boucle ! »"}
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        color: "#16110F",
                        borderRadius: "18px",
                        padding: "14px",
                      }}
                    >
                      <b style={{ fontSize: "12.5px" }}>{"Tante Adjoua"}</b>
                      <div
                        className="inv"
                        style={{
                          fontStyle: "italic",
                          fontSize: "17px",
                          lineHeight: "1.3",
                          marginTop: "6px",
                        }}
                      >
                        {"« Que votre maison soit toujours pleine de rires. »"}
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        color: "#16110F",
                        borderRadius: "18px",
                        padding: "14px",
                      }}
                    >
                      <b style={{ fontSize: "12.5px" }}>{"Serge"}</b>
                      <div
                        className="inv"
                        style={{
                          fontStyle: "italic",
                          fontSize: "17px",
                          lineHeight: "1.3",
                          marginTop: "6px",
                        }}
                      >
                        {"« Konan, tu as enfin trouvé plus têtu que toi ! »"}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
            <div className="s3m">
              <div className="row" style={{ gap: "10px" }}>
                <span className="eb">{"Souvenirs"}</span>
                <span
                  className="pill"
                  style={{
                    background: "#16110F",
                    color: "#FFFFFF",
                    height: "24px",
                    fontSize: "11.5px",
                  }}
                >
                  {"Premium"}
                </span>
              </div>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "30px" }}>
                {"Un livre d'or que vous garderez."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Vos invités vous écrivent depuis l'invitation, avec une photo. Vous épinglez, masquez, et téléchargez le tout en PDF."
                }
              </p>
              <div
                style={{ marginTop: "22px", display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Messages publics ou privés"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Diaporama pour le jour J"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"En ligne 12 mois en Premium"}
                </span>
              </div>
            </div>
            <div className="s3d">
              <div className="row" style={{ gap: "10px" }}>
                <span className="eb">{"Souvenirs"}</span>
                <span
                  className="pill"
                  style={{
                    background: "#16110F",
                    color: "#FFFFFF",
                    height: "24px",
                    fontSize: "11.5px",
                  }}
                >
                  {"Premium"}
                </span>
              </div>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "42px" }}>
                {"Un livre d'or que vous garderez."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Vos invités vous écrivent depuis l'invitation, avec une photo. Vous épinglez, masquez, et téléchargez le tout en PDF."
                }
              </p>
              <div
                style={{ marginTop: "22px", display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Messages publics ou privés"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Diaporama pour le jour J"}
                </span>
                <span className="row" style={{ gap: "10px", fontWeight: "600" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"En ligne 12 mois en Premium"}
                </span>
              </div>
            </div>
            <div
              className="s3m"
              style={{
                background: "#EFE8E1",
                borderRadius: "36px",
                height: "460px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "260px", height: "520px" }}>
                <div className="in">
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "#F6F3EF",
                      padding: "56px 14px 0",
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        background: "#16110F",
                        color: "#FFFFFF",
                        borderRadius: "18px",
                        padding: "14px",
                      }}
                    >
                      <b style={{ fontSize: "12.5px" }}>{"Aya & Konan"}</b>
                      <div
                        className="inv"
                        style={{
                          fontStyle: "italic",
                          fontSize: "17px",
                          lineHeight: "1.3",
                          marginTop: "6px",
                        }}
                      >
                        {"« Merci pour vos mots, on les lit en boucle ! »"}
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        color: "#16110F",
                        borderRadius: "18px",
                        padding: "14px",
                      }}
                    >
                      <b style={{ fontSize: "12.5px" }}>{"Tante Adjoua"}</b>
                      <div
                        className="inv"
                        style={{
                          fontStyle: "italic",
                          fontSize: "17px",
                          lineHeight: "1.3",
                          marginTop: "6px",
                        }}
                      >
                        {"« Que votre maison soit toujours pleine de rires. »"}
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        color: "#16110F",
                        borderRadius: "18px",
                        padding: "14px",
                      }}
                    >
                      <b style={{ fontSize: "12.5px" }}>{"Serge"}</b>
                      <div
                        className="inv"
                        style={{
                          fontStyle: "italic",
                          fontSize: "17px",
                          lineHeight: "1.3",
                          marginTop: "6px",
                        }}
                      >
                        {"« Konan, tu as enfin trouvé plus têtu que toi ! »"}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec" style={{ background: "#EFE8E1" }}>
        <div className="wrap">
          <div style={{ textAlign: "center", margin: "0 auto", maxWidth: "760px" }}>
            <div className="eb">{"Deux formules, un seul paiement"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Vous créez gratuitement. Vous payez en publiant."}
            </h2>
            <p className="lead" style={{ margin: "18px 0 0" }}>
              {
                "Le prix payé ne change plus. Passez en Premium à tout moment en payant la différence."
              }
            </p>
          </div>
          <div
            className="g c2"
            style={{
              marginTop: "50px",
              maxWidth: "960px",
              marginLeft: "auto",
              marginRight: "auto",
            }}
          >
            <div className="card" style={{ padding: "34px", position: "relative" }}>
              <div style={{ fontWeight: "700", fontSize: "18px" }}>{"Standard"}</div>
              <div
                style={{
                  fontSize: "46px",
                  fontWeight: "800",
                  letterSpacing: "-.03em",
                  marginTop: "8px",
                }}
              >
                {P.mariageStandard}
                {" F"}
              </div>
              <div style={{ fontSize: "14px", color: "#6B625E" }}>
                {"Paiement unique · en ligne jusqu'à 3 semaines après le mariage"}
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  margin: "24px 0 28px",
                }}
              >
                <span className="row" style={{ gap: "10px", fontSize: "15px" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Page d'invitation et thèmes Standard"}
                </span>
                <span className="row" style={{ gap: "10px", fontSize: "15px" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Confirmations avec nom et téléphone"}
                </span>
                <span className="row" style={{ gap: "10px", fontSize: "15px" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Invités illimités"}
                </span>
                <span className="row" style={{ gap: "10px", fontSize: "15px" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Programme en plusieurs cérémonies"}
                </span>
                <span className="row" style={{ gap: "10px", fontSize: "15px" }}>
                  <span className="ck">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Partage WhatsApp et liste de cadeaux"}
                </span>
              </div>
              <Link to="/bienvenue" className="btn b-ink full" style={{ width: "100%" }}>
                {"Commencer en Standard"}
              </Link>
            </div>
            <div
              className="card"
              style={{
                padding: "34px",
                background: "#16110F",
                color: "#FFFFFF",
                borderColor: "#16110F",
                position: "relative",
              }}
            >
              <span
                className="pill"
                style={{
                  position: "absolute",
                  right: "24px",
                  top: "24px",
                  background: "#E82050",
                  color: "#FFFFFF",
                }}
              >
                {"Conseillé"}
              </span>
              <div style={{ fontWeight: "700", fontSize: "18px" }}>{"Premium"}</div>
              <div
                style={{
                  fontSize: "46px",
                  fontWeight: "800",
                  letterSpacing: "-.03em",
                  marginTop: "8px",
                }}
              >
                {P.mariagePremium}
                {" F"}
              </div>
              <div style={{ fontSize: "14px", color: "#A39A95" }}>
                {"Paiement unique · en ligne 12 mois"}
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  margin: "24px 0 28px",
                }}
              >
                <span className="row" style={{ gap: "10px", fontSize: "15px" }}>
                  <span className="ck" style={{ background: "#2A2421", color: "#E82050" }}>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Tout le Standard"}
                </span>
                <span className="row" style={{ gap: "10px", fontSize: "15px" }}>
                  <span className="ck" style={{ background: "#2A2421", color: "#E82050" }}>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Thèmes Premium et ouvertures animées"}
                </span>
                <span className="row" style={{ gap: "10px", fontSize: "15px" }}>
                  <span className="ck" style={{ background: "#2A2421", color: "#E82050" }}>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Livre d'or numérique"}
                </span>
                <span className="row" style={{ gap: "10px", fontSize: "15px" }}>
                  <span className="ck" style={{ background: "#2A2421", color: "#E82050" }}>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Plan de table et accueil QR le jour J"}
                </span>
                <span className="row" style={{ gap: "10px", fontSize: "15px" }}>
                  <span className="ck" style={{ background: "#2A2421", color: "#E82050" }}>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {"Budget et planning de l'organisation"}
                </span>
              </div>
              <Link to="/bienvenue" className="btn b-acc full" style={{ width: "100%" }}>
                {"Choisir Premium"}
              </Link>
            </div>
          </div>
          <div
            className="card row stack"
            style={{ maxWidth: "960px", margin: "20px auto 0", padding: "22px 26px", gap: "16px" }}
          >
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
                flex: "none",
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
                <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3.5-5-1.2C7 7 9.5 7 12 7zm0 0c1.5-3 5-3.5 5-1.2C17 7 14.5 7 12 7z" />
              </svg>
            </span>
            <div style={{ flex: "1" }}>
              <b>{"Un proche veut vous offrir l'invitation ?"}</b>
              <div className="mut" style={{ fontSize: "14.5px" }}>
                {
                  "Envoyez-lui le lien de paiement sur WhatsApp. Il règle avec Wave, Orange Money ou sa carte, et votre page est publiée."
                }
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="g s3mariages16" style={{ gridTemplateColumns: "1fr 1.6fr", gap: "40px" }}>
            <div style={{ maxWidth: "760px" }}>
              <div className="eb">{"Questions fréquentes"}</div>
              <h2 className="h2" style={{ marginTop: "14px" }}>
                {"Les questions des futurs mariés."}
              </h2>
            </div>
            <div>
              <details open>
                <summary>{"Puis-je commencer sans payer ?"}</summary>
                <p>
                  {
                    "Oui. Vous créez et personnalisez votre page gratuitement. Vous ne payez qu'au moment de la publier."
                  }
                </p>
              </details>
              <details>
                <summary>{"Puis-je avoir plusieurs cérémonies ?"}</summary>
                <p>
                  {
                    "Oui : dot, civil, religieux, réception… chaque temps a son heure, son lieu et son itinéraire."
                  }
                </p>
              </details>
              <details>
                <summary>{"Qui peut lire le livre d'or ?"}</summary>
                <p>
                  {
                    "Vous choisissez : les messages peuvent être visibles par les invités ou réservés aux mariés. Vous pouvez masquer un message à tout moment."
                  }
                </p>
              </details>
              <details>
                <summary>{"Combien de temps ma page reste-t-elle en ligne ?"}</summary>
                <p>
                  {
                    "En Standard, jusqu'à 3 semaines après le mariage. En Premium, 12 mois : le temps de partager les photos et de relire le livre d'or."
                  }
                </p>
              </details>
            </div>
          </div>
        </div>
      </section>
      <section className="s3mariages17" style={{ padding: "40px 0 110px" }}>
        <div className="wrap">
          <div
            className="dark s3mariages18"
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
              {"Votre invitation peut être prête ce soir."}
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
                "Choisissez un thème, ajoutez vos noms et votre programme. Vous publiez quand tout vous plaît."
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
