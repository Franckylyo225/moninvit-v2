import { Link } from "@tanstack/react-router";
import { V2_THEME_DEFS, type V2ThemeId } from "@/lib/themes-v2";

/**
 * Bande de modèles qui défile sur l'accueil : les plus beaux thèmes V2, en
 * alternant les familles. Pas de thème hommage ici.
 */
const PICKS: V2ThemeId[] = [
  "hibiscus",
  "anniv-lys-bordeaux",
  "wax-royal",
  "bapteme-dejeuner-marine",
  "grace",
  "cocktail-mangue",
  "lagune",
  "anniv-sceau-dore",
  "rose-elegance-remix",
  "bapteme-etoile-doree",
  "foret",
  "table-emeraude",
  "wax-soleils",
  "anniv-fete-carmin",
  "hublot",
  "bapteme-rose-poudre",
  "nikah",
  "organique",
  "rose-cinema",
  "anniv-diner-marine",
];

const FAMILY_LABEL: Record<string, string> = {
  mariage: "Mariage",
  anniversaire: "Anniversaire",
  bapteme: "Baptême",
  entreprise: "Entreprise",
};

function Card({ id, hidden }: { id: V2ThemeId; hidden?: boolean }) {
  const def = V2_THEME_DEFS[id];
  const family = FAMILY_LABEL[def.eventFamilies?.[0] ?? ""] ?? "";
  return (
    <Link
      to="/modeles"
      className="s3mm-card"
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
    >
      <span className="s3mm-phone">
        <span className="s3mm-btn s3mm-btn-a" />
        <span className="s3mm-btn s3mm-btn-b" />
        <span className="s3mm-btn s3mm-btn-c" />
        <span className="s3mm-screen">
          <span className="s3mm-island" />
          <img
            src={`/images/theme-thumbs/${id}.jpg`}
            alt=""
            loading="lazy"
            decoding="async"
            width={585}
            height={1266}
          />
        </span>
      </span>
      <b>{def.name}</b>
      <span className="s3mm-fam">{family}</span>
    </Link>
  );
}

export function ModelsMarquee() {
  return (
    <div className="s3mm" role="region" aria-label="Exemples de modèles">
      <div className="s3mm-track">
        <div className="s3mm-row">
          {PICKS.map((id) => (
            <Card key={id} id={id} />
          ))}
        </div>
        {/* Copie pour une boucle sans à-coup ; ignorée des lecteurs d'écran. */}
        <div className="s3mm-row" aria-hidden="true">
          {PICKS.map((id) => (
            <Card key={id} id={id} hidden />
          ))}
        </div>
      </div>
    </div>
  );
}
