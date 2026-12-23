// Généré par scripts/convert-site-page.mjs depuis les maquettes du site vitrine V3.
// Les retouches à la main sont possibles, mais une nouvelle conversion les écrase.
/* eslint-disable */
import { Link } from "@tanstack/react-router";
import { HeroTypes } from "@/components/site3/HeroTypes";
import { HeroMarquee } from "@/components/site3/HeroMarquee";
import { whatsappSupportUrl } from "@/lib/support-contact";
import type { SitePrices } from "@/components/site3/prices";

export const AccueilCss =
  "@media (max-width:760px){.site3 .s3accueil1{padding:20px 0 40px !important}.site3 .s3accueil2{grid-template-columns:1fr !important}.site3 .s3accueil3{white-space:normal !important;height:auto !important;padding:6px 12px !important;font-size:12px !important}.site3 .s3accueil4{justify-content:center !important}.site3 .s3accueil5{justify-content:center !important}.site3 .s3accueil6{margin-top:20px !important}.site3 .s3accueil7{left:0 !important;height:420px !important;bottom:unset !important}.site3 .s3accueil8{left:50% !important;margin-left:-120px !important;top:70px !important}.site3 .s3accueil9{width:240px !important;height:500px !important}.site3 .s3accueil10{right:0 !important;top:0 !important}.site3 .s3accueil11{left:0 !important;bottom:120px !important;right:unset !important}.site3 .s3accueil12{right:0 !important;bottom:30px !important;left:unset !important}.site3 .s3accueil13{font-size:22px !important}.site3 .s3accueil14{height:220px !important}.site3 .s3accueil15{height:220px !important}.site3 .s3accueil16{height:220px !important}.site3 .s3accueil17{gap:12px !important}.site3 .s3accueil18{height:200px !important}.site3 .s3accueil19{left:14px !important;right:14px !important;bottom:14px !important}.site3 .s3accueil20{font-size:17px !important}.site3 .s3accueil21{height:24px !important;font-size:11.5px !important}.site3 .s3accueil22{font-size:12.5px !important}.site3 .s3accueil23{height:200px !important}.site3 .s3accueil24{left:14px !important;right:14px !important;bottom:14px !important}.site3 .s3accueil25{font-size:17px !important}.site3 .s3accueil26{height:24px !important;font-size:11.5px !important}.site3 .s3accueil27{font-size:12.5px !important}.site3 .s3accueil28{height:200px !important}.site3 .s3accueil29{left:14px !important;right:14px !important;bottom:14px !important}.site3 .s3accueil30{font-size:17px !important}.site3 .s3accueil31{height:24px !important;font-size:11.5px !important}.site3 .s3accueil32{font-size:12.5px !important}.site3 .s3accueil33{height:200px !important}.site3 .s3accueil34{left:14px !important;right:14px !important;bottom:14px !important}.site3 .s3accueil35{font-size:17px !important}.site3 .s3accueil36{height:24px !important;font-size:11.5px !important}.site3 .s3accueil37{font-size:12.5px !important}.site3 .s3accueil38{height:200px !important}.site3 .s3accueil39{left:14px !important;right:14px !important;bottom:14px !important}.site3 .s3accueil40{font-size:17px !important}.site3 .s3accueil41{height:24px !important;font-size:11.5px !important}.site3 .s3accueil42{font-size:12.5px !important}.site3 .s3accueil43{height:200px !important}.site3 .s3accueil44{left:14px !important;right:14px !important;bottom:14px !important}.site3 .s3accueil45{font-size:17px !important}.site3 .s3accueil46{height:24px !important;font-size:11.5px !important}.site3 .s3accueil47{font-size:12.5px !important}.site3 .s3accueil48{gap:10px !important}.site3 .s3accueil49{padding:18px !important;grid-column:unset !important}.site3 .s3accueil50{margin-top:12px !important;font-size:16px !important}.site3 .s3accueil51{font-size:13px !important;line-height:1.45 !important}.site3 .s3accueil52{padding:18px !important}.site3 .s3accueil53{margin-top:12px !important;font-size:16px !important}.site3 .s3accueil54{font-size:13px !important;line-height:1.45 !important}.site3 .s3accueil55{padding:18px !important}.site3 .s3accueil56{margin-top:12px !important;font-size:16px !important}.site3 .s3accueil57{font-size:13px !important;line-height:1.45 !important}.site3 .s3accueil58{padding:18px !important}.site3 .s3accueil59{margin-top:12px !important;font-size:16px !important}.site3 .s3accueil60{font-size:13px !important;line-height:1.45 !important}.site3 .s3accueil61{padding:18px !important}.site3 .s3accueil62{margin-top:12px !important;font-size:16px !important}.site3 .s3accueil63{font-size:13px !important;line-height:1.45 !important}.site3 .s3accueil64{padding:18px !important}.site3 .s3accueil65{margin-top:12px !important;font-size:16px !important}.site3 .s3accueil66{font-size:13px !important;line-height:1.45 !important}.site3 .s3accueil67{padding:18px !important}.site3 .s3accueil68{margin-top:12px !important;font-size:16px !important}.site3 .s3accueil69{font-size:13px !important;line-height:1.45 !important}.site3 .s3accueil70{padding:18px !important}.site3 .s3accueil71{margin-top:12px !important;font-size:16px !important}.site3 .s3accueil72{font-size:13px !important;line-height:1.45 !important}.site3 .s3accueil73{padding:18px !important}.site3 .s3accueil74{margin-top:12px !important;font-size:16px !important}.site3 .s3accueil75{font-size:13px !important;line-height:1.45 !important}.site3 .s3accueil76{padding:18px !important;grid-column:unset !important}.site3 .s3accueil77{margin-top:12px !important;font-size:16px !important}.site3 .s3accueil78{font-size:13px !important;line-height:1.45 !important}.site3 .s3accueil79{grid-template-columns:1fr !important}.site3 .s3accueil80{padding:40px 0 64px !important}.site3 .s3accueil81{padding:44px 24px !important}}";

export function AccueilSections({ P }: { P: SitePrices }) {
  return (
    <>
      <section className="s3accueil1" style={{ padding: "40px 0 90px" }}>
        <div className="wrap">
          <div
            className="g s3accueil2"
            style={{ gridTemplateColumns: "1fr 1.05fr", gap: "40px", alignItems: "center" }}
          >
            <div className="mcenter">
              <HeroTypes />
              <h1 className="h1" style={{ marginTop: "22px" }}>
                {"Invitez en un lien."}
                <br />
                <span style={{ color: "#E82050" }}>{"Sachez enfin qui vient."}</span>
              </h1>
              <p className="lead" style={{ margin: "22px 0 0", maxWidth: "520px" }}>
                {
                  "Une page d'invitation élégante, envoyée sur WhatsApp. Vos invités répondent en un geste, avec leur nom et leur numéro, et vous suivez tout en direct."
                }
              </p>
              <div className="row stack" style={{ marginTop: "32px", gap: "12px" }}>
                <Link to="/bienvenue" className="btn b-acc">
                  {"Créer mon invitation gratuitement"}
                </Link>
                <Link to="/modeles" className="btn b-line">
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
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  {"Voir les modèles"}
                </Link>
              </div>
              <div
                className="row s3accueil4"
                style={{
                  marginTop: "26px",
                  gap: "18px",
                  flexWrap: "wrap",
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#4A423E",
                }}
              >
                <span className="row" style={{ gap: "6px" }}>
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
                  {"Création gratuite"}
                </span>
                <span className="row" style={{ gap: "6px" }}>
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
                  {"Paiement unique"}
                </span>
                <span className="row" style={{ gap: "6px" }}>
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
                  {"Wave, Orange Money, carte"}
                </span>
              </div>
              <div className="row s3accueil5" style={{ marginTop: "28px", gap: "12px" }}>
                <div className="row" style={{ gap: "0" }}>
                  <div
                    className="av"
                    style={{
                      background: "#16110F",
                      border: "3px solid #F6F3EF",
                      marginLeft: "0px",
                    }}
                  >
                    {"A"}
                  </div>
                  <div
                    className="av"
                    style={{
                      background: "#E82050",
                      border: "3px solid #F6F3EF",
                      marginLeft: "-10px",
                    }}
                  >
                    {"K"}
                  </div>
                  <div
                    className="av"
                    style={{
                      background: "#C9A27A",
                      border: "3px solid #F6F3EF",
                      marginLeft: "-10px",
                    }}
                  >
                    {"F"}
                  </div>
                  <div
                    className="av"
                    style={{
                      background: "#4A423E",
                      border: "3px solid #F6F3EF",
                      marginLeft: "-10px",
                    }}
                  >
                    {"M"}
                  </div>
                </div>
                <div style={{ fontSize: "14px" }}>
                  <b>{"Plus de 210 organisateurs"}</b>
                  <div className="mut" style={{ fontSize: "13px" }}>
                    {"ont déjà invité avec MonInvit"}
                  </div>
                </div>
              </div>
            </div>
            <div className="s3accueil6" style={{ position: "relative", height: "640px" }}>
              <div
                className="ph ph-mariage s3accueil7"
                style={{
                  position: "absolute",
                  left: "60px",
                  right: "0",
                  top: "0",
                  bottom: "60px",
                  borderRadius: "36px",
                }}
              ></div>
              <div className="s3accueil8" style={{ position: "absolute", left: "0", top: "90px" }}>
                <div className="phone s3accueil9" style={{ width: "270px", height: "560px" }}>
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
              <div className="float s3accueil10" style={{ right: "-6px", top: "40px" }}>
                <div className="av" style={{ background: "#16110F" }}>
                  {"AK"}
                </div>
                <div>
                  <b>{"Awa a confirmé"}</b>
                  <div className="mut" style={{ fontSize: "12px" }}>
                    {"2 personnes · il y a 2 min"}
                  </div>
                </div>
                <span className="ck">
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
              </div>
              <div className="float s3accueil11" style={{ right: "30px", bottom: "110px" }}>
                <div>
                  <div className="mut" style={{ fontSize: "12px", fontWeight: "600" }}>
                    {"Présents confirmés"}
                  </div>
                  <div style={{ fontSize: "26px", fontWeight: "800", lineHeight: "1.1" }}>
                    {"181 "}
                    <span className="mut" style={{ fontSize: "13px", fontWeight: "600" }}>
                      {"/ 250"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="float s3accueil12" style={{ left: "330px", bottom: "20px" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#25A35A" aria-hidden="true">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2z" />
                </svg>
                <div>
                  <b>{"Envoyée sur WhatsApp"}</b>
                  <div className="mut" style={{ fontSize: "12px" }}>
                    {"6 groupes · 248 invités"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <HeroMarquee />
      <section className="sec dark">
        <div className="wrap">
          <div
            className="g s3d"
            style={{ gridTemplateColumns: "1fr 1.1fr", gap: "80px", alignItems: "center" }}
          >
            <div
              style={{
                background: "#E9DFD3",
                borderRadius: "28px",
                overflow: "hidden",
                maxWidth: "420px",
              }}
            >
              <div
                className="row"
                style={{ background: "#16110F", color: "#FFFFFF", padding: "14px 18px" }}
              >
                <div className="av" style={{ background: "#E82050" }}>
                  {"💍"}
                </div>
                <div>
                  <b style={{ fontSize: "14.5px" }}>{"Mariage Aya & Konan"}</b>
                  <div style={{ fontSize: "12px", color: "#A39A95" }}>{"248 participants"}</div>
                </div>
                <span
                  className="pill"
                  style={{ marginLeft: "auto", background: "#E82050", color: "#FFFFFF" }}
                >
                  {"327"}
                </span>
              </div>
              <div
                style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "8px" }}
              >
                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: "4px 16px 16px 16px",
                    padding: "8px 12px",
                    maxWidth: "85%",
                    color: "#16110F",
                    fontSize: "13.5px",
                  }}
                >
                  <b style={{ color: "#E82050", fontSize: "12px" }}>{"Tante Aminata"}</b>
                  <div>
                    {"C'est où exactement la salle ?? "}
                    <span style={{ fontSize: "10.5px", color: "#8A807B", marginLeft: "6px" }}>
                      {"09:12"}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: "4px 16px 16px 16px",
                    padding: "8px 12px",
                    maxWidth: "85%",
                    color: "#16110F",
                    fontSize: "13.5px",
                  }}
                >
                  <b style={{ color: "#E82050", fontSize: "12px" }}>{"Serge"}</b>
                  <div>
                    {"On commence à quelle heure samedi ? "}
                    <span style={{ fontSize: "10.5px", color: "#8A807B", marginLeft: "6px" }}>
                      {"09:14"}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: "4px 16px 16px 16px",
                    padding: "8px 12px",
                    maxWidth: "85%",
                    color: "#16110F",
                    fontSize: "13.5px",
                  }}
                >
                  <b style={{ color: "#E82050", fontSize: "12px" }}>{"Cousine Bintou"}</b>
                  <div>
                    {"Je peux venir avec mon mari et les enfants ? "}
                    <span style={{ fontSize: "10.5px", color: "#8A807B", marginLeft: "6px" }}>
                      {"09:15"}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: "4px 16px 16px 16px",
                    padding: "8px 12px",
                    maxWidth: "85%",
                    color: "#16110F",
                    fontSize: "13.5px",
                  }}
                >
                  <b style={{ color: "#E82050", fontSize: "12px" }}>{"Tante Aminata"}</b>
                  <div>
                    {"Il y a un dress code ? "}
                    <span style={{ fontSize: "10.5px", color: "#8A807B", marginLeft: "6px" }}>
                      {"09:22"}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: "4px 16px 16px 16px",
                    padding: "8px 12px",
                    maxWidth: "85%",
                    color: "#16110F",
                    fontSize: "13.5px",
                  }}
                >
                  <b style={{ color: "#E82050", fontSize: "12px" }}>{"Marc"}</b>
                  <div>
                    {"Attendez, vous avez changé de salle ?! 😱 "}
                    <span style={{ fontSize: "10.5px", color: "#8A807B", marginLeft: "6px" }}>
                      {"09:40"}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    alignSelf: "flex-end",
                    background: "#DCF8C6",
                    borderRadius: "16px 4px 16px 16px",
                    padding: "8px 12px",
                    fontSize: "13.5px",
                    color: "#16110F",
                  }}
                >
                  {"Je vous renvoie tout ce soir 🙏 "}
                  <span style={{ fontSize: "10.5px", color: "#6B8E5A" }}>{"09:41 ✓✓"}</span>
                </div>
              </div>
            </div>
            <div>
              <div style={{ maxWidth: "760px" }}>
                <div className="eb">{"Le problème"}</div>
                <h2 className="h2" style={{ marginTop: "14px", color: "#FFFFFF" }}>
                  {"Organiser un événement, c'est 300 messages par jour."}
                </h2>
                <p className="lead" style={{ margin: "18px 0 0", color: "#CFC7C2" }}>
                  {
                    "Vous voulez juste réunir les gens que vous aimez. Mais avant la fête, il y a tout ça."
                  }
                </p>
              </div>
              <div className="g c2" style={{ marginTop: "30px", gap: "12px" }}>
                <div style={{ background: "#221C19", borderRadius: "22px", padding: "20px" }}>
                  <b style={{ fontSize: "17px" }}>{"Les cartes papier coûtent cher"}</b>
                  <div style={{ color: "#A39A95", fontSize: "14.5px", marginTop: "6px" }}>
                    {"Impression, distribution, retards… et elles ne disent jamais qui vient."}
                  </div>
                </div>
                <div style={{ background: "#221C19", borderRadius: "22px", padding: "20px" }}>
                  <b style={{ fontSize: "17px" }}>{"Les réponses se perdent"}</b>
                  <div style={{ color: "#A39A95", fontSize: "14.5px", marginTop: "6px" }}>
                    {
                      "Entre les groupes, les vocaux et les « vu », impossible de tenir une liste fiable."
                    }
                  </div>
                </div>
                <div style={{ background: "#221C19", borderRadius: "22px", padding: "20px" }}>
                  <b style={{ fontSize: "17px" }}>{"« On sera combien ? »"}</b>
                  <div style={{ color: "#A39A95", fontSize: "14.5px", marginTop: "6px" }}>
                    {"Le traiteur attend un chiffre ferme. Vous estimez au hasard."}
                  </div>
                </div>
                <div style={{ background: "#221C19", borderRadius: "22px", padding: "20px" }}>
                  <b style={{ fontSize: "17px" }}>{"Un changement = 200 messages"}</b>
                  <div style={{ color: "#A39A95", fontSize: "14.5px", marginTop: "6px" }}>
                    {"L'heure ou la salle change ? Il faut prévenir tout le monde, un par un."}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className="g s3m"
            style={{ gridTemplateColumns: "1fr", gap: "40px", alignItems: "center" }}
          >
            <div>
              <div style={{ maxWidth: "760px" }}>
                <div className="eb">{"Le problème"}</div>
                <h2 className="h2" style={{ marginTop: "14px", color: "#FFFFFF" }}>
                  {"Organiser un événement, c'est 300 messages par jour."}
                </h2>
                <p className="lead" style={{ margin: "18px 0 0", color: "#CFC7C2" }}>
                  {
                    "Vous voulez juste réunir les gens que vous aimez. Mais avant la fête, il y a tout ça."
                  }
                </p>
              </div>
              <div
                style={{
                  background: "#E9DFD3",
                  borderRadius: "28px",
                  overflow: "hidden",
                  maxWidth: "420px",
                  margin: "30px auto 0",
                }}
              >
                <div
                  className="row"
                  style={{ background: "#16110F", color: "#FFFFFF", padding: "14px 18px" }}
                >
                  <div className="av" style={{ background: "#E82050" }}>
                    {"💍"}
                  </div>
                  <div>
                    <b style={{ fontSize: "14.5px" }}>{"Mariage Aya & Konan"}</b>
                    <div style={{ fontSize: "12px", color: "#A39A95" }}>{"248 participants"}</div>
                  </div>
                  <span
                    className="pill"
                    style={{ marginLeft: "auto", background: "#E82050", color: "#FFFFFF" }}
                  >
                    {"327"}
                  </span>
                </div>
                <div
                  style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "8px" }}
                >
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: "4px 16px 16px 16px",
                      padding: "8px 12px",
                      maxWidth: "85%",
                      color: "#16110F",
                      fontSize: "13.5px",
                    }}
                  >
                    <b style={{ color: "#E82050", fontSize: "12px" }}>{"Tante Aminata"}</b>
                    <div>
                      {"C'est où exactement la salle ?? "}
                      <span style={{ fontSize: "10.5px", color: "#8A807B", marginLeft: "6px" }}>
                        {"09:12"}
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: "4px 16px 16px 16px",
                      padding: "8px 12px",
                      maxWidth: "85%",
                      color: "#16110F",
                      fontSize: "13.5px",
                    }}
                  >
                    <b style={{ color: "#E82050", fontSize: "12px" }}>{"Serge"}</b>
                    <div>
                      {"On commence à quelle heure samedi ? "}
                      <span style={{ fontSize: "10.5px", color: "#8A807B", marginLeft: "6px" }}>
                        {"09:14"}
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: "4px 16px 16px 16px",
                      padding: "8px 12px",
                      maxWidth: "85%",
                      color: "#16110F",
                      fontSize: "13.5px",
                    }}
                  >
                    <b style={{ color: "#E82050", fontSize: "12px" }}>{"Cousine Bintou"}</b>
                    <div>
                      {"Je peux venir avec mon mari et les enfants ? "}
                      <span style={{ fontSize: "10.5px", color: "#8A807B", marginLeft: "6px" }}>
                        {"09:15"}
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: "4px 16px 16px 16px",
                      padding: "8px 12px",
                      maxWidth: "85%",
                      color: "#16110F",
                      fontSize: "13.5px",
                    }}
                  >
                    <b style={{ color: "#E82050", fontSize: "12px" }}>{"Tante Aminata"}</b>
                    <div>
                      {"Il y a un dress code ? "}
                      <span style={{ fontSize: "10.5px", color: "#8A807B", marginLeft: "6px" }}>
                        {"09:22"}
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: "4px 16px 16px 16px",
                      padding: "8px 12px",
                      maxWidth: "85%",
                      color: "#16110F",
                      fontSize: "13.5px",
                    }}
                  >
                    <b style={{ color: "#E82050", fontSize: "12px" }}>{"Marc"}</b>
                    <div>
                      {"Attendez, vous avez changé de salle ?! 😱 "}
                      <span style={{ fontSize: "10.5px", color: "#8A807B", marginLeft: "6px" }}>
                        {"09:40"}
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      alignSelf: "flex-end",
                      background: "#DCF8C6",
                      borderRadius: "16px 4px 16px 16px",
                      padding: "8px 12px",
                      fontSize: "13.5px",
                      color: "#16110F",
                    }}
                  >
                    {"Je vous renvoie tout ce soir 🙏 "}
                    <span style={{ fontSize: "10.5px", color: "#6B8E5A" }}>{"09:41 ✓✓"}</span>
                  </div>
                </div>
              </div>
              <div className="g c2" style={{ marginTop: "30px", gap: "12px" }}>
                <div style={{ background: "#221C19", borderRadius: "22px", padding: "20px" }}>
                  <b style={{ fontSize: "17px" }}>{"Les cartes papier coûtent cher"}</b>
                  <div style={{ color: "#A39A95", fontSize: "14.5px", marginTop: "6px" }}>
                    {"Impression, distribution, retards… et elles ne disent jamais qui vient."}
                  </div>
                </div>
                <div style={{ background: "#221C19", borderRadius: "22px", padding: "20px" }}>
                  <b style={{ fontSize: "17px" }}>{"Les réponses se perdent"}</b>
                  <div style={{ color: "#A39A95", fontSize: "14.5px", marginTop: "6px" }}>
                    {
                      "Entre les groupes, les vocaux et les « vu », impossible de tenir une liste fiable."
                    }
                  </div>
                </div>
                <div style={{ background: "#221C19", borderRadius: "22px", padding: "20px" }}>
                  <b style={{ fontSize: "17px" }}>{"« On sera combien ? »"}</b>
                  <div style={{ color: "#A39A95", fontSize: "14.5px", marginTop: "6px" }}>
                    {"Le traiteur attend un chiffre ferme. Vous estimez au hasard."}
                  </div>
                </div>
                <div style={{ background: "#221C19", borderRadius: "22px", padding: "20px" }}>
                  <b style={{ fontSize: "17px" }}>{"Un changement = 200 messages"}</b>
                  <div style={{ color: "#A39A95", fontSize: "14.5px", marginTop: "6px" }}>
                    {"L'heure ou la salle change ? Il faut prévenir tout le monde, un par un."}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div style={{ textAlign: "center", margin: "0 auto", maxWidth: "760px" }}>
            <div className="eb">{"La solution"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Une seule page remplace tout ça."}
            </h2>
            <p className="lead" style={{ margin: "18px 0 0" }}>
              {
                "Votre invitation, votre programme, l'itinéraire et les réponses de vos invités, réunis dans un lien que vous partagez où vous voulez."
              }
            </p>
          </div>
          <div className="g c3" style={{ marginTop: "56px" }}>
            <div
              className="card"
              style={{
                padding: "28px 24px 0",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <h3 className="h3">{"Une page à votre image"}</h3>
              <p className="mut" style={{ margin: "10px 0 26px" }}>
                {
                  "Plus de 80 modèles pensés pour nos cérémonies : dot, mairie, bénédiction, anniversaire, gala, hommage. Photos, musique, couleurs."
                }
              </p>
              <div
                className="s3accueil14"
                style={{ marginTop: "auto", height: "300px", overflow: "hidden" }}
              >
                <div
                  className="phone"
                  style={{ width: "220px", height: "420px", margin: "0 auto" }}
                >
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
              className="card"
              style={{
                padding: "28px 24px 0",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <h3 className="h3">{"Ils répondent en un geste"}</h3>
              <p className="mut" style={{ margin: "10px 0 26px" }}>
                {
                  "Rien à installer. L'invité ouvre le lien depuis WhatsApp, donne son nom et son numéro, confirme, et c'est noté."
                }
              </p>
              <div
                className="s3accueil15"
                style={{ marginTop: "auto", height: "300px", overflow: "hidden" }}
              >
                <div
                  className="phone"
                  style={{ width: "220px", height: "420px", margin: "0 auto" }}
                >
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
              className="card"
              style={{
                padding: "28px 24px 0",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <h3 className="h3">{"Vous suivez tout en direct"}</h3>
              <p className="mut" style={{ margin: "10px 0 26px" }}>
                {
                  "Le nombre exact de présents, la liste pour le traiteur, et une mise à jour que tout le monde voit dès que vous changez un détail."
                }
              </p>
              <div
                className="s3accueil16"
                style={{ marginTop: "auto", height: "300px", overflow: "hidden" }}
              >
                <div
                  className="phone"
                  style={{ width: "220px", height: "420px", margin: "0 auto" }}
                >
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
        </div>
      </section>
      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="wrap">
          <div
            className="row stack"
            style={{ justifyContent: "space-between", alignItems: "flex-end", gap: "20px" }}
          >
            <div style={{ maxWidth: "760px" }}>
              <div className="eb">{"Pour chaque moment"}</div>
              <h2 className="h2" style={{ marginTop: "14px" }}>
                {"Une invitation pour chaque fête."}
              </h2>
            </div>
            <Link to="/evenements" className="btn b-line">
              {"Tous les événements"}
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
          <div className="g c3 m2 s3accueil17" style={{ marginTop: "44px", gap: "20px" }}>
            <Link
              to="/mariages"
              className="ph ph-mariage s3accueil18"
              style={{
                position: "relative",
                borderRadius: "28px",
                overflow: "hidden",
                height: "340px",
                display: "block",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "0",
                  background: "linear-gradient(180deg,rgba(22,17,15,0) 35%,rgba(22,17,15,.85))",
                }}
              ></div>
              <div
                className="s3accueil19"
                style={{
                  position: "absolute",
                  left: "22px",
                  right: "22px",
                  bottom: "20px",
                  color: "#FFFFFF",
                }}
              >
                <div
                  className="row"
                  style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "6px" }}
                >
                  <b className="s3accueil20" style={{ fontSize: "22px", letterSpacing: "-.02em" }}>
                    {"Mariage"}
                  </b>
                  <span
                    className="pill s3accueil21"
                    style={{ background: "rgba(255,255,255,.18)", color: "#FFFFFF" }}
                  >
                    {"dès "}
                    {P.mariageStandard}
                    {" F"}
                  </span>
                </div>
                <div
                  className="s3accueil22"
                  style={{ fontSize: "14px", color: "#E6DFDA", marginTop: "4px" }}
                >
                  {"Dot, civil, bénédiction, réception"}
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="ph ph-anniv s3accueil23"
              style={{
                position: "relative",
                borderRadius: "28px",
                overflow: "hidden",
                height: "340px",
                display: "block",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "0",
                  background: "linear-gradient(180deg,rgba(22,17,15,0) 35%,rgba(22,17,15,.85))",
                }}
              ></div>
              <div
                className="s3accueil24"
                style={{
                  position: "absolute",
                  left: "22px",
                  right: "22px",
                  bottom: "20px",
                  color: "#FFFFFF",
                }}
              >
                <div
                  className="row"
                  style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "6px" }}
                >
                  <b className="s3accueil25" style={{ fontSize: "22px", letterSpacing: "-.02em" }}>
                    {"Anniversaire"}
                  </b>
                  <span
                    className="pill s3accueil26"
                    style={{ background: "rgba(255,255,255,.18)", color: "#FFFFFF" }}
                  >
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                </div>
                <div
                  className="s3accueil27"
                  style={{ fontSize: "14px", color: "#E6DFDA", marginTop: "4px" }}
                >
                  {"Des 1 an aux 60 ans"}
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="ph ph-bapteme s3accueil28"
              style={{
                position: "relative",
                borderRadius: "28px",
                overflow: "hidden",
                height: "340px",
                display: "block",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "0",
                  background: "linear-gradient(180deg,rgba(22,17,15,0) 35%,rgba(22,17,15,.85))",
                }}
              ></div>
              <div
                className="s3accueil29"
                style={{
                  position: "absolute",
                  left: "22px",
                  right: "22px",
                  bottom: "20px",
                  color: "#FFFFFF",
                }}
              >
                <div
                  className="row"
                  style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "6px" }}
                >
                  <b className="s3accueil30" style={{ fontSize: "22px", letterSpacing: "-.02em" }}>
                    {"Baptême"}
                  </b>
                  <span
                    className="pill s3accueil31"
                    style={{ background: "rgba(255,255,255,.18)", color: "#FFFFFF" }}
                  >
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                </div>
                <div
                  className="s3accueil32"
                  style={{ fontSize: "14px", color: "#E6DFDA", marginTop: "4px" }}
                >
                  {"Parrain, marraine, messe"}
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="ph ph-gala s3accueil33"
              style={{
                position: "relative",
                borderRadius: "28px",
                overflow: "hidden",
                height: "340px",
                display: "block",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "0",
                  background: "linear-gradient(180deg,rgba(22,17,15,0) 35%,rgba(22,17,15,.85))",
                }}
              ></div>
              <div
                className="s3accueil34"
                style={{
                  position: "absolute",
                  left: "22px",
                  right: "22px",
                  bottom: "20px",
                  color: "#FFFFFF",
                }}
              >
                <div
                  className="row"
                  style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "6px" }}
                >
                  <b className="s3accueil35" style={{ fontSize: "22px", letterSpacing: "-.02em" }}>
                    {"Entreprise et gala"}
                  </b>
                  <span
                    className="pill s3accueil36"
                    style={{ background: "rgba(255,255,255,.18)", color: "#FFFFFF" }}
                  >
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                </div>
                <div
                  className="s3accueil37"
                  style={{ fontSize: "14px", color: "#E6DFDA", marginTop: "4px" }}
                >
                  {"Séminaire, lancement, gala"}
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="ph ph-ent s3accueil38"
              style={{
                position: "relative",
                borderRadius: "28px",
                overflow: "hidden",
                height: "340px",
                display: "block",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "0",
                  background: "linear-gradient(180deg,rgba(22,17,15,0) 35%,rgba(22,17,15,.85))",
                }}
              ></div>
              <div
                className="s3accueil39"
                style={{
                  position: "absolute",
                  left: "22px",
                  right: "22px",
                  bottom: "20px",
                  color: "#FFFFFF",
                }}
              >
                <div
                  className="row"
                  style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "6px" }}
                >
                  <b className="s3accueil40" style={{ fontSize: "22px", letterSpacing: "-.02em" }}>
                    {"Inauguration"}
                  </b>
                  <span
                    className="pill s3accueil41"
                    style={{ background: "rgba(255,255,255,.18)", color: "#FFFFFF" }}
                  >
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                </div>
                <div
                  className="s3accueil42"
                  style={{ fontSize: "14px", color: "#E6DFDA", marginTop: "4px" }}
                >
                  {"Siège, boutique, maison"}
                </div>
              </div>
            </Link>
            <Link
              to="/evenements"
              className="ph s3accueil43"
              style={{
                background:
                  "radial-gradient(120% 90% at 18% 8%, #E82050 0%, #9C1840 42%, #16110F 100%)",
                position: "relative",
                borderRadius: "28px",
                overflow: "hidden",
                height: "340px",
                display: "block",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "0",
                  background: "linear-gradient(180deg,rgba(22,17,15,0) 35%,rgba(22,17,15,.85))",
                }}
              ></div>
              <div
                className="s3accueil44"
                style={{
                  position: "absolute",
                  left: "22px",
                  right: "22px",
                  bottom: "20px",
                  color: "#FFFFFF",
                }}
              >
                <div
                  className="row"
                  style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "6px" }}
                >
                  <b className="s3accueil45" style={{ fontSize: "22px", letterSpacing: "-.02em" }}>
                    {"Autres événements"}
                  </b>
                  <span
                    className="pill s3accueil46"
                    style={{ background: "rgba(255,255,255,.18)", color: "#FFFFFF" }}
                  >
                    {"dès "}
                    {P.autreStandard}
                    {" F"}
                  </span>
                </div>
                <div
                  className="s3accueil47"
                  style={{ fontSize: "14px", color: "#E6DFDA", marginTop: "4px" }}
                >
                  {"Fiançailles, communion, fête de famille…"}
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>
      <section className="sec dark" style={{ overflow: "hidden" }}>
        <div className="wrap">
          <div
            className="row stack"
            style={{ justifyContent: "space-between", alignItems: "flex-end", gap: "20px" }}
          >
            <div style={{ maxWidth: "760px" }}>
              <div className="eb">{"Les modèles"}</div>
              <h2 className="h2" style={{ marginTop: "14px", color: "#FFFFFF" }}>
                {"Trouvez la page qui vous ressemble."}
              </h2>
              <p className="lead" style={{ margin: "18px 0 0", color: "#CFC7C2" }}>
                {"Plus de 80 thèmes, créés pour nos cérémonies."}
              </p>
            </div>
            <Link to="/modeles" className="btn b-wh">
              {"Voir tous les modèles"}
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
            className="s3d"
            style={{ display: "flex", gap: "28px", marginTop: "56px", justifyContent: "center" }}
          >
            <div style={{ flex: "none", textAlign: "center" }}>
              <div className="phone" style={{ width: "230px", height: "470px" }}>
                <div className="in">
                  <div
                    className="ph ph-dot"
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
                      {"Inès & Junior"}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        letterSpacing: ".2em",
                        marginTop: "10px",
                        color: "#6B5A48",
                      }}
                    >
                      {"SAMEDI 20 MARS 2027 · ABIDJAN"}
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
              <b style={{ display: "block", marginTop: "16px" }}>{"Arche aquarelle"}</b>
              <span className="mut" style={{ fontSize: "13.5px" }}>
                {"Mariage"}
              </span>
            </div>
            <div style={{ flex: "none", textAlign: "center" }}>
              <div className="phone" style={{ width: "230px", height: "470px" }}>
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
              <b style={{ display: "block", marginTop: "16px" }}>{"Ruban rouge"}</b>
              <span className="mut" style={{ fontSize: "13.5px" }}>
                {"Anniversaire"}
              </span>
            </div>
            <div style={{ flex: "none", textAlign: "center" }}>
              <div className="phone" style={{ width: "230px", height: "470px" }}>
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
              <b style={{ display: "block", marginTop: "16px" }}>{"Étoile douce"}</b>
              <span className="mut" style={{ fontSize: "13.5px" }}>
                {"Baptême"}
              </span>
            </div>
            <div style={{ flex: "none", textAlign: "center" }}>
              <div className="phone" style={{ width: "230px", height: "470px" }}>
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
              <b style={{ display: "block", marginTop: "16px" }}>{"Nuit saphir"}</b>
              <span className="mut" style={{ fontSize: "13.5px" }}>
                {"Entreprise"}
              </span>
            </div>
            <div style={{ flex: "none", textAlign: "center" }}>
              <div className="phone" style={{ width: "230px", height: "470px" }}>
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
              <b style={{ display: "block", marginTop: "16px" }}>{"Flamme du souvenir"}</b>
              <span className="mut" style={{ fontSize: "13.5px" }}>
                {"Hommage"}
              </span>
            </div>
          </div>
          <div
            className="s3m"
            style={{
              display: "flex",
              gap: "16px",
              marginTop: "56px",
              overflow: "hidden",
              marginRight: "-20px",
            }}
          >
            <div style={{ flex: "none", textAlign: "center" }}>
              <div className="phone" style={{ width: "230px", height: "470px" }}>
                <div className="in">
                  <div
                    className="ph ph-dot"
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
                      {"Inès & Junior"}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        letterSpacing: ".2em",
                        marginTop: "10px",
                        color: "#6B5A48",
                      }}
                    >
                      {"SAMEDI 20 MARS 2027 · ABIDJAN"}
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
              <b style={{ display: "block", marginTop: "16px" }}>{"Arche aquarelle"}</b>
              <span className="mut" style={{ fontSize: "13.5px" }}>
                {"Mariage"}
              </span>
            </div>
            <div style={{ flex: "none", textAlign: "center" }}>
              <div className="phone" style={{ width: "230px", height: "470px" }}>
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
              <b style={{ display: "block", marginTop: "16px" }}>{"Ruban rouge"}</b>
              <span className="mut" style={{ fontSize: "13.5px" }}>
                {"Anniversaire"}
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div style={{ textAlign: "center", margin: "0 auto", maxWidth: "760px" }}>
            <div className="eb">{"Comment ça marche"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Prête avant le dîner."}
            </h2>
            <p className="lead" style={{ margin: "18px 0 0" }}>
              {"Pas besoin d'être graphiste. Vous remplissez, on met en page."}
            </p>
          </div>
          <div className="g c3" style={{ marginTop: "50px" }}>
            <div className="card" style={{ padding: "30px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "52px",
                    height: "52px",
                    borderRadius: "999px",
                    background: "#E82050",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "20px",
                  }}
                >
                  {"1"}
                </span>
                <span className="pill" style={{ background: "#F6F3EF", color: "#4A423E" }}>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  {"2 min"}
                </span>
              </div>
              <h3 className="h3" style={{ marginTop: "22px" }}>
                {"Choisissez votre événement"}
              </h3>
              <p className="mut" style={{ margin: "10px 0 0" }}>
                {
                  "Mariage, anniversaire, baptême, entreprise ou hommage, puis le modèle qui vous ressemble."
                }
              </p>
            </div>
            <div className="card" style={{ padding: "30px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "52px",
                    height: "52px",
                    borderRadius: "999px",
                    background: "#16110F",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "20px",
                  }}
                >
                  {"2"}
                </span>
                <span className="pill" style={{ background: "#F6F3EF", color: "#4A423E" }}>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  {"10 min"}
                </span>
              </div>
              <h3 className="h3" style={{ marginTop: "22px" }}>
                {"Personnalisez votre page"}
              </h3>
              <p className="mut" style={{ margin: "10px 0 0" }}>
                {"Noms, date, programme, lieux, photos, musique. Le résultat s'affiche en direct."}
              </p>
            </div>
            <div className="card" style={{ padding: "30px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "52px",
                    height: "52px",
                    borderRadius: "999px",
                    background: "#16110F",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "20px",
                  }}
                >
                  {"3"}
                </span>
                <span className="pill" style={{ background: "#F6F3EF", color: "#4A423E" }}>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  {"1 min"}
                </span>
              </div>
              <h3 className="h3" style={{ marginTop: "22px" }}>
                {"Publiez et partagez"}
              </h3>
              <p className="mut" style={{ margin: "10px 0 0" }}>
                {
                  "Vous payez une seule fois, puis vous envoyez le lien sur WhatsApp, Facebook ou par SMS."
                }
              </p>
            </div>
          </div>
          <div style={{ textAlign: "center", marginTop: "30px" }}>
            <Link to="/comment-ca-marche" className="btn b-line">
              {"Voir le détail"}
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
      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="wrap">
          <div style={{ maxWidth: "760px" }}>
            <div className="eb">{"Tout est inclus"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Tout votre événement, au même endroit."}
            </h2>
          </div>
          <div className="g c4 m2 s3accueil48" style={{ marginTop: "44px", gap: "20px" }}>
            <div className="card s3accueil49" style={{ padding: "26px", gridColumn: "span 2" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "46px",
                    height: "46px",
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
                    <circle cx="9" cy="8" r="3.5" />
                    <path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5" />
                    <circle cx="17" cy="9" r="2.6" />
                    <path d="M16.5 14.6c2.6.2 4.4 2 4.9 4.9" />
                  </svg>
                </span>
              </div>
              <h3 className="h3 s3accueil50" style={{ marginTop: "18px" }}>
                {"Les réponses en direct"}
              </h3>
              <p className="s3accueil51" style={{ margin: "8px 0 0", color: "#6B625E" }}>
                {
                  "Qui vient, avec combien de personnes, nom et numéro. Exportez la liste pour le traiteur."
                }
              </p>
            </div>
            <div className="card s3accueil52" style={{ padding: "26px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "46px",
                    height: "46px",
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
                    <path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />
                  </svg>
                </span>
              </div>
              <h3 className="h3 s3accueil53" style={{ marginTop: "18px" }}>
                {"Partagée sur WhatsApp"}
              </h3>
              <p className="s3accueil54" style={{ margin: "8px 0 0", color: "#6B625E" }}>
                {"Un aperçu soigné s'affiche dans vos groupes : photo, titre et date."}
              </p>
            </div>
            <div className="card s3accueil55" style={{ padding: "26px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "46px",
                    height: "46px",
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
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M3 10h18M8 3v4M16 3v4" />
                  </svg>
                </span>
              </div>
              <h3 className="h3 s3accueil56" style={{ marginTop: "18px" }}>
                {"Plusieurs cérémonies"}
              </h3>
              <p className="s3accueil57" style={{ margin: "8px 0 0", color: "#6B625E" }}>
                {"Dot, mairie, bénédiction, réception : un lieu et une heure par moment."}
              </p>
            </div>
            <div className="card s3accueil58" style={{ padding: "26px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "46px",
                    height: "46px",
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
                    <path d="M12 21s-7-6.3-7-11.5A7 7 0 0 1 19 9.5C19 14.7 12 21 12 21z" />
                    <circle cx="12" cy="9.5" r="2.5" />
                  </svg>
                </span>
              </div>
              <h3 className="h3 s3accueil59" style={{ marginTop: "18px" }}>
                {"Itinéraire en un geste"}
              </h3>
              <p className="s3accueil60" style={{ margin: "8px 0 0", color: "#6B625E" }}>
                {"Google Maps s'ouvre directement. Fini les appels « c'est où ? »."}
              </p>
            </div>
            <div className="card s3accueil61" style={{ padding: "26px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "46px",
                    height: "46px",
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
                    <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3.5-5-1.2C7 7 9.5 7 12 7zm0 0c1.5-3 5-3.5 5-1.2C17 7 14.5 7 12 7z" />
                  </svg>
                </span>
              </div>
              <h3 className="h3 s3accueil62" style={{ marginTop: "18px" }}>
                {"Liste de cadeaux"}
              </h3>
              <p className="s3accueil63" style={{ margin: "8px 0 0", color: "#6B625E" }}>
                {"Vos envies en une liste. Vos invités réservent pour éviter les doublons."}
              </p>
            </div>
            <div className="card s3accueil64" style={{ padding: "26px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "46px",
                    height: "46px",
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
                    <path d="M9 18V5l12-2v13" />
                    <circle cx="6" cy="18" r="3" />
                    <circle cx="18" cy="16" r="3" />
                  </svg>
                </span>
                <span className="pill" style={{ background: "#E82050", color: "#FFFFFF" }}>
                  {"Premium"}
                </span>
              </div>
              <h3 className="h3 s3accueil65" style={{ marginTop: "18px" }}>
                {"Ouverture et musique"}
              </h3>
              <p className="s3accueil66" style={{ margin: "8px 0 0", color: "#6B625E" }}>
                {"Une enveloppe à ouvrir, votre chanson, et la page se dévoile."}
              </p>
            </div>
            <div className="card s3accueil67" style={{ padding: "26px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "46px",
                    height: "46px",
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
                    <path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a3 3 0 0 0-3 3" />
                    <path d="M20 4v14h-6" />
                  </svg>
                </span>
                <span className="pill" style={{ background: "#E82050", color: "#FFFFFF" }}>
                  {"Premium"}
                </span>
              </div>
              <h3 className="h3 s3accueil68" style={{ marginTop: "18px" }}>
                {"Livre d'or"}
              </h3>
              <p className="s3accueil69" style={{ margin: "8px 0 0", color: "#6B625E" }}>
                {"Vos invités vous laissent un mot, avec une photo. Vous le gardez pour toujours."}
              </p>
            </div>
            <div className="card s3accueil70" style={{ padding: "26px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "46px",
                    height: "46px",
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
                    <rect x="3" y="6" width="18" height="14" rx="2" />
                    <path d="M3 10h18M16 15h2" />
                  </svg>
                </span>
                <span className="pill" style={{ background: "#E82050", color: "#FFFFFF" }}>
                  {"Premium"}
                </span>
              </div>
              <h3 className="h3 s3accueil71" style={{ marginTop: "18px" }}>
                {"Budget"}
              </h3>
              <p className="s3accueil72" style={{ margin: "8px 0 0", color: "#6B625E" }}>
                {
                  "Vos dépenses par poste, ce qui est payé et ce qui reste. Fini les surprises avant le jour J."
                }
              </p>
            </div>
            <div className="card s3accueil73" style={{ padding: "26px" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "46px",
                    height: "46px",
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
                    <path d="M6 3h9l4 4v14H6z" />
                    <path d="M14 3v5h5M9 13h7M9 17h5" />
                  </svg>
                </span>
                <span className="pill" style={{ background: "#E82050", color: "#FFFFFF" }}>
                  {"Premium"}
                </span>
              </div>
              <h3 className="h3 s3accueil74" style={{ marginTop: "18px" }}>
                {"Planning"}
              </h3>
              <p className="s3accueil75" style={{ margin: "8px 0 0", color: "#6B625E" }}>
                {"Les tâches de l'organisation, mois par mois, avec échéances et responsables."}
              </p>
            </div>
            <div
              className="card s3accueil76"
              style={{
                padding: "26px",
                gridColumn: "span 2",
                background: "#16110F",
                color: "#FFFFFF",
                borderColor: "#16110F",
              }}
            >
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "46px",
                    height: "46px",
                    borderRadius: "16px",
                    background: "#2A2421",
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
                <span className="pill" style={{ background: "#E82050", color: "#FFFFFF" }}>
                  {"Premium"}
                </span>
              </div>
              <h3 className="h3 s3accueil77" style={{ marginTop: "18px" }}>
                {"Plan de table et accueil QR"}
              </h3>
              <p className="s3accueil78" style={{ margin: "8px 0 0", color: "#CFC7C2" }}>
                {
                  "Chacun trouve sa table en scannant un QR le jour J. Vous suivez les arrivées en direct."
                }
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="sec" style={{ background: "#EFE8E1" }}>
        <div className="wrap">
          <div style={{ textAlign: "center", margin: "0 auto", maxWidth: "760px" }}>
            <div className="eb">{"Ils nous ont fait confiance"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Ce qu'en disent les organisatrices."}
            </h2>
          </div>
          <div className="g c3" style={{ marginTop: "50px" }}>
            <div
              className="card"
              style={{ padding: "30px", display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <div style={{ color: "#E82050" }}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
              </div>
              <p className="inv" style={{ margin: "0", fontSize: "24px", lineHeight: "1.3" }}>
                {
                  "« Toute la famille a confirmé depuis le groupe WhatsApp. Pour la première fois, on savait exactement combien de plats commander. »"
                }
              </p>
              <div className="row" style={{ marginTop: "auto" }}>
                <div
                  className="ph ph-mariage"
                  style={{ width: "44px", height: "44px", borderRadius: "999px" }}
                ></div>
                <div>
                  <b>{"Mariam & Ibrahim"}</b>
                  <div className="mut" style={{ fontSize: "13.5px" }}>
                    {"Mariage · Yopougon"}
                  </div>
                </div>
              </div>
            </div>
            <div
              className="card"
              style={{ padding: "30px", display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <div style={{ color: "#E82050" }}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
              </div>
              <p className="inv" style={{ margin: "0", fontSize: "24px", lineHeight: "1.3" }}>
                {"« Ma mère de 70 ans a répondu toute seule. C'était plus simple qu'un SMS. »"}
              </p>
              <div className="row" style={{ marginTop: "auto" }}>
                <div
                  className="ph ph-woman"
                  style={{ width: "44px", height: "44px", borderRadius: "999px" }}
                ></div>
                <div>
                  <b>{"Kady"}</b>
                  <div className="mut" style={{ fontSize: "13.5px" }}>
                    {"35 ans · Marcory"}
                  </div>
                </div>
              </div>
            </div>
            <div
              className="card"
              style={{ padding: "30px", display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <div style={{ color: "#E82050" }}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#E82050"
                  stroke="#E82050"
                  strokeWidth="0"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
              </div>
              <p className="inv" style={{ margin: "0", fontSize: "24px", lineHeight: "1.3" }}>
                {
                  "« On a changé de salle trois jours avant. Une modification, et tous les invités avaient la nouvelle adresse. »"
                }
              </p>
              <div className="row" style={{ marginTop: "auto" }}>
                <div
                  className="ph ph-man"
                  style={{ width: "44px", height: "44px", borderRadius: "999px" }}
                ></div>
                <div>
                  <b>{"Équipe RH, Kora Logistics"}</b>
                  <div className="mut" style={{ fontSize: "13.5px" }}>
                    {"Séminaire · Plateau"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div style={{ textAlign: "center", margin: "0 auto", maxWidth: "760px" }}>
            <div className="eb">{"Tarifs"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Un seul paiement. Zéro abonnement."}
            </h2>
            <p className="lead" style={{ margin: "18px 0 0" }}>
              {"Créez et prévisualisez gratuitement. Vous payez uniquement quand vous publiez."}
            </p>
          </div>
          <div
            className="g c2"
            style={{
              marginTop: "50px",
              maxWidth: "980px",
              marginLeft: "auto",
              marginRight: "auto",
            }}
          >
            <div className="card" style={{ padding: "34px" }}>
              <div className="eb" style={{ color: "#8A807B" }}>
                {"Mariage"}
              </div>
              <div
                className="row"
                style={{ gap: "22px", marginTop: "16px", alignItems: "flex-end" }}
              >
                <div>
                  <div className="mut" style={{ fontSize: "14px", fontWeight: "600" }}>
                    {"Standard"}
                  </div>
                  <div style={{ fontSize: "38px", fontWeight: "800", letterSpacing: "-.03em" }}>
                    {P.mariageStandard}
                    {" F"}
                  </div>
                </div>
                <div>
                  <div className="mut" style={{ fontSize: "14px", fontWeight: "600" }}>
                    {"Premium"}
                  </div>
                  <div
                    style={{
                      fontSize: "38px",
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
              <p className="mut" style={{ margin: "14px 0 22px" }}>
                {
                  "Plusieurs cérémonies, invités illimités. En Premium : plan de table, accueil QR, livre d'or, budget et planning."
                }
              </p>
              <Link to="/mariages" className="btn b-ink full">
                {"Créer mon mariage"}
              </Link>
            </div>
            <div className="card" style={{ padding: "34px" }}>
              <div className="eb" style={{ color: "#8A807B" }}>
                {"Anniversaire, baptême, entreprise, hommage…"}
              </div>
              <div
                className="row"
                style={{ gap: "22px", marginTop: "16px", alignItems: "flex-end" }}
              >
                <div>
                  <div className="mut" style={{ fontSize: "14px", fontWeight: "600" }}>
                    {"Standard"}
                  </div>
                  <div style={{ fontSize: "38px", fontWeight: "800", letterSpacing: "-.03em" }}>
                    {P.autreStandard}
                    {" F"}
                  </div>
                </div>
                <div>
                  <div className="mut" style={{ fontSize: "14px", fontWeight: "600" }}>
                    {"Premium"}
                  </div>
                  <div
                    style={{
                      fontSize: "38px",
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
              <p className="mut" style={{ margin: "14px 0 22px" }}>
                {
                  "La même simplicité pour toutes vos fêtes. Passez en Premium plus tard en payant la différence."
                }
              </p>
              <Link to="/evenements" className="btn b-line full">
                {"Choisir mon événement"}
              </Link>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: "26px" }}>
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
          <div style={{ textAlign: "center", marginTop: "16px" }}>
            <Link
              to="/tarifs"
              style={{ fontWeight: "700", textDecoration: "underline", textUnderlineOffset: "4px" }}
            >
              {"Comparer les offres en détail"}
            </Link>
          </div>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="wrap">
          <div className="g s3accueil79" style={{ gridTemplateColumns: "1fr 1.6fr", gap: "40px" }}>
            <div style={{ maxWidth: "760px" }}>
              <div className="eb">{"Questions fréquentes"}</div>
              <h2 className="h2" style={{ marginTop: "14px" }}>
                {"Vous vous demandez sûrement…"}
              </h2>
            </div>
            <div>
              <details open>
                <summary>{"Faut-il installer une application ?"}</summary>
                <p>
                  {
                    "Non, ni vous ni vos invités. MonInvit fonctionne dans le navigateur. Vous pouvez simplement l'ajouter à l'écran d'accueil de votre téléphone."
                  }
                </p>
              </details>
              <details>
                <summary>{"Puis-je commencer sans payer ?"}</summary>
                <p>
                  {
                    "Oui. Vous créez et personnalisez votre page gratuitement. Vous ne payez qu'au moment de la publier."
                  }
                </p>
              </details>
              <details>
                <summary>{"Comment mes invités répondent-ils ?"}</summary>
                <p>
                  {
                    "Ils ouvrent le lien, donnent leur prénom, leur nom et leur numéro, indiquent s'ils viennent et combien ils seront. Vous le voyez aussitôt."
                  }
                </p>
              </details>
              <details>
                <summary>{"Un proche peut-il payer pour moi ?"}</summary>
                <p>
                  {
                    "Oui. Envoyez-lui le lien de paiement sur WhatsApp : il règle avec Wave, Orange Money ou sa carte, et votre page est publiée."
                  }
                </p>
              </details>
              <details>
                <summary>{"Puis-je passer en Premium après la publication ?"}</summary>
                <p>
                  {
                    "Oui, à tout moment. Vous payez seulement la différence et votre lien ne change pas."
                  }
                </p>
              </details>
            </div>
          </div>
        </div>
      </section>
      <section className="s3accueil80" style={{ padding: "40px 0 110px" }}>
        <div className="wrap">
          <div
            className="dark s3accueil81"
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
