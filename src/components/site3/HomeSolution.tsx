import * as React from "react";
import { Link } from "@tanstack/react-router";
import { SiteIcon, type SiteIconName } from "./SiteIcon";
import { SolutionPhone } from "./SolutionPhone";

/**
 * Accueil, « La solution » (maquette W01b) : trois onglets, chacun avec deux
 * vrais écrans dans les téléphones graphite. Les trois panneaux sont dans la
 * page dès le premier affichage, pour les moteurs de recherche.
 */
type Shot = { src: string; alt: string; bar?: string; ink?: string };
const TABS: {
  key: string;
  icon: SiteIconName;
  tab: string;
  title: string;
  text: string;
  points: string[];
  cta: { to: "/modeles" | "/creer"; label: string; main: boolean };
  shots: [Shot, Shot];
}[] = [
  {
    key: "invitation",
    icon: "mail",
    tab: "Invitation",
    title: "Une invitation qui vous ressemble.",
    text: "Choisissez un modèle, changez les noms, les photos et les couleurs. Le résultat s'affiche à mesure que vous écrivez.",
    points: [
      "Des thèmes pour chaque cérémonie",
      "Programme en plusieurs cérémonies",
      "Aperçu soigné dans WhatsApp",
    ],
    cta: { to: "/modeles", label: "Voir les modèles", main: false },
    shots: [
      { src: "/images/how-personnaliser.webp", alt: "Éditeur : le choix des couleurs de la page" },
      { src: "/images/mar-programme.webp", alt: "Programme d'un mariage en plusieurs cérémonies" },
    ],
  },
  {
    key: "confirmations",
    icon: "people",
    tab: "Confirmations",
    title: "Sachez enfin qui vient.",
    text: "L'invité ouvre le lien, donne son nom et son numéro, et c'est noté. Vous avez le nombre exact de présents, sans relire les groupes.",
    points: [
      "Nom, prénom et téléphone",
      "Nombre de personnes et cérémonies",
      "Message de relance prêt pour WhatsApp",
    ],
    cta: { to: "/creer", label: "Créer mon invitation", main: true },
    shots: [
      { src: "/images/solution-rsvp.webp", alt: "Formulaire de réponse d'un invité" },
      { src: "/images/how-suivre.webp", alt: "Liste des invités et de leurs réponses" },
    ],
  },
  {
    key: "organisation",
    icon: "calendar",
    tab: "Organisation",
    title: "Préparez votre événement en privé.",
    text: "Avec Premium, utilisez le budget, le planning et le plan de table avant même la publication. Vous ne repayez pas pour publier.",
    points: [
      "Budget et suivi des dépenses",
      "Planning et échéances",
      "Plan de table et accueil QR le jour J",
    ],
    cta: { to: "/creer", label: "Préparer mon événement", main: true },
    shots: [
      { src: "/images/solution-organisation.webp", alt: "Page Organisation de l'organisateur" },
      { src: "/images/mar-table.webp", alt: "Accueil QR : l'invité trouve sa table" },
    ],
  },
];

const EXTRAS: { icon: SiteIconName; title: string; text: string }[] = [
  {
    icon: "calendar",
    title: "Plusieurs cérémonies",
    text: "Dot, mairie, bénédiction : chaque moment, son heure et son lieu.",
  },
  { icon: "pin", title: "Itinéraire en un geste", text: "L'adresse s'ouvre dans Google Maps." },
  {
    icon: "edit",
    title: "Modifiable à tout moment",
    text: "La salle change ? La page se met à jour pour tous, avec le même lien.",
  },
];

export function HomeSolution() {
  const [on, setOn] = React.useState(0);
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = TABS.length - 1;
    const to =
      e.key === "ArrowRight"
        ? (on + 1) % TABS.length
        : e.key === "ArrowLeft"
          ? (on + last) % TABS.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (to === null) return;
    e.preventDefault();
    setOn(to);
    refs.current[to]?.focus();
  };

  return (
    <section className="sec">
      <div className="wrap">
        <div className="s3st-head">
          <div>
            <div className="eb">{"La solution"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Une seule page remplace tout ça."}
            </h2>
          </div>
          <p className="lead" style={{ margin: 0 }}>
            {
              "Fini les réponses dispersées dans les groupes, les cartes papier et les appels pour retrouver le lieu. Vos invités ont tout au même endroit."
            }
          </p>
        </div>
        <div className="s3st-tabs" role="tablist" aria-label="Ce que fait MonInvit">
          {TABS.map((t, n) => (
            <button
              key={t.key}
              ref={(el) => {
                refs.current[n] = el;
              }}
              type="button"
              role="tab"
              id={`s3st-tab-${t.key}`}
              aria-controls={`s3st-${t.key}`}
              aria-selected={n === on}
              tabIndex={n === on ? 0 : -1}
              className={n === on ? "chip on" : "chip"}
              onClick={() => setOn(n)}
              onKeyDown={onKeyDown}
            >
              <SiteIcon name={t.icon} size={17} />
              {t.tab}
            </button>
          ))}
        </div>
        <div className="card s3st-card">
          {TABS.map((t, n) => (
            <div
              key={t.key}
              role="tabpanel"
              id={`s3st-${t.key}`}
              aria-labelledby={`s3st-tab-${t.key}`}
              hidden={n !== on}
              className="s3st-panel"
            >
              <div className="s3st-copy">
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                <ul>
                  {t.points.map((p) => (
                    <li key={p}>
                      <SiteIcon name="check" stroke={2.4} />
                      {p}
                    </li>
                  ))}
                </ul>
                <Link to={t.cta.to} className={t.cta.main ? "btn b-acc" : "btn b-ink"}>
                  {t.cta.label}
                </Link>
              </div>
              <div className="s3st-stage">
                {t.shots.map((s) => (
                  <span key={s.src} className="s3st-phone">
                    <SolutionPhone {...s} />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="g c3 s3st-extras">
          {EXTRAS.map((x) => (
            <div key={x.title} className="s3h-item">
              <span className="s3h-ic">
                <SiteIcon name={x.icon} size={20} />
              </span>
              <div>
                <b>{x.title}</b>
                <div className="mut">{x.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
