import * as React from "react";
import { Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { THEME_THUMBNAIL_URL, thumbnailFocus } from "@/lib/theme-thumbnails";
import type { ThemeId } from "@/lib/wedding-store";

export interface CatalogueTheme {
  id: string;
  name: string;
  families: string[];
  tier: string;
}

/** Thèmes publiés, dans l'ordre du catalogue. */
export const fetchCatalogueThemes = createServerFn({ method: "GET" }).handler(
  async (): Promise<CatalogueTheme[]> => {
    try {
      const { db } = await import("@/db/index.server");
      const schema = await import("../../../drizzle/schema");
      const { eq, asc } = await import("drizzle-orm");
      const rows = await db
        .select({
          id: schema.themes.id,
          name: schema.themes.name,
          families: schema.themes.families,
          tier: schema.themes.tier,
        })
        .from(schema.themes)
        .where(eq(schema.themes.status, "published"))
        .orderBy(asc(schema.themes.position));
      return rows as CatalogueTheme[];
    } catch {
      return [];
    }
  },
);

/** Le thème choisi, et le type d'événement si le visiteur a filtré par type. */
const creationSearch = (t: CatalogueTheme, family: string) => ({
  theme: t.id,
  ...(family !== "all" && t.families.includes(family) ? { type: family } : {}),
});

const FAMILIES = [
  { key: "all", label: "Tous" },
  { key: "mariage", label: "Mariage" },
  { key: "anniversaire", label: "Anniversaire" },
  { key: "bapteme", label: "Baptême" },
  { key: "entreprise", label: "Entreprise et gala" },
  { key: "hommage", label: "Hommage" },
] as const;
const FAMILY_LABEL: Record<string, string> = {
  mariage: "Mariage",
  anniversaire: "Anniversaire",
  bapteme: "Baptême",
  entreprise: "Entreprise et gala",
  inauguration: "Inauguration",
  hommage: "Hommage",
};
const TIERS = [
  { key: "all", label: "Standard et Premium" },
  { key: "standard", label: "Standard" },
  { key: "premium", label: "Premium" },
] as const;
const PAGE = 16;

/** Grille des modèles (maquette W04) branchée sur le vrai catalogue, avec filtres. */
export function ThemeCatalogue({ themes }: { themes: CatalogueTheme[] }) {
  const [family, setFamily] = React.useState<string>("all");
  const [tier, setTier] = React.useState<string>("all");
  const [shown, setShown] = React.useState(PAGE);

  const byFamily = (f: string) =>
    f === "all" ? themes : themes.filter((t) => t.families.includes(f));
  const list = byFamily(family).filter((t) => tier === "all" || t.tier === tier);
  const visible = list.slice(0, shown);

  const chip = (on: boolean, small = false): React.CSSProperties =>
    small ? { height: "34px", minHeight: "44px", fontSize: "13.5px" } : { minHeight: "44px" };

  return (
    <section style={{ paddingBottom: "90px" }}>
      <div className="wrap">
        <div className="row" style={{ justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
          {FAMILIES.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={family === f.key}
              className={family === f.key ? "chip on" : "chip"}
              style={chip(family === f.key)}
              onClick={() => {
                setFamily(f.key);
                setShown(PAGE);
              }}
            >
              {f.label} · {byFamily(f.key).length}
            </button>
          ))}
        </div>
        <div
          className="row"
          style={{ justifyContent: "center", gap: "8px", flexWrap: "wrap", margin: "12px 0 40px" }}
        >
          {TIERS.map((t) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={tier === t.key}
              className={tier === t.key ? "chip on" : "chip"}
              style={chip(tier === t.key, true)}
              onClick={() => {
                setTier(t.key);
                setShown(PAGE);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="mut" style={{ textAlign: "center" }}>
            Aucun modèle pour ce choix pour l'instant.
          </p>
        ) : (
          <div className="g c4 s3cat" style={{ gap: "24px" }}>
            {visible.map((t) => {
              const thumb = THEME_THUMBNAIL_URL[t.id as ThemeId];
              const premium = t.tier === "premium";
              return (
                <Link
                  key={t.id}
                  to="/creer"
                  search={creationSearch(t, family)}
                  aria-label={`Créer avec le thème ${t.name}`}
                  style={{ display: "block" }}
                >
                  <div
                    className="s3cat-ph"
                    style={{
                      height: "400px",
                      borderRadius: "28px",
                      position: "relative",
                      overflow: "hidden",
                      background: "#EFE8E1",
                    }}
                  >
                    {thumb && (
                      <img
                        src={thumb}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          objectPosition: thumbnailFocus(t.id) === "top" ? "top" : "center",
                          display: "block",
                        }}
                      />
                    )}
                    <span
                      className="pill"
                      style={{
                        position: "absolute",
                        left: "12px",
                        top: "12px",
                        background: premium ? "#E82050" : "#FFFFFF",
                        color: premium ? "#FFFFFF" : "#16110F",
                      }}
                    >
                      {premium ? "Premium" : "Standard"}
                    </span>
                  </div>
                  <div style={{ marginTop: "12px" }}>
                    <b style={{ fontSize: "16px" }}>{t.name}</b>
                    <div className="mut" style={{ fontSize: "13px" }}>
                      {t.families.map((f) => FAMILY_LABEL[f] ?? f).join(" · ")}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {list.length > shown && (
          <div style={{ textAlign: "center", marginTop: "36px" }}>
            <button type="button" className="btn b-line" onClick={() => setShown((n) => n + PAGE)}>
              Voir plus de thèmes
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export const ThemeCatalogueCss =
  "@media (max-width:760px){.site3 .s3cat{grid-template-columns:1fr 1fr !important;gap:14px !important}.site3 .s3cat-ph{height:250px !important;border-radius:22px !important}}";
