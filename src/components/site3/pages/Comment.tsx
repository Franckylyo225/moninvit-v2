// Généré par scripts/convert-site-page.mjs depuis les maquettes du site vitrine V3.
// Les retouches à la main sont possibles, mais une nouvelle conversion les écrase.
/* eslint-disable */
import { jumpTo } from "@/components/site3/jump";
import { Link } from "@tanstack/react-router";
import { whatsappSupportUrl } from "@/lib/support-contact";
import type { SitePrices } from "@/components/site3/prices";

export const CommentCss =
  "@media (max-width:760px){.site3 .s3comment1{padding:30px 0 40px !important}.site3 .s3comment2{padding-bottom:60px !important}.site3 .s3comment3{grid-template-columns:1fr !important;gap:30px !important;margin-top:50px !important}.site3 .s3comment4{font-size:30px !important}.site3 .s3comment5{height:440px !important}.site3 .s3comment6{width:250px !important;height:500px !important}.site3 .s3comment7{grid-template-columns:1fr !important;gap:30px !important;margin-top:50px !important}.site3 .s3comment8{grid-template-columns:1fr !important;gap:30px !important;margin-top:50px !important}.site3 .s3comment9{font-size:30px !important}.site3 .s3comment10{height:440px !important}.site3 .s3comment11{width:250px !important;height:500px !important}.site3 .s3comment12{grid-template-columns:1fr !important;gap:30px !important;margin-top:50px !important}.site3 .s3comment13{padding-bottom:60px !important}.site3 .s3comment14{grid-template-columns:1fr !important}.site3 .s3comment15{padding:40px 0 64px !important}.site3 .s3comment16{padding:44px 24px !important}}";

export function CommentSections({ P }: { P: SitePrices }) {
  return (
    <>
      <section className="s3comment1" style={{ padding: "70px 0 70px" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div style={{ margin: "0 auto", maxWidth: "860px" }}>
            <span className="eb">{"Comment ça marche"}</span>
            <h1 className="h1" style={{ marginTop: "18px" }}>
              {"De l'idée au jour J, en 4 étapes."}
            </h1>
            <p className="lead" style={{ margin: "20px auto 0", maxWidth: "680px" }}>
              {
                "Une dizaine de minutes pour créer, un lien pour inviter, un tableau de bord pour tout suivre. Vous ne payez qu'à la publication."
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
                onClick={() => jumpTo("etape1")}
              >
                <b style={{ color: "#E82050" }}>{"1"}</b>
                {"Choisir"}
              </button>
              <button
                type="button"
                className="chip"
                style={{ minHeight: "44px" }}
                onClick={() => jumpTo("etape2")}
              >
                <b style={{ color: "#8A807B" }}>{"2"}</b>
                {"Personnaliser"}
              </button>
              <button
                type="button"
                className="chip"
                style={{ minHeight: "44px" }}
                onClick={() => jumpTo("etape3")}
              >
                <b style={{ color: "#8A807B" }}>{"3"}</b>
                {"Publier"}
              </button>
              <button
                type="button"
                className="chip"
                style={{ minHeight: "44px" }}
                onClick={() => jumpTo("etape4")}
              >
                <b style={{ color: "#8A807B" }}>{"4"}</b>
                {"Partager et suivre"}
              </button>
            </div>
          </div>
        </div>
      </section>
      <section className="s3comment2" style={{ paddingBottom: "110px" }}>
        <div className="wrap">
          <div
            className="g s3comment3"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gap: "70px",
              alignItems: "center",
              marginTop: "100px",
            }}
          >
            <div>
              <div className="row" style={{ gap: "12px" }}>
                <span
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "999px",
                    background: "#E82050",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "19px",
                  }}
                >
                  {"1"}
                </span>
                <span className="eb" style={{ color: "#8A807B" }}>
                  <span data-jump="etape1">{"Étape 1"}</span>
                </span>
              </div>
              <h2 className="h2 s3comment4" style={{ marginTop: "18px", fontSize: "42px" }}>
                {"Choisissez votre événement"}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Mariage, anniversaire, baptême, entreprise… puis le thème qui vous ressemble, parmi ceux pensés pour votre événement."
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
                  {"7 familles d'événements"}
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
                  {"Des thèmes par famille"}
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
                  {"Changez de thème à tout moment"}
                </span>
              </div>
            </div>
            <div
              className="s3comment5"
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
              <div className="phone s3comment6" style={{ width: "270px", height: "560px" }}>
                <div className="in">
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "#F6F3EF",
                      padding: "56px 16px 0",
                    }}
                  >
                    <div style={{ fontSize: "18px", fontWeight: "800" }}>
                      {"Que célébrez-vous ?"}
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "8px",
                        marginTop: "14px",
                      }}
                    >
                      <div
                        style={{
                          background: "#16110F",
                          color: "#FFFFFF",
                          borderRadius: "16px",
                          padding: "14px 10px",
                          fontWeight: "700",
                          fontSize: "13px",
                        }}
                      >
                        <div style={{ fontSize: "22px" }}>{"💍"}</div>
                        {"Mariage"}
                      </div>
                      <div
                        style={{
                          background: "#FFFFFF",
                          color: "#16110F",
                          borderRadius: "16px",
                          padding: "14px 10px",
                          fontWeight: "700",
                          fontSize: "13px",
                        }}
                      >
                        <div style={{ fontSize: "22px" }}>{"🎂"}</div>
                        {"Anniversaire"}
                      </div>
                      <div
                        style={{
                          background: "#FFFFFF",
                          color: "#16110F",
                          borderRadius: "16px",
                          padding: "14px 10px",
                          fontWeight: "700",
                          fontSize: "13px",
                        }}
                      >
                        <div style={{ fontSize: "22px" }}>{"🕊️"}</div>
                        {"Baptême"}
                      </div>
                      <div
                        style={{
                          background: "#FFFFFF",
                          color: "#16110F",
                          borderRadius: "16px",
                          padding: "14px 10px",
                          fontWeight: "700",
                          fontSize: "13px",
                        }}
                      >
                        <div style={{ fontSize: "22px" }}>{"🏢"}</div>
                        {"Entreprise"}
                      </div>
                      <div
                        style={{
                          background: "#FFFFFF",
                          color: "#16110F",
                          borderRadius: "16px",
                          padding: "14px 10px",
                          fontWeight: "700",
                          fontSize: "13px",
                        }}
                      >
                        <div style={{ fontSize: "22px" }}>{"🎀"}</div>
                        {"Inauguration"}
                      </div>
                      <div
                        style={{
                          background: "#FFFFFF",
                          color: "#16110F",
                          borderRadius: "16px",
                          padding: "14px 10px",
                          fontWeight: "700",
                          fontSize: "13px",
                        }}
                      >
                        <div style={{ fontSize: "22px" }}>{"🕯️"}</div>
                        {"Hommage"}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
          <div
            className="g s3comment7"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gap: "70px",
              alignItems: "center",
              marginTop: "100px",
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
              <div className="phone" style={{ width: "270px", height: "560px" }}>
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
                    <div style={{ fontSize: "18px", fontWeight: "800" }}>{"Ma page"}</div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "10px 12px",
                        marginTop: "10px",
                      }}
                    >
                      <div style={{ color: "#8A807B", fontSize: "11px", fontWeight: "700" }}>
                        {"Les noms"}
                      </div>
                      <b>{"Aya & Konan"}</b>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "10px 12px",
                        marginTop: "10px",
                      }}
                    >
                      <div style={{ color: "#8A807B", fontSize: "11px", fontWeight: "700" }}>
                        {"La date"}
                      </div>
                      <b>{"Samedi 14 février 2027"}</b>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "10px 12px",
                        marginTop: "10px",
                      }}
                    >
                      <div style={{ color: "#8A807B", fontSize: "11px", fontWeight: "700" }}>
                        {"Le lieu"}
                      </div>
                      <b>{"Hôtel Ivoire, Cocody"}</b>
                    </div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                      <div
                        className="ph ph-mariage"
                        style={{
                          flex: "1",
                          height: "70px",
                          borderRadius: "12px",
                          backgroundColor: "#C9A27A",
                        }}
                      ></div>
                      <div
                        className="ph ph-dot"
                        style={{
                          flex: "1",
                          height: "70px",
                          borderRadius: "12px",
                          backgroundColor: "#8A6F55",
                        }}
                      ></div>
                      <div
                        style={{
                          flex: "1",
                          height: "70px",
                          borderRadius: "12px",
                          border: "1.5px dashed #CFC6C0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#8A807B",
                          fontSize: "20px",
                        }}
                      >
                        {"+"}
                      </div>
                    </div>
                    <div
                      style={{
                        marginTop: "12px",
                        color: "#16794F",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"✓ Enregistré · aperçu à jour"}
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
            <div className="s3m">
              <div className="row" style={{ gap: "12px" }}>
                <span
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "999px",
                    background: "#16110F",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "19px",
                  }}
                >
                  {"2"}
                </span>
                <span className="eb" style={{ color: "#8A807B" }}>
                  <span data-jump="etape2">{"Étape 2"}</span>
                </span>
              </div>
              <h2 className="h2" style={{ marginTop: "18px", fontSize: "30px" }}>
                {"Personnalisez votre page"}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Ajoutez vos noms, la date, les lieux, le programme et vos photos. Le rendu s'affiche en direct, tout est enregistré au fil de l'eau."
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
                  {"Programme en plusieurs temps"}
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
                  {"Photos, couleurs, musique et sections"}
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
                  {"Liste de cadeaux et livre d'or"}
                </span>
              </div>
            </div>
            <div className="s3d">
              <div className="row" style={{ gap: "12px" }}>
                <span
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "999px",
                    background: "#16110F",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "19px",
                  }}
                >
                  {"2"}
                </span>
                <span className="eb" style={{ color: "#8A807B" }}>
                  <span data-jump="etape2">{"Étape 2"}</span>
                </span>
              </div>
              <h2 className="h2" style={{ marginTop: "18px", fontSize: "42px" }}>
                {"Personnalisez votre page"}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Ajoutez vos noms, la date, les lieux, le programme et vos photos. Le rendu s'affiche en direct, tout est enregistré au fil de l'eau."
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
                  {"Programme en plusieurs temps"}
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
                  {"Photos, couleurs, musique et sections"}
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
                  {"Liste de cadeaux et livre d'or"}
                </span>
              </div>
            </div>
            <div
              className="s3m"
              style={{
                background: "#EFE8E1",
                borderRadius: "36px",
                height: "440px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "250px", height: "500px" }}>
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
                    <div style={{ fontSize: "18px", fontWeight: "800" }}>{"Ma page"}</div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "10px 12px",
                        marginTop: "10px",
                      }}
                    >
                      <div style={{ color: "#8A807B", fontSize: "11px", fontWeight: "700" }}>
                        {"Les noms"}
                      </div>
                      <b>{"Aya & Konan"}</b>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "10px 12px",
                        marginTop: "10px",
                      }}
                    >
                      <div style={{ color: "#8A807B", fontSize: "11px", fontWeight: "700" }}>
                        {"La date"}
                      </div>
                      <b>{"Samedi 14 février 2027"}</b>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "10px 12px",
                        marginTop: "10px",
                      }}
                    >
                      <div style={{ color: "#8A807B", fontSize: "11px", fontWeight: "700" }}>
                        {"Le lieu"}
                      </div>
                      <b>{"Hôtel Ivoire, Cocody"}</b>
                    </div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                      <div
                        className="ph ph-mariage"
                        style={{
                          flex: "1",
                          height: "70px",
                          borderRadius: "12px",
                          backgroundColor: "#C9A27A",
                        }}
                      ></div>
                      <div
                        className="ph ph-dot"
                        style={{
                          flex: "1",
                          height: "70px",
                          borderRadius: "12px",
                          backgroundColor: "#8A6F55",
                        }}
                      ></div>
                      <div
                        style={{
                          flex: "1",
                          height: "70px",
                          borderRadius: "12px",
                          border: "1.5px dashed #CFC6C0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#8A807B",
                          fontSize: "20px",
                        }}
                      >
                        {"+"}
                      </div>
                    </div>
                    <div
                      style={{
                        marginTop: "12px",
                        color: "#16794F",
                        fontWeight: "700",
                        fontSize: "12px",
                      }}
                    >
                      {"✓ Enregistré · aperçu à jour"}
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
          <div
            className="g s3comment8"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gap: "70px",
              alignItems: "center",
              marginTop: "100px",
            }}
          >
            <div>
              <div className="row" style={{ gap: "12px" }}>
                <span
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "999px",
                    background: "#16110F",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "19px",
                  }}
                >
                  {"3"}
                </span>
                <span className="eb" style={{ color: "#8A807B" }}>
                  <span data-jump="etape3">{"Étape 3"}</span>
                </span>
              </div>
              <h2 className="h2 s3comment9" style={{ marginTop: "18px", fontSize: "42px" }}>
                {"Publiez en Standard ou Premium"}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Quand tout vous plaît, choisissez votre formule et payez une seule fois. Votre page est en ligne aussitôt."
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
                  {"Un seul paiement, aucun abonnement"}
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
                  {"Un proche peut payer pour vous"}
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
                  {"Premium plus tard : vous payez la différence"}
                </span>
              </div>
            </div>
            <div
              className="s3comment10"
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
              <div className="phone s3comment11" style={{ width: "270px", height: "560px" }}>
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
                    <div style={{ fontSize: "18px", fontWeight: "800" }}>
                      {"Choisissez votre offre"}
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        border: "2px solid #16110F",
                        borderRadius: "16px",
                        padding: "12px",
                        marginTop: "12px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <b>{"Premium"}</b>
                        <b>
                          {P.mariagePremium}
                          {" F"}
                        </b>
                      </div>
                      <div style={{ color: "#8A807B", fontSize: "11px" }}>
                        {"En ligne 12 mois · livre d'or · plan de table"}
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        border: "2px solid #EEE8E3",
                        borderRadius: "16px",
                        padding: "12px",
                        marginTop: "8px",
                        opacity: ".8",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <b>{"Standard"}</b>
                        <b>
                          {P.mariageStandard}
                          {" F"}
                        </b>
                      </div>
                      <div style={{ color: "#8A807B", fontSize: "11px" }}>
                        {"En ligne 3 semaines"}
                      </div>
                    </div>
                    <div
                      style={{
                        marginTop: "14px",
                        height: "44px",
                        borderRadius: "999px",
                        background: "#16110F",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                      }}
                    >
                      {"Payer et publier ma page"}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "6px",
                        justifyContent: "center",
                        marginTop: "10px",
                      }}
                    >
                      <span
                        style={{
                          background: "#1DC8F2",
                          color: "#FFFFFF",
                          borderRadius: "8px",
                          padding: "3px 8px",
                          fontSize: "10.5px",
                          fontWeight: "700",
                        }}
                      >
                        {"Wave"}
                      </span>
                      <span
                        style={{
                          background: "#FF7900",
                          color: "#FFFFFF",
                          borderRadius: "8px",
                          padding: "3px 8px",
                          fontSize: "10.5px",
                          fontWeight: "700",
                        }}
                      >
                        {"Orange Money"}
                      </span>
                      <span
                        style={{
                          background: "#FFFFFF",
                          borderRadius: "8px",
                          padding: "3px 8px",
                          fontSize: "10.5px",
                          fontWeight: "700",
                        }}
                      >
                        {"Carte"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
          </div>
          <div
            className="g s3comment12"
            style={{
              gridTemplateColumns: "1fr 1fr",
              gap: "70px",
              alignItems: "center",
              marginTop: "100px",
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
              <div className="phone" style={{ width: "270px", height: "560px" }}>
                <div className="in">
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "#F6F3EF",
                      padding: "56px 16px 0",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#8A807B",
                        fontWeight: "700",
                        letterSpacing: ".08em",
                      }}
                    >
                      {"DANS 53 JOURS"}
                    </div>
                    <div style={{ fontSize: "20px", fontWeight: "800", letterSpacing: "-.02em" }}>
                      {"Aya & Konan"}
                    </div>
                    <div
                      style={{
                        background: "#16110F",
                        color: "#FFFFFF",
                        borderRadius: "20px",
                        padding: "16px",
                        marginTop: "12px",
                      }}
                    >
                      <div style={{ fontSize: "11px", color: "#A39A95" }}>
                        {"Présents confirmés"}
                      </div>
                      <div style={{ fontSize: "36px", fontWeight: "800", lineHeight: "1.1" }}>
                        {"181 "}
                        <span style={{ fontSize: "14px", color: "#A39A95", fontWeight: "600" }}>
                          {"/ 250"}
                        </span>
                      </div>
                      <div
                        style={{
                          height: "8px",
                          borderRadius: "8px",
                          background: "#2E2724",
                          marginTop: "8px",
                          overflow: "hidden",
                          display: "flex",
                        }}
                      >
                        <i style={{ width: "72%", background: "#E82050" }}></i>
                        <i style={{ width: "14%", background: "#6B625E" }}></i>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "12px",
                          marginTop: "8px",
                          fontSize: "10.5px",
                          color: "#CFC7C2",
                        }}
                      >
                        <span>{"● Présents 181"}</span>
                        <span>{"● Attente 34"}</span>
                        <span>{"● Absents 15"}</span>
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "20px",
                        padding: "4px 12px",
                        marginTop: "10px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "9px 0",
                          borderTop: "1px solid #F1ECE8",
                        }}
                      >
                        <div
                          className="av"
                          style={{
                            background: "#16110F",
                            width: "30px",
                            height: "30px",
                            fontSize: "11px",
                          }}
                        >
                          {"AK"}
                        </div>
                        <div style={{ flex: "1", fontSize: "12.5px" }}>
                          <b>{"Awa Koné"}</b>
                          <div style={{ color: "#8A807B", fontSize: "11px" }}>
                            {"2 pers. · +225 07 •• 21"}
                          </div>
                        </div>
                        <span
                          className="pill"
                          style={{
                            height: "22px",
                            fontSize: "10.5px",
                            background: "#E3F4EC",
                            color: "#16794F",
                          }}
                        >
                          {"Présente"}
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "9px 0",
                          borderTop: "1px solid #F1ECE8",
                        }}
                      >
                        <div
                          className="av"
                          style={{
                            background: "#4A423E",
                            width: "30px",
                            height: "30px",
                            fontSize: "11px",
                          }}
                        >
                          {"SB"}
                        </div>
                        <div style={{ flex: "1", fontSize: "12.5px" }}>
                          <b>{"Serge Bamba"}</b>
                          <div style={{ color: "#8A807B", fontSize: "11px" }}>{"1 pers."}</div>
                        </div>
                        <span
                          className="pill"
                          style={{
                            height: "22px",
                            fontSize: "10.5px",
                            background: "#E3F4EC",
                            color: "#16794F",
                          }}
                        >
                          {"Présent"}
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "9px 0",
                          borderTop: "1px solid #F1ECE8",
                        }}
                      >
                        <div
                          className="av"
                          style={{
                            background: "#E82050",
                            width: "30px",
                            height: "30px",
                            fontSize: "11px",
                          }}
                        >
                          {"MT"}
                        </div>
                        <div style={{ flex: "1", fontSize: "12.5px" }}>
                          <b>{"Mariam Touré"}</b>
                          <div style={{ color: "#8A807B", fontSize: "11px" }}>{"4 pers."}</div>
                        </div>
                        <span
                          className="pill"
                          style={{
                            height: "22px",
                            fontSize: "10.5px",
                            background: "#FDF1DA",
                            color: "#9A6512",
                          }}
                        >
                          {"En attente"}
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "9px 0",
                          borderTop: "1px solid #F1ECE8",
                        }}
                      >
                        <div
                          className="av"
                          style={{
                            background: "#CFC6C0",
                            width: "30px",
                            height: "30px",
                            fontSize: "11px",
                          }}
                        >
                          {"JD"}
                        </div>
                        <div style={{ flex: "1", fontSize: "12.5px" }}>
                          <b>{"Jean Diallo"}</b>
                          <div style={{ color: "#8A807B", fontSize: "11px" }}>{"—"}</div>
                        </div>
                        <span
                          className="pill"
                          style={{
                            height: "22px",
                            fontSize: "10.5px",
                            background: "#F1ECE8",
                            color: "#6B625E",
                          }}
                        >
                          {"Absent"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="notch"></div>
              </div>
            </div>
            <div className="s3m">
              <div className="row" style={{ gap: "12px" }}>
                <span
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "999px",
                    background: "#16110F",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "19px",
                  }}
                >
                  {"4"}
                </span>
                <span className="eb" style={{ color: "#8A807B" }}>
                  <span data-jump="etape4">{"Étape 4"}</span>
                </span>
              </div>
              <h2 className="h2" style={{ marginTop: "18px", fontSize: "30px" }}>
                {"Partagez et suivez les réponses"}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Envoyez le lien sur WhatsApp. Vos invités répondent avec leur nom et leur numéro, chaque réponse arrive dans votre tableau de bord."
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
                  {"Message WhatsApp prêt à envoyer"}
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
                  {"Qui vient, avec combien de personnes"}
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
                  {"Rappel et QR d'accueil envoyés aux invités"}
                </span>
              </div>
            </div>
            <div className="s3d">
              <div className="row" style={{ gap: "12px" }}>
                <span
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "999px",
                    background: "#16110F",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "19px",
                  }}
                >
                  {"4"}
                </span>
                <span className="eb" style={{ color: "#8A807B" }}>
                  <span data-jump="etape4">{"Étape 4"}</span>
                </span>
              </div>
              <h2 className="h2" style={{ marginTop: "18px", fontSize: "42px" }}>
                {"Partagez et suivez les réponses"}
              </h2>
              <p className="lead" style={{ margin: "16px 0 0" }}>
                {
                  "Envoyez le lien sur WhatsApp. Vos invités répondent avec leur nom et leur numéro, chaque réponse arrive dans votre tableau de bord."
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
                  {"Message WhatsApp prêt à envoyer"}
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
                  {"Qui vient, avec combien de personnes"}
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
                  {"Rappel et QR d'accueil envoyés aux invités"}
                </span>
              </div>
            </div>
            <div
              className="s3m"
              style={{
                background: "#EFE8E1",
                borderRadius: "36px",
                height: "440px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <div className="phone" style={{ width: "250px", height: "500px" }}>
                <div className="in">
                  <div
                    style={{
                      position: "absolute",
                      inset: "0",
                      background: "#F6F3EF",
                      padding: "56px 16px 0",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#8A807B",
                        fontWeight: "700",
                        letterSpacing: ".08em",
                      }}
                    >
                      {"DANS 53 JOURS"}
                    </div>
                    <div style={{ fontSize: "20px", fontWeight: "800", letterSpacing: "-.02em" }}>
                      {"Aya & Konan"}
                    </div>
                    <div
                      style={{
                        background: "#16110F",
                        color: "#FFFFFF",
                        borderRadius: "20px",
                        padding: "16px",
                        marginTop: "12px",
                      }}
                    >
                      <div style={{ fontSize: "11px", color: "#A39A95" }}>
                        {"Présents confirmés"}
                      </div>
                      <div style={{ fontSize: "36px", fontWeight: "800", lineHeight: "1.1" }}>
                        {"181 "}
                        <span style={{ fontSize: "14px", color: "#A39A95", fontWeight: "600" }}>
                          {"/ 250"}
                        </span>
                      </div>
                      <div
                        style={{
                          height: "8px",
                          borderRadius: "8px",
                          background: "#2E2724",
                          marginTop: "8px",
                          overflow: "hidden",
                          display: "flex",
                        }}
                      >
                        <i style={{ width: "72%", background: "#E82050" }}></i>
                        <i style={{ width: "14%", background: "#6B625E" }}></i>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "12px",
                          marginTop: "8px",
                          fontSize: "10.5px",
                          color: "#CFC7C2",
                        }}
                      >
                        <span>{"● Présents 181"}</span>
                        <span>{"● Attente 34"}</span>
                        <span>{"● Absents 15"}</span>
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "20px",
                        padding: "4px 12px",
                        marginTop: "10px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "9px 0",
                          borderTop: "1px solid #F1ECE8",
                        }}
                      >
                        <div
                          className="av"
                          style={{
                            background: "#16110F",
                            width: "30px",
                            height: "30px",
                            fontSize: "11px",
                          }}
                        >
                          {"AK"}
                        </div>
                        <div style={{ flex: "1", fontSize: "12.5px" }}>
                          <b>{"Awa Koné"}</b>
                          <div style={{ color: "#8A807B", fontSize: "11px" }}>
                            {"2 pers. · +225 07 •• 21"}
                          </div>
                        </div>
                        <span
                          className="pill"
                          style={{
                            height: "22px",
                            fontSize: "10.5px",
                            background: "#E3F4EC",
                            color: "#16794F",
                          }}
                        >
                          {"Présente"}
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "9px 0",
                          borderTop: "1px solid #F1ECE8",
                        }}
                      >
                        <div
                          className="av"
                          style={{
                            background: "#4A423E",
                            width: "30px",
                            height: "30px",
                            fontSize: "11px",
                          }}
                        >
                          {"SB"}
                        </div>
                        <div style={{ flex: "1", fontSize: "12.5px" }}>
                          <b>{"Serge Bamba"}</b>
                          <div style={{ color: "#8A807B", fontSize: "11px" }}>{"1 pers."}</div>
                        </div>
                        <span
                          className="pill"
                          style={{
                            height: "22px",
                            fontSize: "10.5px",
                            background: "#E3F4EC",
                            color: "#16794F",
                          }}
                        >
                          {"Présent"}
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "9px 0",
                          borderTop: "1px solid #F1ECE8",
                        }}
                      >
                        <div
                          className="av"
                          style={{
                            background: "#E82050",
                            width: "30px",
                            height: "30px",
                            fontSize: "11px",
                          }}
                        >
                          {"MT"}
                        </div>
                        <div style={{ flex: "1", fontSize: "12.5px" }}>
                          <b>{"Mariam Touré"}</b>
                          <div style={{ color: "#8A807B", fontSize: "11px" }}>{"4 pers."}</div>
                        </div>
                        <span
                          className="pill"
                          style={{
                            height: "22px",
                            fontSize: "10.5px",
                            background: "#FDF1DA",
                            color: "#9A6512",
                          }}
                        >
                          {"En attente"}
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "9px 0",
                          borderTop: "1px solid #F1ECE8",
                        }}
                      >
                        <div
                          className="av"
                          style={{
                            background: "#CFC6C0",
                            width: "30px",
                            height: "30px",
                            fontSize: "11px",
                          }}
                        >
                          {"JD"}
                        </div>
                        <div style={{ flex: "1", fontSize: "12.5px" }}>
                          <b>{"Jean Diallo"}</b>
                          <div style={{ color: "#8A807B", fontSize: "11px" }}>{"—"}</div>
                        </div>
                        <span
                          className="pill"
                          style={{
                            height: "22px",
                            fontSize: "10.5px",
                            background: "#F1ECE8",
                            color: "#6B625E",
                          }}
                        >
                          {"Absent"}
                        </span>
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
      <section className="s3comment13" style={{ paddingBottom: "100px" }}>
        <div className="wrap">
          <div className="g c3" style={{ gap: "16px" }}>
            <div className="card" style={{ padding: "30px", textAlign: "center" }}>
              <div
                style={{
                  fontSize: "48px",
                  fontWeight: "800",
                  letterSpacing: "-.03em",
                  color: "#16110F",
                }}
              >
                {"10 min"}
              </div>
              <div className="mut">{"pour créer et publier votre page"}</div>
            </div>
            <div className="card" style={{ padding: "30px", textAlign: "center" }}>
              <div
                style={{
                  fontSize: "48px",
                  fontWeight: "800",
                  letterSpacing: "-.03em",
                  color: "#E82050",
                }}
              >
                {"0"}
              </div>
              <div className="mut">{"application à installer pour vos invités"}</div>
            </div>
            <div className="card" style={{ padding: "30px", textAlign: "center" }}>
              <div
                style={{
                  fontSize: "48px",
                  fontWeight: "800",
                  letterSpacing: "-.03em",
                  color: "#16110F",
                }}
              >
                {"1 lien"}
              </div>
              <div className="mut">{"à partager pour tous vos invités"}</div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec dark">
        <div className="wrap">
          <div style={{ maxWidth: "760px" }}>
            <div className="eb">{"Et pour vos invités ?"}</div>
            <h2 className="h2" style={{ marginTop: "14px", color: "#FFFFFF" }}>
              {"Rien à installer. Rien à créer. Juste un lien."}
            </h2>
          </div>
          <div className="g c4 c1" style={{ marginTop: "40px", gap: "14px" }}>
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
                  <path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />
                </svg>
              </span>
              <h3 className="h3" style={{ marginTop: "16px" }}>
                {"Ils ouvrent le lien"}
              </h3>
              <p style={{ color: "#A39A95", margin: "8px 0 0" }}>
                {
                  "Depuis WhatsApp, l'invitation s'ouvre dans le navigateur, avec une belle vignette d'aperçu."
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
                  <path d="M5 12l5 5L20 7" />
                </svg>
              </span>
              <h3 className="h3" style={{ marginTop: "16px" }}>
                {"Ils répondent"}
              </h3>
              <p style={{ color: "#A39A95", margin: "8px 0 0" }}>
                {"Prénom, nom, téléphone, présence et nombre de personnes. C'est tout."}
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
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <path d="M14 14h3v3h-3zM18 18h3v3h-3z" />
                </svg>
              </span>
              <h3 className="h3" style={{ marginTop: "16px" }}>
                {"Ils trouvent leur table"}
              </h3>
              <p style={{ color: "#A39A95", margin: "8px 0 0" }}>
                {
                  "La veille, ils reçoivent leur QR d'accueil. Le jour J, ils le scannent et voient leur table."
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
                  <path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a3 3 0 0 0-3 3" />
                  <path d="M20 4v14h-6" />
                </svg>
              </span>
              <h3 className="h3" style={{ marginTop: "16px" }}>
                {"Ils vous écrivent"}
              </h3>
              <p style={{ color: "#A39A95", margin: "8px 0 0" }}>
                {"Un mot dans le livre d'or, avec une photo, que vous garderez."}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="g s3comment14" style={{ gridTemplateColumns: "1fr 1.6fr", gap: "40px" }}>
            <div style={{ maxWidth: "760px" }}>
              <div className="eb">{"Questions fréquentes"}</div>
              <h2 className="h2" style={{ marginTop: "14px" }}>
                {"Encore un doute ?"}
              </h2>
            </div>
            <div>
              <details open>
                <summary>{"Faut-il installer une application ?"}</summary>
                <p>
                  {
                    "Non. MonInvit fonctionne dans le navigateur. Vous pouvez l'ajouter à l'écran d'accueil de votre téléphone."
                  }
                </p>
              </details>
              <details>
                <summary>{"Mes invités doivent-ils créer un compte ?"}</summary>
                <p>{"Non. Ils ouvrent le lien et répondent directement."}</p>
              </details>
              <details>
                <summary>{"Puis-je modifier ma page après la publication ?"}</summary>
                <p>
                  {
                    "Oui, autant de fois que vous voulez. Vos invités voient toujours la dernière version, avec le même lien."
                  }
                </p>
              </details>
              <details>
                <summary>{"Qui peut m'aider si je bloque ?"}</summary>
                <p>{"Une vraie personne vous répond sur WhatsApp, 7 jours sur 7."}</p>
              </details>
            </div>
          </div>
        </div>
      </section>
      <section className="s3comment15" style={{ padding: "40px 0 110px" }}>
        <div className="wrap">
          <div
            className="dark s3comment16"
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
              {"Prête dans 10 minutes."}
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
              {"Commencez gratuitement. Vous publierez quand tout sera parfait."}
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
