import { themeThumbUrl } from "@/lib/theme-thumb-url";
import type * as React from "react";
import { Link } from "@tanstack/react-router";
import type { V2ThemeId } from "@/lib/themes-v2";

export type ModelCard = {
  id: V2ThemeId;
  name: string;
  label: string;
  premium: boolean;
  /** Type d'événement déjà choisi avec un filtre : la création part de là. */
  type?: string;
};

/** En dessous, une rangée ne remplirait pas un grand écran : on répète les modèles. */
const MIN_ROW = 12;

function Card({ card, hidden }: { card: ModelCard; hidden?: boolean }) {
  return (
    <Link
      to="/creer"
      search={card.type ? { theme: card.id, type: card.type } : { theme: card.id }}
      className="s3mm-card"
      aria-label={hidden ? undefined : `Créer avec le modèle ${card.name}, ${card.label}`}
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
            src={themeThumbUrl(card.id)}
            alt=""
            loading="lazy"
            decoding="async"
            width={585}
            height={1266}
          />
        </span>
      </span>
      <b>{card.name}</b>
      <span className="s3mm-fam">
        {card.label}
        {card.premium && <span className="s3mm-prem">{"Premium"}</span>}
      </span>
    </Link>
  );
}

/** Bande de modèles qui défile sur l'accueil, chacun dans son téléphone. */
export function ModelsMarquee({ cards }: { cards: ModelCard[] }) {
  const times = Math.max(1, Math.ceil(MIN_ROW / cards.length));
  const row = Array.from({ length: times }, () => cards).flat();
  return (
    <div className="s3mm" role="region" aria-label="Exemples de modèles">
      <div
        className="s3mm-track"
        // Même vitesse quel que soit le nombre de modèles.
        style={{ "--s3mm-t": `${row.length * 3.5}s` } as React.CSSProperties}
      >
        <div className="s3mm-row">
          {row.map((c, n) => (
            <Card key={n} card={c} hidden={n >= cards.length} />
          ))}
        </div>
        {/* Copie pour une boucle sans à-coup ; ignorée des lecteurs d'écran. */}
        <div className="s3mm-row" aria-hidden="true">
          {row.map((c, n) => (
            <Card key={n} card={c} hidden />
          ))}
        </div>
      </div>
    </div>
  );
}
