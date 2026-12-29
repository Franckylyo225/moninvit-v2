import * as React from "react";
import { Link } from "@tanstack/react-router";
import type { SitePrices } from "./prices";
import { SiteIcon } from "./SiteIcon";

/**
 * Accueil, « Tarifs » (maquette W01b) : on choisit Mariage ou Autres événements,
 * puis on compare Standard et Premium côte à côte. Prix lus dans l'administration.
 */
const STANDARD = [
  "Page d'invitation personnalisée",
  "Confirmations avec nom et téléphone",
  "Invités illimités",
  "Programme en plusieurs cérémonies",
  "Itinéraire et partage WhatsApp",
];
const PREMIUM = [
  "Tout le Standard",
  "Thèmes et ouvertures Premium",
  "Livre d'or et liste de cadeaux",
  "Plan de table et accueil QR le jour J",
  "Budget et planning de l'organisation",
];
const PAY = [
  ["Wave", "#1DC8F2", "#16110F"],
  ["Orange Money", "#FF7900", "#16110F"],
  ["MTN MoMo", "#FFCB05", "#16110F"],
  ["Visa · Mastercard", "#FFFFFF", "#16110F"],
] as const;

function Points({ items }: { items: string[] }) {
  return (
    <ul className="s3pr-list">
      {items.map((t) => (
        <li key={t}>
          <span className="ck">
            <SiteIcon name="check" size={12} stroke={3} />
          </span>
          {t}
        </li>
      ))}
    </ul>
  );
}

export function HomePricing({ P }: { P: SitePrices }) {
  const [kind, setKind] = React.useState<"mariage" | "autres">("mariage");
  const wedding = kind === "mariage";
  const search = wedding ? { type: "mariage" } : {};

  return (
    <section className="sec">
      <div className="wrap">
        <div className="s3h-center">
          <div className="eb">{"Tarifs"}</div>
          <h2 className="h2" style={{ marginTop: "14px" }}>
            {"Un seul paiement. Zéro abonnement."}
          </h2>
          <p className="lead" style={{ margin: "18px 0 0" }}>
            {"Créez et prévisualisez gratuitement. Vous payez uniquement quand vous publiez."}
          </p>
        </div>
        <div className="s3pr-top">
          <div className="s3pr-switch" role="group" aria-label="Type d'événement">
            {(
              [
                ["mariage", "Mariage"],
                ["autres", "Autres événements"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                className={kind === k ? "on" : undefined}
                onClick={() => setKind(k)}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="mut" aria-live="polite">
            {wedding
              ? "Dot, civil, bénédiction, réception"
              : "Anniversaire, baptême, entreprise, gala, hommage"}
          </p>
        </div>
        <div className="g c2 s3pr-cards">
          <div className="card s3pr-card">
            <h3 className="s3pr-name">{"Standard"}</h3>
            <div className="s3pr-price">
              {wedding ? P.mariageStandard : P.autreStandard}
              {" F"}
            </div>
            <div className="mut s3pr-note">
              {"Paiement unique · en ligne jusqu'à 3 semaines après l'événement"}
            </div>
            <Points
              items={[...STANDARD, wedding ? "Ouverture animée et musique" : "Ouverture animée"]}
            />
            <Link to="/creer" search={search} className="btn b-line full">
              {"Commencer en Standard"}
            </Link>
          </div>
          <div className="card s3pr-card s3pr-dark">
            <span className="pill s3h-gold s3pr-tag">{"Conseillé"}</span>
            <h3 className="s3pr-name">{"Premium"}</h3>
            <div className="s3pr-price">
              {wedding ? P.mariagePremium : P.autrePremium}
              {" F"}
            </div>
            <div className="s3pr-note">{"Paiement unique · en ligne 12 mois"}</div>
            <Points items={PREMIUM} />
            <Link to="/creer" search={search} className="btn b-acc full">
              {"Créer en Premium"}
            </Link>
          </div>
        </div>
        <p className="mut s3pr-later">
          {"Vous hésitez ? Commencez en Standard : passer en Premium ne coûte que la différence."}
        </p>
        <div className="s3pr-pay">
          {PAY.map(([label, bg, ink]) => (
            <span key={label} className="pill" style={{ background: bg, color: ink }}>
              {label}
            </span>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: "10px" }}>
          <Link to="/tarifs" className="s3h-link">
            {"Comparer les offres en détail"}
          </Link>
        </div>
      </div>
    </section>
  );
}
