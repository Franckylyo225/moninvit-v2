import { themeThumbUrl } from "@/lib/theme-thumb-url";
import { Link } from "@tanstack/react-router";
import { V2_THEME_DEFS, type V2ThemeId } from "@/lib/themes-v2";

/**
 * Page Mariages, « Les thèmes » : quatre vrais thèmes mariage dans le
 * téléphone graphite, avec leur formule. Les formules viennent de la table
 * `themes` (relevé du 24/12/2026) : à mettre à jour si un thème change d'offre.
 */
const PICKS: Array<{ id: V2ThemeId; premium: boolean }> = [
  { id: "wax-royal", premium: true },
  { id: "rose-elegance-remix", premium: false },
  { id: "foret", premium: true },
  { id: "orientale", premium: false },
];

export function WeddingThemes() {
  return (
    <div className="g c4 m2 s3wt" style={{ marginTop: "44px" }}>
      {PICKS.map(({ id, premium }) => (
        <Link key={id} to="/modeles" className="s3wt-card">
          <span className="s3wt-phone">
            <span className="s3wt-screen">
              <img
                src={themeThumbUrl(id)}
                alt={`Thème ${V2_THEME_DEFS[id].name}`}
                loading="lazy"
                decoding="async"
                width={585}
                height={1266}
              />
              <span className="s3wt-island" />
            </span>
          </span>
          <span className="s3wt-meta">
            <b>{V2_THEME_DEFS[id].name}</b>
            <span className={premium ? "s3wt-tier s3wt-premium" : "s3wt-tier"}>
              {premium ? "Premium" : "Standard"}
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
