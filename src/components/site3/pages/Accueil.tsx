// Accueil du site vitrine (maquette W01b). Les sections animées ou interactives
// vivent dans les composants Home* ; « Le problème », « Comment ça marche », la FAQ
// et l'appel final viennent de scripts/convert-site-page.mjs et sont retouchés ici.
/* eslint-disable */
import { Link } from "@tanstack/react-router";
import { HomeHero } from "@/components/site3/HomeHero";
import { HomeIncluded, HomeMoments, HomeTrust } from "@/components/site3/HomeBlocks";
import { HomeModels } from "@/components/site3/HomeModels";
import { HomePricing } from "@/components/site3/HomePricing";
import { HomeSolution } from "@/components/site3/HomeSolution";
import { HomeTestimonials } from "@/components/site3/HomeTestimonials";
import type { HomeTestimonial } from "@/components/site3/testimonials-data";
import type { CatalogueTheme } from "@/components/site3/ThemeCatalogue";
import { HowShot, HowWhatsApp } from "@/components/site3/HowShot";
import { WhatsAppPhone } from "@/components/site3/WhatsAppPhone";
import { whatsappSupportUrl } from "@/lib/support-contact";
import type { SitePrices } from "@/components/site3/prices";

export const AccueilCss =
  "@media (max-width:760px){.site3 .s3accueil79{grid-template-columns:1fr !important}.site3 .s3accueil80{padding:40px 0 64px !important}.site3 .s3accueil81{padding:44px 24px !important}}";

export function AccueilSections({
  P,
  T,
  themes,
}: {
  P: SitePrices;
  T: HomeTestimonial[];
  themes: CatalogueTheme[];
}) {
  return (
    <>
      <HomeHero />
      <HomeTrust />
      <HomeModels themes={themes} />
      <section className="sec dark">
        <div className="wrap">
          <div
            className="g s3d"
            style={{ gridTemplateColumns: "1fr 1.1fr", gap: "80px", alignItems: "center" }}
          >
            <WhatsAppPhone />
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
              <WhatsAppPhone />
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
      <HomeSolution />
      <HomeMoments P={P} />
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
              <HowShot
                src="/images/how-choisir.webp"
                alt="Écran « Que célébrez-vous ? » : le choix du type d'événement"
                from={0}
              />
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "52px",
                    height: "52px",
                    borderRadius: "999px",
                    background: "#E01E4C",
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
                  {"1 min"}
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
              <HowShot
                src="/images/how-personnaliser.webp"
                alt="L'éditeur : l'aperçu de la page et le réglage des couleurs"
                from={262}
              />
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
                  {"8 min"}
                </span>
              </div>
              <h3 className="h3" style={{ marginTop: "22px" }}>
                {"Personnalisez votre page"}
              </h3>
              <p className="mut" style={{ margin: "10px 0 0" }}>
                {"Noms, date, programme, lieux, photos. Le résultat s'affiche en direct."}
              </p>
            </div>
            <div className="card" style={{ padding: "30px" }}>
              <HowWhatsApp />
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
      <HomeIncluded />
      <HomePricing P={P} />
      <HomeTestimonials items={T} />
      <section className="sec">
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
                    "Ils ouvrent le lien, donnent leur prénom et leur nom, et indiquent combien ils seront. Le numéro de téléphone est facultatif. Vous voyez leur réponse aussitôt."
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
