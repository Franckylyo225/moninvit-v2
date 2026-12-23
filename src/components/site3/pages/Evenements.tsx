// Généré par scripts/convert-site-page.mjs depuis les maquettes du site vitrine V3.
// Les retouches à la main sont possibles, mais une nouvelle conversion les écrase.
/* eslint-disable */
import { jumpTo } from "@/components/site3/jump";
import { Link } from "@tanstack/react-router";
import { whatsappSupportUrl } from "@/lib/support-contact";
import type { SitePrices } from "@/components/site3/prices";

export const EvenementsCss =
  "@media (max-width:760px){.site3 .s3evenements1{padding:30px 0 40px !important}.site3 .s3evenements2{padding-bottom:60px !important}.site3 .s3evenements3{height:170px !important}.site3 .s3evenements4{height:170px !important}.site3 .s3evenements5{height:170px !important}.site3 .s3evenements6{height:170px !important}.site3 .s3evenements7{height:170px !important}.site3 .s3evenements8{height:170px !important}.site3 .s3evenements9{height:170px !important}.site3 .s3evenements10{grid-template-columns:1fr !important;gap:30px !important;margin-top:60px !important}.site3 .s3evenements11{font-size:30px !important}.site3 .s3evenements12{height:460px !important}.site3 .s3evenements13{width:240px !important;height:500px !important}.site3 .s3evenements14{grid-template-columns:1fr !important;gap:30px !important;margin-top:60px !important}.site3 .s3evenements15{grid-template-columns:1fr !important;gap:30px !important;margin-top:60px !important}.site3 .s3evenements16{font-size:30px !important}.site3 .s3evenements17{height:460px !important}.site3 .s3evenements18{width:240px !important;height:500px !important}.site3 .s3evenements19{grid-template-columns:1fr !important;gap:30px !important;margin-top:60px !important}.site3 .s3evenements20{padding:40px 0 64px !important}.site3 .s3evenements21{padding:44px 24px !important}}";

export function EvenementsSections({ P }: { P: SitePrices }) {
  return (
    <>
      <section className="s3evenements1" style={{ padding: "70px 0 70px" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div style={{ margin: "0 auto", maxWidth: "860px" }}>
            <span className="eb">{"7 familles d'événements"}</span>
            <h1 className="h1" style={{ marginTop: "18px" }}>
              {"Une invitation pour chaque moment."}
            </h1>
            <p className="lead" style={{ margin: "20px auto 0", maxWidth: "680px" }}>
              {
                "Chaque famille a ses thèmes, ses sections et son ton. Vous choisissez l'événement, MonInvit prépare la page qui va avec."
              }
            </p>
            <div
              className="row"
              style={{ justifyContent: "center", gap: "8px", flexWrap: "wrap", marginTop: "30px" }}
            >
              <button
                type="button"
                className="chip"
                style={{ minHeight: "44px" }}
                onClick={() => jumpTo("familles")}
              >
                {"Tous"}
              </button>
              <Link to="/mariages" className="chip" style={{ minHeight: "44px" }}>
                {"Mariage"}
              </Link>
              <button
                type="button"
                className="chip"
                style={{ minHeight: "44px" }}
                onClick={() => jumpTo("entreprise")}
              >
                {"Entreprise"}
              </button>
              <button
                type="button"
                className="chip"
                style={{ minHeight: "44px" }}
                onClick={() => jumpTo("anniversaire")}
              >
                {"Anniversaire"}
              </button>
              <button
                type="button"
                className="chip"
                style={{ minHeight: "44px" }}
                onClick={() => jumpTo("bapteme")}
              >
                {"Baptême"}
              </button>
              <button
                type="button"
                className="chip"
                style={{ minHeight: "44px" }}
                onClick={() => jumpTo("hommage")}
              >
                {"Hommage"}
              </button>
              <button
                type="button"
                className="chip"
                style={{ minHeight: "44px" }}
                onClick={() => jumpTo("familles")}
              >
                {"Autres"}
              </button>
            </div>
          </div>
        </div>
      </section>
      <section data-jump="familles" className="s3evenements2" style={{ paddingBottom: "100px" }}>
        <div className="wrap">
          <div className="g c4 c1" style={{ gap: "18px" }}>
            <Link
              to="/mariages"
              className="card"
              style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
            >
              <div className="ph ph-mariage s3evenements3" style={{ height: "220px" }}></div>
              <div
                style={{
                  padding: "22px 22px 24px",
                  display: "flex",
                  flexDirection: "column",
                  flex: "1",
                }}
              >
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b style={{ fontSize: "19px", letterSpacing: "-.01em" }}>{"💍 Mariage"}</b>
                </div>
                <p className="mut" style={{ margin: "8px 0 18px", fontSize: "14.5px" }}>
                  {"Dot, civil, religieux, réception : un programme en plusieurs temps."}
                </p>
                <div className="row" style={{ justifyContent: "space-between", marginTop: "auto" }}>
                  <span style={{ fontWeight: "700" }}>
                    {"dès "}
                    {P.mariageStandard}
                    {" F"}
                  </span>
                  <span
                    className="row"
                    style={{ gap: "6px", fontWeight: "700", color: "#E82050", fontSize: "14.5px" }}
                  >
                    {"Créer"}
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
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="card"
              style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
            >
              <div className="ph ph-gala s3evenements4" style={{ height: "220px" }}></div>
              <div
                style={{
                  padding: "22px 22px 24px",
                  display: "flex",
                  flexDirection: "column",
                  flex: "1",
                }}
              >
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b style={{ fontSize: "19px", letterSpacing: "-.01em" }}>
                    {"🏢 Entreprise et gala"}
                  </b>
                </div>
                <p className="mut" style={{ margin: "8px 0 18px", fontSize: "14.5px" }}>
                  {"Séminaire, lancement, gala : logo, agenda, intervenants et accueil."}
                </p>
                <div className="row" style={{ justifyContent: "space-between", marginTop: "auto" }}>
                  <span style={{ fontWeight: "700" }}>
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                  <span
                    className="row"
                    style={{ gap: "6px", fontWeight: "700", color: "#E82050", fontSize: "14.5px" }}
                  >
                    {"Créer"}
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
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="card"
              style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
            >
              <div className="ph ph-anniv s3evenements5" style={{ height: "220px" }}></div>
              <div
                style={{
                  padding: "22px 22px 24px",
                  display: "flex",
                  flexDirection: "column",
                  flex: "1",
                }}
              >
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b style={{ fontSize: "19px", letterSpacing: "-.01em" }}>{"🎂 Anniversaire"}</b>
                </div>
                <p className="mut" style={{ margin: "8px 0 18px", fontSize: "14.5px" }}>
                  {"Des 1 an aux 60 ans : compte à rebours, dress code et liste de cadeaux."}
                </p>
                <div className="row" style={{ justifyContent: "space-between", marginTop: "auto" }}>
                  <span style={{ fontWeight: "700" }}>
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                  <span
                    className="row"
                    style={{ gap: "6px", fontWeight: "700", color: "#E82050", fontSize: "14.5px" }}
                  >
                    {"Créer"}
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
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="card"
              style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
            >
              <div className="ph ph-bapteme s3evenements6" style={{ height: "220px" }}></div>
              <div
                style={{
                  padding: "22px 22px 24px",
                  display: "flex",
                  flexDirection: "column",
                  flex: "1",
                }}
              >
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b style={{ fontSize: "19px", letterSpacing: "-.01em" }}>{"🕊️ Baptême"}</b>
                </div>
                <p className="mut" style={{ margin: "8px 0 18px", fontSize: "14.5px" }}>
                  {"Messe, réception, parrain et marraine : une page douce et lumineuse."}
                </p>
                <div className="row" style={{ justifyContent: "space-between", marginTop: "auto" }}>
                  <span style={{ fontWeight: "700" }}>
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                  <span
                    className="row"
                    style={{ gap: "6px", fontWeight: "700", color: "#E82050", fontSize: "14.5px" }}
                  >
                    {"Créer"}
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
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="card"
              style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
            >
              <div className="ph ph-ent s3evenements7" style={{ height: "220px" }}></div>
              <div
                style={{
                  padding: "22px 22px 24px",
                  display: "flex",
                  flexDirection: "column",
                  flex: "1",
                }}
              >
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b style={{ fontSize: "19px", letterSpacing: "-.01em" }}>{"🎀 Inauguration"}</b>
                </div>
                <p className="mut" style={{ margin: "8px 0 18px", fontSize: "14.5px" }}>
                  {"Boutique, siège, maison : l'adresse, l'heure, et qui sera là."}
                </p>
                <div className="row" style={{ justifyContent: "space-between", marginTop: "auto" }}>
                  <span style={{ fontWeight: "700" }}>
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                  <span
                    className="row"
                    style={{ gap: "6px", fontWeight: "700", color: "#E82050", fontSize: "14.5px" }}
                  >
                    {"Créer"}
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
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="card"
              style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
            >
              <div className="ph ph-portrait s3evenements8" style={{ height: "220px" }}></div>
              <div
                style={{
                  padding: "22px 22px 24px",
                  display: "flex",
                  flexDirection: "column",
                  flex: "1",
                }}
              >
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b style={{ fontSize: "19px", letterSpacing: "-.01em" }}>
                    {"🕯️ Hommage et funérailles"}
                  </b>
                </div>
                <p className="mut" style={{ margin: "8px 0 18px", fontSize: "14.5px" }}>
                  {"Une page sobre pour informer, rassembler et laisser un mot à la famille."}
                </p>
                <div className="row" style={{ justifyContent: "space-between", marginTop: "auto" }}>
                  <span style={{ fontWeight: "700" }}>
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                  <span
                    className="row"
                    style={{ gap: "6px", fontWeight: "700", color: "#E82050", fontSize: "14.5px" }}
                  >
                    {"Créer"}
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
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="card"
              style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
            >
              <div className="ph ph-resto s3evenements9" style={{ height: "220px" }}></div>
              <div
                style={{
                  padding: "22px 22px 24px",
                  display: "flex",
                  flexDirection: "column",
                  flex: "1",
                }}
              >
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b style={{ fontSize: "19px", letterSpacing: "-.01em" }}>
                    {"✨ Autres célébrations"}
                  </b>
                </div>
                <p className="mut" style={{ margin: "8px 0 18px", fontSize: "14.5px" }}>
                  {"Fiançailles, retraite, remise de diplôme : une page qui s'adapte."}
                </p>
                <div className="row" style={{ justifyContent: "space-between", marginTop: "auto" }}>
                  <span style={{ fontWeight: "700" }}>
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                  <span
                    className="row"
                    style={{ gap: "6px", fontWeight: "700", color: "#E82050", fontSize: "14.5px" }}
                  >
                    {"Créer"}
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
                </div>
              </div>
            </Link>
            <div
              className="card dark"
              style={{
                padding: "28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                background: "#16110F",
              }}
            >
              <b style={{ fontSize: "21px" }}>{"Vous ne trouvez pas votre événement ?"}</b>
              <p style={{ color: "#CFC7C2", margin: "10px 0 20px" }}>
                {
                  "Choisissez « Autres célébrations » : toutes les sections sont disponibles, vous gardez celles qui vous servent."
                }
              </p>
              <Link to="/bienvenue" className="btn b-acc" style={{ alignSelf: "flex-start" }}>
                {"Commencer"}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="wrap">
          <div style={{ textAlign: "center", margin: "0 auto", maxWidth: "760px" }}>
            <div className="eb">{"Chaque famille a ses sections"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Les blocs proposés s'adaptent à votre événement."}
            </h2>
            <p className="lead" style={{ margin: "18px 0 0" }}>
              {"Vous gardez la main sur l'ordre et le contenu."}
            </p>
          </div>
          <div
            className="g s3evenements10"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gap: "70px",
              alignItems: "center",
              marginTop: "110px",
            }}
          >
            <div>
              <span data-jump="entreprise" className="eb">
                {"Entreprise et gala"}
              </span>
              <h2 className="h2 s3evenements11" style={{ marginTop: "14px", fontSize: "42px" }}>
                {"Votre marque, votre agenda, votre accueil."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Logo, couleurs de marque, agenda détaillé, intervenants. Les inscrits sont prêts pour l'accueil le jour J."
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
                  {"Agenda heure par heure"}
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
                  {"Inscription avec nom, fonction et téléphone"}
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
                  {"Accueil par QR et liste de présence"}
                </span>
              </div>
              <Link to="/bienvenue" className="btn b-ink" style={{ marginTop: "28px" }}>
                {"Créer un événement d'entreprise"}
              </Link>
            </div>
            <div
              className="s3evenements12"
              style={{
                background: "#EFE8E1",
                borderRadius: "36px",
                height: "580px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone s3evenements13" style={{ width: "270px", height: "560px" }}>
                <div className="in">
                  <div style={{ position: "absolute", inset: "0", background: "#0E1838" }}></div>
                  <div
                    className="ph ph-gala"
                    style={{ position: "absolute", inset: "0 0 55% 0", opacity: ".7" }}
                  ></div>
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "linear-gradient(180deg,rgba(14,24,56,.2),#0E1838 45%)",
                    }}
                  ></div>
                  <div
                    style={{
                      position: "absolute",
                      left: "22px",
                      right: "22px",
                      top: "190px",
                      color: "#FFFFFF",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "10px",
                        letterSpacing: ".3em",
                        color: "#D9B878",
                        fontWeight: "700",
                      }}
                    >
                      {"ATLANTIS PARTNERS"}
                    </div>
                    <div
                      className="inv"
                      style={{ fontSize: "36px", lineHeight: "1.02", marginTop: "8px" }}
                    >
                      {"Séminaire annuel 2027"}
                    </div>
                    <div style={{ fontSize: "12px", color: "#C9CEE0", margin: "8px 0 14px" }}>
                      {"Jeudi 21 janvier · Sofitel, Cocody"}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                        padding: "9px 0",
                        borderTop: "1px solid rgba(255,255,255,.12)",
                        fontSize: "12px",
                      }}
                    >
                      <b style={{ width: "38px", color: "#D9B878" }}>{"9 h"}</b>
                      <span>{"Accueil des participants"}</span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                        padding: "9px 0",
                        borderTop: "1px solid rgba(255,255,255,.12)",
                        fontSize: "12px",
                      }}
                    >
                      <b style={{ width: "38px", color: "#D9B878" }}>{"10 h"}</b>
                      <span>{"Bilan 2026 et cap 2027"}</span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                        padding: "9px 0",
                        borderTop: "1px solid rgba(255,255,255,.12)",
                        fontSize: "12px",
                      }}
                    >
                      <b style={{ width: "38px", color: "#D9B878" }}>{"14 h"}</b>
                      <span>{"Ateliers"}</span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                        padding: "9px 0",
                        borderTop: "1px solid rgba(255,255,255,.12)",
                        fontSize: "12px",
                      }}
                    >
                      <b style={{ width: "38px", color: "#D9B878" }}>{"18 h"}</b>
                      <span>{"Cocktail"}</span>
                    </div>
                    <div
                      style={{
                        marginTop: "14px",
                        height: "44px",
                        borderRadius: "999px",
                        background: "#D9B878",
                        color: "#0E1838",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "13px",
                      }}
                    >
                      {"Je m'inscris"}
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
          <div
            className="g s3evenements14"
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
                height: "580px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "270px", height: "560px" }}>
                <div className="in">
                  <div style={{ position: "absolute", inset: "0", background: "#8E1426" }}></div>
                  <div
                    className="ph ph-anniv"
                    style={{
                      position: "absolute",
                      left: "40px",
                      right: "40px",
                      top: "70px",
                      height: "280px",
                      borderRadius: "160px 160px 20px 20px",
                      border: "3px solid #F3D9A6",
                    }}
                  ></div>
                  <div
                    style={{
                      position: "absolute",
                      left: "0",
                      right: "0",
                      bottom: "40px",
                      textAlign: "center",
                      color: "#FFF3E2",
                    }}
                  >
                    <div className="scr" style={{ fontSize: "40px", lineHeight: "1" }}>
                      {"Joyeux"}
                    </div>
                    <div style={{ fontSize: "15px", fontWeight: "800", letterSpacing: ".3em" }}>
                      {"ANNIVERSAIRE"}
                    </div>
                    <div
                      className="inv"
                      style={{ fontSize: "52px", lineHeight: "1", marginTop: "8px" }}
                    >
                      {"Kady"}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        letterSpacing: ".24em",
                        marginTop: "6px",
                        color: "#F3D9A6",
                      }}
                    >
                      {"35 ANS · 19 DÉC. · MARCORY"}
                    </div>
                    <div
                      style={{
                        margin: "16px 26px 0",
                        height: "44px",
                        borderRadius: "999px",
                        background: "#FFF3E2",
                        color: "#8E1426",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "13px",
                      }}
                    >
                      {"Je serai là"}
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
            <div className="s3m">
              <span data-jump="anniversaire" className="eb">
                {"Anniversaire"}
              </span>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "30px" }}>
                {"Le compte à rebours a commencé."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Un thème festif, le dress code, la galerie et les réponses de vos invités. De 1 an à 60 ans."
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
                  {"Compte à rebours et musique"}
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
                  {"Dress code et liste de cadeaux"}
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
                  {"Livre d'or pour les messages"}
                </span>
              </div>
              <Link to="/bienvenue" className="btn b-ink" style={{ marginTop: "28px" }}>
                {"Créer un anniversaire"}
              </Link>
            </div>
            <div className="s3d">
              <span data-jump="anniversaire" className="eb">
                {"Anniversaire"}
              </span>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "42px" }}>
                {"Le compte à rebours a commencé."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Un thème festif, le dress code, la galerie et les réponses de vos invités. De 1 an à 60 ans."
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
                  {"Compte à rebours et musique"}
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
                  {"Dress code et liste de cadeaux"}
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
                  {"Livre d'or pour les messages"}
                </span>
              </div>
              <Link to="/bienvenue" className="btn b-ink" style={{ marginTop: "28px" }}>
                {"Créer un anniversaire"}
              </Link>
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
              <div className="phone" style={{ width: "240px", height: "500px" }}>
                <div className="in">
                  <div style={{ position: "absolute", inset: "0", background: "#8E1426" }}></div>
                  <div
                    className="ph ph-anniv"
                    style={{
                      position: "absolute",
                      left: "40px",
                      right: "40px",
                      top: "70px",
                      height: "280px",
                      borderRadius: "160px 160px 20px 20px",
                      border: "3px solid #F3D9A6",
                    }}
                  ></div>
                  <div
                    style={{
                      position: "absolute",
                      left: "0",
                      right: "0",
                      bottom: "40px",
                      textAlign: "center",
                      color: "#FFF3E2",
                    }}
                  >
                    <div className="scr" style={{ fontSize: "40px", lineHeight: "1" }}>
                      {"Joyeux"}
                    </div>
                    <div style={{ fontSize: "15px", fontWeight: "800", letterSpacing: ".3em" }}>
                      {"ANNIVERSAIRE"}
                    </div>
                    <div
                      className="inv"
                      style={{ fontSize: "52px", lineHeight: "1", marginTop: "8px" }}
                    >
                      {"Kady"}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        letterSpacing: ".24em",
                        marginTop: "6px",
                        color: "#F3D9A6",
                      }}
                    >
                      {"35 ANS · 19 DÉC. · MARCORY"}
                    </div>
                    <div
                      style={{
                        margin: "16px 26px 0",
                        height: "44px",
                        borderRadius: "999px",
                        background: "#FFF3E2",
                        color: "#8E1426",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        fontSize: "13px",
                      }}
                    >
                      {"Je serai là"}
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
          <div
            className="g s3evenements15"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gap: "70px",
              alignItems: "center",
              marginTop: "110px",
            }}
          >
            <div>
              <span data-jump="bapteme" className="eb">
                {"Baptême"}
              </span>
              <h2 className="h2 s3evenements16" style={{ marginTop: "14px", fontSize: "42px" }}>
                {"Douceur et lumière."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "La messe, la réception, le parrain et la marraine, et un mot pour l'enfant dans le livre d'or."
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
                  {"Parrain et marraine mis en avant"}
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
                  {"Programme messe et réception"}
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
                  {"Liste de naissance"}
                </span>
              </div>
              <Link to="/bienvenue" className="btn b-ink" style={{ marginTop: "28px" }}>
                {"Créer un baptême"}
              </Link>
            </div>
            <div
              className="s3evenements17"
              style={{
                background: "#EFE8E1",
                borderRadius: "36px",
                height: "580px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone s3evenements18" style={{ width: "270px", height: "560px" }}>
                <div className="in">
                  <div style={{ position: "absolute", inset: "0", background: "#EEF3F8" }}></div>
                  <div
                    className="ph ph-bapteme"
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "70px",
                      width: "210px",
                      height: "210px",
                      marginLeft: "-105px",
                      borderRadius: "999px",
                      border: "6px solid #FFFFFF",
                      boxShadow: "0 0 0 1px #C9D6E3",
                    }}
                  ></div>
                  <div
                    style={{
                      position: "absolute",
                      left: "0",
                      right: "0",
                      top: "300px",
                      textAlign: "center",
                      color: "#2A3B52",
                      padding: "0 20px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "10px",
                        letterSpacing: ".3em",
                        fontWeight: "700",
                        color: "#7C95B3",
                      }}
                    >
                      {"LE BAPTÊME DE"}
                    </div>
                    <div
                      className="inv"
                      style={{ fontSize: "50px", lineHeight: "1", marginTop: "6px" }}
                    >
                      {"Noah"}
                    </div>
                    <div style={{ fontSize: "12px", marginTop: "8px" }}>
                      {"Dimanche 7 février · 10 h"}
                    </div>
                    <div style={{ fontSize: "12px", color: "#7C95B3" }}>
                      {"Paroisse Saint-Jacques, Plateaux"}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        justifyContent: "center",
                        marginTop: "16px",
                        fontSize: "11px",
                      }}
                    >
                      <span
                        style={{ background: "#FFFFFF", borderRadius: "12px", padding: "8px 10px" }}
                      >
                        {"Parrain"}
                        <br />
                        <b>{"Serge"}</b>
                      </span>
                      <span
                        style={{ background: "#FFFFFF", borderRadius: "12px", padding: "8px 10px" }}
                      >
                        {"Marraine"}
                        <br />
                        <b>{"Inès"}</b>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
          <div
            className="g s3evenements19"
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
                height: "580px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "270px", height: "560px" }}>
                <div className="in">
                  <div style={{ position: "absolute", inset: "0", background: "#141110" }}></div>
                  <div
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "80px",
                      width: "170px",
                      height: "224px",
                      marginLeft: "-85px",
                      borderRadius: "50%",
                      border: "1px solid #C9A86A",
                      padding: "8px",
                    }}
                  >
                    <div
                      className="ph ph-portrait"
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "50%",
                        filter: "grayscale(.3)",
                      }}
                    ></div>
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: "0",
                      right: "0",
                      top: "330px",
                      textAlign: "center",
                      color: "#F3EAD9",
                      padding: "0 20px",
                    }}
                  >
                    <div style={{ fontSize: "10px", letterSpacing: ".36em", color: "#C9A86A" }}>
                      {"EN MÉMOIRE DE"}
                    </div>
                    <div
                      className="inv"
                      style={{
                        fontSize: "34px",
                        lineHeight: "1.05",
                        marginTop: "10px",
                        fontWeight: "300",
                      }}
                    >
                      {"Joseph Kouadio N'Guessan"}
                    </div>
                    <div
                      className="inv"
                      style={{
                        fontSize: "17px",
                        color: "#C9A86A",
                        marginTop: "8px",
                        letterSpacing: ".12em",
                      }}
                    >
                      {"1948 — 2026"}
                    </div>
                    <div style={{ fontSize: "11.5px", marginTop: "12px", color: "#CFC7C2" }}>
                      {"Levée du corps · Samedi 16 janvier · 8 h"}
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
            <div className="s3m">
              <span data-jump="hommage" className="eb">
                {"Hommage"}
              </span>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "30px" }}>
                {"Sobre et digne."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Les dates et lieux des cérémonies, une photo, et un espace où les proches laissent un message à la famille."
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
                  {"Portrait dans un cadre doré"}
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
                  {"Levée du corps, veillée, inhumation"}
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
                  {"Messages de condoléances"}
                </span>
              </div>
              <Link to="/bienvenue" className="btn b-ink" style={{ marginTop: "28px" }}>
                {"Créer un hommage"}
              </Link>
            </div>
            <div className="s3d">
              <span data-jump="hommage" className="eb">
                {"Hommage"}
              </span>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "42px" }}>
                {"Sobre et digne."}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Les dates et lieux des cérémonies, une photo, et un espace où les proches laissent un message à la famille."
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
                  {"Portrait dans un cadre doré"}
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
                  {"Levée du corps, veillée, inhumation"}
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
                  {"Messages de condoléances"}
                </span>
              </div>
              <Link to="/bienvenue" className="btn b-ink" style={{ marginTop: "28px" }}>
                {"Créer un hommage"}
              </Link>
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
              <div className="phone" style={{ width: "240px", height: "500px" }}>
                <div className="in">
                  <div style={{ position: "absolute", inset: "0", background: "#141110" }}></div>
                  <div
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "80px",
                      width: "170px",
                      height: "224px",
                      marginLeft: "-85px",
                      borderRadius: "50%",
                      border: "1px solid #C9A86A",
                      padding: "8px",
                    }}
                  >
                    <div
                      className="ph ph-portrait"
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "50%",
                        filter: "grayscale(.3)",
                      }}
                    ></div>
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: "0",
                      right: "0",
                      top: "330px",
                      textAlign: "center",
                      color: "#F3EAD9",
                      padding: "0 20px",
                    }}
                  >
                    <div style={{ fontSize: "10px", letterSpacing: ".36em", color: "#C9A86A" }}>
                      {"EN MÉMOIRE DE"}
                    </div>
                    <div
                      className="inv"
                      style={{
                        fontSize: "34px",
                        lineHeight: "1.05",
                        marginTop: "10px",
                        fontWeight: "300",
                      }}
                    >
                      {"Joseph Kouadio N'Guessan"}
                    </div>
                    <div
                      className="inv"
                      style={{
                        fontSize: "17px",
                        color: "#C9A86A",
                        marginTop: "8px",
                        letterSpacing: ".12em",
                      }}
                    >
                      {"1948 — 2026"}
                    </div>
                    <div style={{ fontSize: "11.5px", marginTop: "12px", color: "#CFC7C2" }}>
                      {"Levée du corps · Samedi 16 janvier · 8 h"}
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
            <div className="eb">{"Deux grilles de prix"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Payé une seule fois, à la publication."}
            </h2>
          </div>
          <div
            className="g c2"
            style={{
              marginTop: "44px",
              maxWidth: "960px",
              marginLeft: "auto",
              marginRight: "auto",
            }}
          >
            <div className="card" style={{ padding: "32px" }}>
              <b style={{ fontSize: "19px" }}>{"💍 Mariage"}</b>
              <div className="row" style={{ gap: "28px", marginTop: "16px" }}>
                <div>
                  <div className="mut" style={{ fontSize: "13.5px", fontWeight: "600" }}>
                    {"Standard"}
                  </div>
                  <div style={{ fontSize: "34px", fontWeight: "800", letterSpacing: "-.03em" }}>
                    {P.mariageStandard}
                    {" F"}
                  </div>
                </div>
                <div>
                  <div className="mut" style={{ fontSize: "13.5px", fontWeight: "600" }}>
                    {"Premium"}
                  </div>
                  <div
                    style={{
                      fontSize: "34px",
                      fontWeight: "800",
                      letterSpacing: "-.03em",
                      color: "#E82050",
                    }}
                  >
                    {P.mariagePremium}
                    {" F"}
                  </div>
                </div>
              </div>
            </div>
            <div className="card" style={{ padding: "32px" }}>
              <b style={{ fontSize: "19px" }}>{"Tous les autres événements"}</b>
              <div className="row" style={{ gap: "28px", marginTop: "16px" }}>
                <div>
                  <div className="mut" style={{ fontSize: "13.5px", fontWeight: "600" }}>
                    {"Standard"}
                  </div>
                  <div style={{ fontSize: "34px", fontWeight: "800", letterSpacing: "-.03em" }}>
                    {P.autreStandard}
                    {" F"}
                  </div>
                </div>
                <div>
                  <div className="mut" style={{ fontSize: "13.5px", fontWeight: "600" }}>
                    {"Premium"}
                  </div>
                  <div
                    style={{
                      fontSize: "34px",
                      fontWeight: "800",
                      letterSpacing: "-.03em",
                      color: "#E82050",
                    }}
                  >
                    {P.autrePremium}
                    {" F"}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ textAlign: "center", marginTop: "26px" }}>
            <Link to="/tarifs" className="btn b-line">
              {"Comparer les offres"}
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
        </div>
      </section>
      <section className="s3evenements20" style={{ padding: "40px 0 110px" }}>
        <div className="wrap">
          <div
            className="dark s3evenements21"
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
              {"Votre événement mérite une belle première impression."}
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
              {"Créez gratuitement maintenant. Vous publiez quand tout est parfait."}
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
