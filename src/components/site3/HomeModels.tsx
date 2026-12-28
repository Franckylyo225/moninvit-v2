import * as React from "react";
import { Link } from "@tanstack/react-router";
import { V2_THEME_DEFS, type V2ThemeId } from "@/lib/themes-v2";
import { ModelsMarquee, type ModelCard } from "./ModelsMarquee";
import { SiteIcon } from "./SiteIcon";
import type { CatalogueTheme } from "./ThemeCatalogue";

/**
 * Accueil, « Les modèles » : la bande de téléphones, avec les filtres de la
 * maquette W01b. Sans filtre, une sélection des plus beaux thèmes en alternant
 * les familles, sans thème hommage ; ceux-ci n'apparaissent que si on les demande.
 */
const PICKS: V2ThemeId[] = [
  "hibiscus",
  "anniv-affiche",
  "wax-royal",
  "bapteme-nuit-douce",
  "grace",
  "gala-heure-bleue",
  "lagune",
  "anniv-triptyque",
  "rose-elegance-remix",
  "bapteme-voute",
  "foret",
  "entreprise-maison",
  "wax-soleils",
  "anniv-chiffre",
  "hublot",
  "bapteme-plein-ciel",
  "nikah",
  "gala-decale",
  "entreprise-grand-format",
  "anniv-rose",
];

const FAMILIES = [
  { key: "all", label: "Tous" },
  { key: "mariage", label: "Mariage" },
  { key: "anniversaire", label: "Anniversaire" },
  { key: "bapteme", label: "Baptême" },
  { key: "entreprise", label: "Entreprise" },
  { key: "autres", label: "Gala et soirée" },
  { key: "hommage", label: "Hommage" },
] as const;
type FamilyKey = (typeof FAMILIES)[number]["key"];

const FAMILY_LABEL: Record<string, string> = {
  mariage: "Mariage",
  anniversaire: "Anniversaire",
  bapteme: "Baptême",
  entreprise: "Entreprise",
  autres: "Gala et soirée",
  hommage: "Hommage",
};
const TIERS = [
  { key: "all", label: "Standard et Premium" },
  { key: "premium", label: "Premium" },
] as const;
type TierKey = (typeof TIERS)[number]["key"];

const MAX = 20;
const ALL_IDS = Object.keys(V2_THEME_DEFS) as V2ThemeId[];
/** Les coups de cœur d'abord, puis le reste du catalogue. */
const ORDERED = [...PICKS, ...ALL_IDS.filter((id) => !PICKS.includes(id))];
const familyOf = (id: V2ThemeId) => V2_THEME_DEFS[id].eventFamilies?.[0] ?? "";

export function HomeModels({ themes }: { themes: CatalogueTheme[] }) {
  const [family, setFamily] = React.useState<FamilyKey>("all");
  const [tier, setTier] = React.useState<TierKey>("all");

  // L'offre de chaque thème vient du catalogue (réglable dans l'administration).
  const tierOf = React.useMemo(() => new Map(themes.map((t) => [t.id, t.tier])), [themes]);
  const cards = React.useMemo<ModelCard[]>(() => {
    const plain = family === "all" && tier === "all";
    return (plain ? PICKS : ORDERED)
      .filter((id) => (themes.length ? tierOf.has(id) : true))
      .filter((id) => (family === "all" ? familyOf(id) !== "hommage" : familyOf(id) === family))
      .filter((id) => tier === "all" || tierOf.get(id) === tier)
      .slice(0, MAX)
      .map((id) => ({
        id,
        name: V2_THEME_DEFS[id].name,
        label: FAMILY_LABEL[familyOf(id)] ?? "",
        premium: tierOf.get(id) === "premium",
        type: family === "all" ? undefined : family,
      }));
  }, [family, tier, themes, tierOf]);

  return (
    <section className="sec s3h-sand s3h-models">
      <div className="wrap">
        <div className="row stack s3h-head">
          <div style={{ maxWidth: "760px" }}>
            <div className="eb">{"Les modèles"}</div>
            <h2 className="h2" style={{ marginTop: "14px" }}>
              {"Trouvez la page qui vous ressemble."}
            </h2>
            <p className="lead" style={{ margin: "18px 0 0" }}>
              {"Plus de 90 thèmes, créés pour nos cérémonies."}
            </p>
          </div>
          <Link to="/modeles" className="btn b-ink">
            {"Voir tous les modèles"}
            <SiteIcon name="arrow" />
          </Link>
        </div>
        <div className="s3h-filters">
          <div className="s3h-chips" role="group" aria-label="Type d'événement">
            {FAMILIES.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={family === f.key}
                className={family === f.key ? "chip on" : "chip"}
                onClick={() => setFamily(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          {themes.length > 0 && (
            <div className="s3h-chips" role="group" aria-label="Offre">
              {TIERS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={tier === t.key}
                  className={tier === t.key ? "chip s3h-tier on" : "chip s3h-tier"}
                  onClick={() => setTier(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {cards.length ? (
        <ModelsMarquee key={`${family}-${tier}`} cards={cards} />
      ) : (
        <div className="wrap">
          <p className="mut" style={{ textAlign: "center", padding: "56px 0 24px", margin: 0 }}>
            {"Aucun modèle pour ce choix pour l'instant."}
          </p>
        </div>
      )}
    </section>
  );
}
