import { Link } from "@tanstack/react-router";
import type { SitePrices } from "./prices";
import { SiteIcon, type SiteIconName } from "./SiteIcon";

/** Blocs fixes de l'accueil (maquette W01b) : assurances, événements, fonctions. */

const TRUST: { icon: SiteIconName; title: string; text: string }[] = [
  { icon: "phone", title: "Rien à installer", text: "Ni pour vous, ni pour vos invités" },
  { icon: "send", title: "Un seul lien", text: "WhatsApp, SMS, e-mail ou Facebook" },
  { icon: "people", title: "Réponses en direct", text: "Présence, nombre de personnes, numéro" },
  { icon: "shield", title: "Brouillon gratuit", text: "Vous payez seulement pour publier" },
];

/** Bande blanche posée à cheval entre le hero et les modèles. */
export function HomeTrust() {
  return (
    <div className="s3h-trust">
      <div className="wrap">
        <ul className="card">
          {TRUST.map((t) => (
            <li key={t.title} className="s3h-item">
              <span className="s3h-ic">
                <SiteIcon name={t.icon} size={20} />
              </span>
              <div>
                <b>{t.title}</b>
                <div className="mut">{t.text}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const MOMENTS: {
  title: string;
  text: string;
  ph: string;
  to: "/mariages" | "/evenements";
  /** Prix mariage, et carte deux fois plus large. */
  wedding?: boolean;
}[] = [
  {
    title: "Mariage",
    text: "Dot, civil, bénédiction, réception",
    ph: "ph-mariage",
    to: "/mariages",
    wedding: true,
  },
  { title: "Anniversaire", text: "Des 1 an aux 60 ans", ph: "ph-anniv", to: "/evenements" },
  { title: "Baptême", text: "Parrain, marraine, messe", ph: "ph-bapteme", to: "/evenements" },
  {
    title: "Entreprise et gala",
    text: "Séminaire, lancement, gala",
    ph: "ph-gala",
    to: "/evenements",
  },
  { title: "Inauguration", text: "Siège, boutique, maison", ph: "ph-ent", to: "/evenements" },
  {
    title: "Hommage",
    text: "Informer et rassembler les proches",
    ph: "ph-souvenir",
    to: "/evenements",
  },
  {
    title: "Autres célébrations",
    text: "Fiançailles, retraite, remise de diplôme",
    ph: "ph-autres",
    to: "/evenements",
  },
];

/** Mosaïque des événements : le mariage en grand, les six autres autour. */
export function HomeMoments({ P }: { P: SitePrices }) {
  return (
    <section className="sec s3h-sand">
      <div className="wrap">
        <div className="row stack s3h-head">
          <div>
            <div className="eb">{"Pour chaque moment"}</div>
            <h2 className="h2 s3h-moments-t">{"Une invitation pour chaque événement."}</h2>
          </div>
          <p className="lead" style={{ margin: 0 }}>
            {"Chaque famille a ses propres modèles et ses sections adaptées."}
          </p>
        </div>
        <div className="g c4 m2 s3h-moments">
          {MOMENTS.map((m) => (
            <Link key={m.title} to={m.to} className={`ph ${m.ph}${m.wedding ? " wide" : ""}`}>
              <span className="s3h-moment">
                <b>{m.title}</b>
                <span>{m.text}</span>
                <span className="pill">
                  {"Dès "}
                  {m.wedding ? P.mariageStandard : P.autreStandard}
                  {" F CFA"}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const EVERY: { icon: SiteIconName; label: string }[] = [
  { icon: "people", label: "Réponses en direct" },
  { icon: "send", label: "Partage WhatsApp" },
  { icon: "calendar", label: "Plusieurs cérémonies" },
  { icon: "pin", label: "Itinéraire en un geste" },
  { icon: "edit", label: "Modifiable à tout moment" },
  { icon: "heart", label: "Invités illimités" },
];
const PREMIUM: { icon: SiteIconName; title: string; text: string; dark?: boolean }[] = [
  {
    icon: "music",
    title: "Ouverture et musique",
    text: "Une enveloppe à ouvrir, votre chanson, et la page se dévoile.",
  },
  {
    icon: "book",
    title: "Livre d'or",
    text: "Vos invités vous laissent un mot. Vous le gardez pour toujours.",
  },
  {
    icon: "gift",
    title: "Liste de cadeaux",
    text: "Vos envies en une liste. Vos invités réservent pour éviter les doublons.",
  },
  {
    icon: "wallet",
    title: "Budget",
    text: "Vos dépenses par poste, ce qui est payé et ce qui reste. Fini les surprises avant le jour J.",
  },
  {
    icon: "list",
    title: "Planning",
    text: "Les tâches de l'organisation, mois par mois, avec échéances et responsables.",
  },
  {
    icon: "qr",
    title: "Plan de table et accueil QR",
    text: "Chacun trouve sa table en scannant un QR le jour J. Vous suivez les arrivées en direct.",
    dark: true,
  },
];

export function HomeIncluded() {
  return (
    <section className="sec s3h-sand">
      <div className="wrap">
        <div style={{ maxWidth: "760px" }}>
          <div className="eb">{"Tout est inclus"}</div>
          <h2 className="h2" style={{ marginTop: "14px" }}>
            {"Tout votre événement, au même endroit."}
          </h2>
        </div>
        <div className="card s3h-every">
          <h3>{"Dans toutes les offres"}</h3>
          <ul>
            {EVERY.map((e) => (
              <li key={e.label}>
                <span>
                  <SiteIcon name={e.icon} />
                </span>
                {e.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="g c3 m2 s3h-prem">
          {PREMIUM.map((f) => (
            <div key={f.title} className={f.dark ? "card s3h-feat dark" : "card s3h-feat"}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="s3h-ic">
                  <SiteIcon name={f.icon} size={20} />
                </span>
                <span className="pill s3h-gold">{"Premium"}</span>
              </div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
