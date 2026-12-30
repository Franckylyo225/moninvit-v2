import { SITE_ORIGIN } from "@/lib/site-origin";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site3/SiteShell";
import { fetchSitePrices } from "@/components/site3/prices";

export const Route = createFileRoute("/evenements_/entreprise")({
  head: () => ({
    meta: [
      { title: "Invitation d'événement d'entreprise — MonInvit" },
      {
        name: "description",
        content:
          "Séminaire, lancement, gala, team-building : créez une page d'invitation professionnelle. Partagez sur WhatsApp, suivez les inscriptions en direct.",
      },
      { property: "og:title", content: "Invitation d'événement d'entreprise — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/evenements/entreprise` }],
  }),
  loader: () => fetchSitePrices(),
  component: EntreprisePage,
});

const FORMATS = [
  {
    title: "Séminaire",
    text: "Programme, intervenants, lieu : une page complète pour vos collaborateurs.",
  },
  {
    title: "Lancement de produit",
    text: "Présentez votre événement et suivez les inscriptions en temps réel.",
  },
  {
    title: "Gala et soirée",
    text: "Dress code, programme, accès : vos invités ont toutes les informations en un lien.",
  },
  {
    title: "Team-building",
    text: "Lieu, horaire, consignes pratiques. Vos équipes confirment en un geste.",
  },
  { title: "Conférence", text: "Agenda et intervenants sur une page claire et professionnelle." },
  {
    title: "Inauguration",
    text: "Boutique, bureau, restaurant : invitez vos contacts et suivez les confirmations.",
  },
];

const FEATURES: { title: string; text: string; premium?: boolean }[] = [
  {
    title: "Un agenda heure par heure",
    text: "Accueil, sessions, pauses, cocktail : chaque moment a son heure et son lieu.",
  },
  {
    title: "Les inscriptions en direct",
    text: "Qui vient, avec combien de personnes, nom et téléphone. Exportez la liste quand vous voulez.",
  },
  {
    title: "Un seul lien à partager",
    text: "Par WhatsApp, e-mail ou QR code. Rien à installer pour vos invités.",
  },
  {
    title: "Intervenants, partenaires et avantages",
    text: "Présentez vos intervenants, les logos de vos partenaires et les avantages réservés à vos invités.",
    premium: true,
  },
  {
    title: "Accueil par QR le jour J",
    text: "Chacun trouve sa table en scannant un QR, vous suivez les arrivées.",
    premium: true,
  },
  {
    title: "12 mois en ligne",
    text: "La page reste consultable après l'événement, le temps de partager le bilan.",
    premium: true,
  },
];

const FAQ = [
  {
    q: "Comment gérer un événement avec plusieurs temps forts ?",
    a: "Ajoutez autant de moments que nécessaire au programme : horaire, lieu, description. Vos invités voient tout sur une seule page.",
  },
  {
    q: "Combien ça coûte ?",
    a: "Vous créez gratuitement. Vous payez une seule fois au moment de publier, par Wave, Orange Money ou carte.",
  },
  {
    q: "Puis-je exporter la liste des inscrits ?",
    a: "Oui, depuis vos statistiques, avec le nom, le téléphone et le nombre de personnes de chaque inscrit.",
  },
  {
    q: "Mes invités doivent-ils créer un compte ?",
    a: "Non. Vos invités ouvrent le lien, lisent l'invitation et confirment leur présence. Pas de compte, pas d'application.",
  },
];

const CSS =
  "@media (max-width:760px){.site3 .s3ent-hero{padding:28px 0 48px !important}.site3 .s3ent-grid{grid-template-columns:1fr !important;gap:28px !important}.site3 .s3ent-ph{min-height:300px !important}.site3 .s3ent-cta{padding:44px 24px !important}.site3 .s3ent-faq{grid-template-columns:1fr !important;gap:16px !important}}";

function EntreprisePage() {
  const P = Route.useLoaderData();
  return (
    <SiteShell css={CSS}>
      <section className="s3ent-hero" style={{ padding: "60px 0 90px" }}>
        <div className="wrap">
          <div
            className="g s3ent-grid"
            style={{ gridTemplateColumns: "1.05fr 1fr", gap: "60px", alignItems: "center" }}
          >
            <div>
              <span className="eb">Entreprise et gala</span>
              <h1 className="h1" style={{ marginTop: "18px" }}>
                Vos événements pro, <span style={{ color: "#E82050" }}>en une page.</span>
              </h1>
              <p className="lead" style={{ margin: "22px 0 0", maxWidth: "560px" }}>
                Séminaire, lancement, gala, team-building : une page d'invitation professionnelle,
                partagée en un lien. Vous suivez les inscriptions en direct.
              </p>
              <div
                className="row stack"
                style={{ gap: "12px", marginTop: "30px", flexWrap: "wrap" }}
              >
                <Link to="/creer" search={{ type: "entreprise" }} className="btn b-acc">
                  Créer un événement d'entreprise
                </Link>
                <Link to="/tarifs" className="btn b-line">
                  Voir les tarifs
                </Link>
              </div>
              <p className="mut" style={{ margin: "18px 0 0", fontSize: "14.5px" }}>
                Dès {P.autreStandard} F · paiement unique à la publication
              </p>
            </div>
            <div
              className="ph ph-ent s3ent-ph"
              role="img"
              aria-label="Séminaire d'entreprise"
              style={{ minHeight: "520px", borderRadius: "32px", backgroundColor: "#1E2A44" }}
            />
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div style={{ maxWidth: "760px" }}>
            <div className="eb">Les formats</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              Quel événement organisez-vous ?
            </h2>
          </div>
          <div className="g c3" style={{ marginTop: "36px" }}>
            {FORMATS.map((f) => (
              <div key={f.title} className="card" style={{ padding: "26px" }}>
                <h3 className="h3">{f.title}</h3>
                <p className="mut" style={{ margin: "8px 0 0" }}>
                  {f.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec dark">
        <div className="wrap">
          <div style={{ maxWidth: "760px" }}>
            <div className="eb">Tout est inclus</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              Votre agenda, vos invités, votre accueil.
            </h2>
          </div>
          <div className="g c3" style={{ marginTop: "40px" }}>
            {FEATURES.map((f) => (
              <div
                key={f.title}
                style={{
                  background: "#221B18",
                  border: "1px solid #2E2622",
                  borderRadius: "28px",
                  padding: "28px",
                }}
              >
                {f.premium && (
                  <span
                    className="pill"
                    style={{
                      background: "rgba(198,161,91,.16)",
                      color: "#D9B878",
                      marginBottom: "14px",
                    }}
                  >
                    Premium
                  </span>
                )}
                <h3 className="h3">{f.title}</h3>
                <p style={{ margin: "8px 0 0", color: "#CFC7C2" }}>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div style={{ textAlign: "center", maxWidth: "720px", margin: "0 auto" }}>
            <div className="eb">Tarifs</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              Payé une seule fois, à la publication.
            </h2>
          </div>
          <div className="g c2" style={{ maxWidth: "820px", margin: "40px auto 0" }}>
            <div className="card" style={{ padding: "30px" }}>
              <b style={{ fontSize: "18px" }}>Standard</b>
              <div
                style={{
                  fontSize: "40px",
                  fontWeight: 800,
                  letterSpacing: "-.03em",
                  marginTop: "6px",
                }}
              >
                {P.autreStandard} F
              </div>
              <p className="mut" style={{ margin: "4px 0 0", fontSize: "14px" }}>
                En ligne jusqu'à 3 semaines après l'événement
              </p>
            </div>
            <div className="card dark" style={{ padding: "30px", borderColor: "#16110F" }}>
              <b style={{ fontSize: "18px" }}>Premium</b>
              <div
                style={{
                  fontSize: "40px",
                  fontWeight: 800,
                  letterSpacing: "-.03em",
                  marginTop: "6px",
                }}
              >
                {P.autrePremium} F
              </div>
              <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#A39A95" }}>
                En ligne 12 mois · intervenants, partenaires, accueil QR
              </p>
            </div>
          </div>
          <div style={{ textAlign: "center", marginTop: "26px" }}>
            <Link to="/tarifs" className="btn b-line sm">
              Comparer en détail
            </Link>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="g s3ent-faq" style={{ gridTemplateColumns: "1fr 1.6fr", gap: "40px" }}>
            <div>
              <div className="eb">Questions fréquentes</div>
              <h2 className="h2" style={{ marginTop: "14px" }}>
                Vos questions.
              </h2>
            </div>
            <div>
              {FAQ.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: "0 0 110px" }}>
        <div className="wrap">
          <div
            className="dark s3ent-cta"
            style={{ borderRadius: "36px", padding: "70px 40px", textAlign: "center" }}
          >
            <h2 className="h2" style={{ maxWidth: "640px", margin: "0 auto" }}>
              Votre prochain événement mérite mieux qu'un e-mail.
            </h2>
            <p style={{ color: "#CFC7C2", margin: "14px auto 0", maxWidth: "480px" }}>
              Créez votre page sans engagement. Vous payez au moment de publier.
            </p>
            <Link
              to="/creer"
              search={{ type: "entreprise" }}
              className="btn b-acc"
              style={{ marginTop: "28px" }}
            >
              Créer mon invitation
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
