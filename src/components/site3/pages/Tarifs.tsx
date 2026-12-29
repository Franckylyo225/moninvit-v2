// Généré par scripts/convert-site-page.mjs depuis les maquettes du site vitrine V3.
// Les retouches à la main sont possibles, mais une nouvelle conversion les écrase.
/* eslint-disable */
import * as React from "react";
import { Link } from "@tanstack/react-router";
import { whatsappSupportUrl } from "@/lib/support-contact";
import type { SitePrices } from "@/components/site3/prices";

export const TarifsCss =
  "@media (max-width:760px){.site3 .s3tarifs1{padding:30px 0 40px !important}.site3 .s3tarifs2{padding-bottom:50px !important}.site3 .s3tarifs3{padding-top:20px !important}.site3 .s3tarifs4{grid-template-columns:1fr !important}.site3 .s3tarifs5{padding:40px 0 64px !important}.site3 .s3tarifs6{padding:44px 24px !important}}";

export function TarifsSections({ P }: { P: SitePrices }) {
  // Bascule Mariage / Autres événements : seuls les prix changent, les fonctions sont les mêmes.
  const [fam, setFam] = React.useState<"mariage" | "autre">("mariage");
  return (
    <>
      <section className="s3tarifs1" style={{ padding: "70px 0 70px" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div style={{ margin: "0 auto", maxWidth: "860px" }}>
            <span className="eb">{"Tarifs"}</span>
            <h1 className="h1" style={{ marginTop: "18px" }}>
              {"Un seul paiement. Aucun abonnement."}
            </h1>
            <p className="lead" style={{ margin: "20px auto 0", maxWidth: "680px" }}>
              {
                "Vous créez gratuitement. Vous payez une fois, au moment de publier, par Wave, Orange Money, MTN ou carte."
              }
            </p>
            <div className="row" style={{ justifyContent: "center", marginTop: "30px" }}>
              <div
                className="row"
                style={{
                  gap: "4px",
                  background: "#FFFFFF",
                  border: "1px solid #EEE8E3",
                  borderRadius: "999px",
                  padding: "4px",
                }}
              >
                <button
                  type="button"
                  aria-pressed={fam === "mariage"}
                  onClick={() => setFam("mariage")}
                  className={fam === "mariage" ? "chip on" : "chip"}
                  style={{ border: "0", minHeight: "44px" }}
                >
                  {"💍 Mariage"}
                </button>
                <button
                  type="button"
                  aria-pressed={fam === "autre"}
                  onClick={() => setFam("autre")}
                  className={fam === "autre" ? "chip on" : "chip"}
                  style={{ border: "0", minHeight: "44px" }}
                >
                  {"Autres événements"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="s3tarifs2" style={{ paddingBottom: "90px" }}>
        <div className="wrap">
          <div className="g c2" style={{ maxWidth: "980px", margin: "0 auto", gap: "20px" }}>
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
                {fam === "mariage" ? P.mariageStandard : P.autreStandard}
                {" F"}
              </div>
              <div style={{ fontSize: "14px", color: "#6B625E" }}>
                {"Paiement unique · en ligne jusqu'à 3 semaines après l'événement"}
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
                  {"Page d'invitation personnalisée"}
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
                  {"Itinéraire et partage WhatsApp"}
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
                  {fam === "mariage" ? "Ouverture animée et musique" : "Ouverture animée"}
                </span>
              </div>
              <Link to="/creer" className="btn b-ink full" style={{ width: "100%" }}>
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
                  background: "#E01E4C",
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
                {fam === "mariage" ? P.mariagePremium : P.autrePremium}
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
                  {"Thèmes et ouvertures Premium"}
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
                  {"Livre d'or et liste de cadeaux"}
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
              <Link to="/creer" className="btn b-acc full" style={{ width: "100%" }}>
                {"Choisir Premium"}
              </Link>
            </div>
          </div>
          <div
            className="card row stack"
            style={{
              maxWidth: "980px",
              margin: "20px auto 0",
              padding: "20px 26px",
              gap: "14px",
              justifyContent: "space-between",
            }}
          >
            <div>
              <b>{"Anniversaire, baptême, entreprise, gala, hommage…"}</b>
              <div className="mut" style={{ fontSize: "14.5px" }}>
                {"Mêmes fonctions, autre grille"}
              </div>
            </div>
            <div className="row" style={{ gap: "22px" }}>
              <span>
                <span className="mut" style={{ fontSize: "13px" }}>
                  {"Standard "}
                </span>
                <b style={{ fontSize: "22px" }}>
                  {P.autreStandard}
                  {" F"}
                </b>
              </span>
              <span>
                <span className="mut" style={{ fontSize: "13px" }}>
                  {"Premium "}
                </span>
                <b style={{ fontSize: "22px", color: "#E82050" }}>
                  {P.autrePremium}
                  {" F"}
                </b>
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="sec s3tarifs3" style={{ paddingTop: "40px" }}>
        <div className="wrap">
          <div style={{ textAlign: "center", margin: "0 auto", maxWidth: "760px" }}>
            <div className="eb">{"Comparer"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Ce que vous obtenez, ligne par ligne."}
            </h2>
          </div>
          <div
            className="card"
            style={{
              marginTop: "40px",
              overflow: "hidden",
              maxWidth: "980px",
              marginLeft: "auto",
              marginRight: "auto",
            }}
          >
            <table className="tbl">
              <thead>
                <tr>
                  <th>{"Fonction"}</th>
                  <th className="c">{"Standard"}</th>
                  <th className="c">{"Premium"}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ fontWeight: "600" }}>{"Page d'invitation et lien partageable"}</td>
                  <td className="c">
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>
                    {"Confirmations de présence (nom, téléphone)"}
                  </td>
                  <td className="c">
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>{"Nombre d'invités"}</td>
                  <td className="c">{"Illimité"}</td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    {"Illimité"}
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>{"Programme en plusieurs cérémonies"}</td>
                  <td className="c">
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>
                    {"Ouverture animée, musique pour les mariages"}
                  </td>
                  <td className="c">
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>{"Liste de cadeaux"}</td>
                  <td className="c">
                    <span className="no"></span>
                  </td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>{"Thèmes et ouvertures Premium"}</td>
                  <td className="c">
                    <span className="no"></span>
                  </td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>{"Livre d'or numérique"}</td>
                  <td className="c">
                    <span className="no"></span>
                  </td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>{"Plan de table et accueil QR"}</td>
                  <td className="c">
                    <span className="no"></span>
                  </td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>{"Budget et planning"}</td>
                  <td className="c">
                    <span className="no"></span>
                  </td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    <span className="yes">
                      <svg
                        width="13"
                        height="13"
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
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>{"Mention « Créé avec MonInvit »"}</td>
                  <td className="c">{"Affichée"}</td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    {"Retirée"}
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: "600" }}>{"Durée en ligne"}</td>
                  <td className="c">{"3 sem. après"}</td>
                  <td className="c" style={{ background: "#FFF5F7" }}>
                    {"12 mois"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="sec dark">
        <div className="wrap">
          <div style={{ maxWidth: "760px" }}>
            <div className="eb">{"Payer, simplement"}</div>
            <h2 className="h2" style={{ marginTop: "14px", color: "#FFFFFF" }}>
              {"Pensé pour la façon dont on paie ici."}
            </h2>
          </div>
          <div className="g c3" style={{ marginTop: "40px" }}>
            <div style={{ background: "#221C19", borderRadius: "24px", padding: "26px" }}>
              <span
                style={{
                  width: "46px",
                  height: "46px",
                  borderRadius: "16px",
                  background: "#2E2724",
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
                  <rect x="3" y="6" width="18" height="14" rx="2" />
                  <path d="M3 10h18M16 15h2" />
                </svg>
              </span>
              <h3 className="h3" style={{ marginTop: "16px" }}>
                {"Wave, Orange Money, MTN ou carte"}
              </h3>
              <p style={{ color: "#A39A95", margin: "8px 0 0" }}>
                {"Paiement sécurisé par Paystack. Votre page est publiée dès la confirmation."}
              </p>
            </div>
            <div style={{ background: "#221C19", borderRadius: "24px", padding: "26px" }}>
              <span
                style={{
                  width: "46px",
                  height: "46px",
                  borderRadius: "16px",
                  background: "#2E2724",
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
                  <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
                  <path d="M9 8h6M9 12h6" />
                </svg>
              </span>
              <h3 className="h3" style={{ marginTop: "16px" }}>
                {"Aucun abonnement"}
              </h3>
              <p style={{ color: "#A39A95", margin: "8px 0 0" }}>
                {
                  "Un seul paiement pour votre événement. Rien à résilier, aucun prélèvement ensuite."
                }
              </p>
            </div>
            <div style={{ background: "#221C19", borderRadius: "24px", padding: "26px" }}>
              <span
                style={{
                  width: "46px",
                  height: "46px",
                  borderRadius: "16px",
                  background: "#2E2724",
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
              <h3 className="h3" style={{ marginTop: "16px" }}>
                {"Premium plus tard"}
              </h3>
              <p style={{ color: "#A39A95", margin: "8px 0 0" }}>
                {
                  "Publiez en Standard, passez en Premium quand vous voulez : vous payez la différence, votre lien ne change pas."
                }
              </p>
            </div>
          </div>
          <div style={{ marginTop: "30px" }}>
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
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="g s3tarifs4" style={{ gridTemplateColumns: "1fr 1.6fr", gap: "40px" }}>
            <div style={{ maxWidth: "760px" }}>
              <div className="eb">{"Questions fréquentes"}</div>
              <h2 className="h2" style={{ marginTop: "14px" }}>
                {"Tout sur les prix."}
              </h2>
            </div>
            <div>
              <details open>
                <summary>{"Le prix peut-il changer après mon paiement ?"}</summary>
                <p>
                  {
                    "Non. Le prix payé est acquis pour votre événement. Si un tarif change pendant que vous préparez un brouillon, vous êtes prévenue avant de payer."
                  }
                </p>
              </details>
              <details>
                <summary>{"Puis-je essayer les fonctions Premium avant de payer ?"}</summary>
                <p>
                  {
                    "Oui. Vous pouvez tout essayer dans l'éditeur. Vous choisissez Standard ou Premium au moment de publier."
                  }
                </p>
              </details>
              <details>
                <summary>{"Que devient ma page à la fin de la période ?"}</summary>
                <p>
                  {
                    "Elle est retirée en ligne. Vous êtes prévenue 7 jours avant et vous pouvez télécharger vos réponses ou passer en Premium."
                  }
                </p>
              </details>
              <details>
                <summary>{"Puis-je obtenir une facture ?"}</summary>
                <p>
                  {
                    "Après chaque paiement, vous recevez par e-mail une confirmation d'achat avec le montant et la référence. Si vous ne la recevez pas, ou pour une facture au nom d'une société, écrivez-nous."
                  }
                </p>
              </details>
              <details>
                <summary>
                  {"Proposez-vous des tarifs pour les wedding planners et agences ?"}
                </summary>
                <p>{"Oui. Écrivez-nous sur WhatsApp pour un tarif adapté à votre volume."}</p>
              </details>
            </div>
          </div>
        </div>
      </section>
      <section className="s3tarifs5" style={{ padding: "40px 0 110px" }}>
        <div className="wrap">
          <div
            className="dark s3tarifs6"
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
              {"Créez d'abord, payez à la publication."}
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
                "Personnalisez votre page sans engagement. Vous choisissez Standard ou Premium au dernier moment."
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
              <Link to="/creer" className="btn b-acc">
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
