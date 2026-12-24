import type { HomeTestimonial } from "./testimonials-data";

const STAR = "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z";

function initials(name: string) {
  return name
    .replace(/[&,]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** Accueil, « Ils nous ont fait confiance » : les témoignages gérés dans l'admin. */
export function HomeTestimonials({ items }: { items: HomeTestimonial[] }) {
  if (!items.length) return null;
  return (
    <section className="sec" style={{ background: "#EFE8E1" }}>
      <div className="wrap">
        <div style={{ textAlign: "center", margin: "0 auto", maxWidth: "760px" }}>
          <div className="eb">{"Ils nous ont fait confiance"}</div>
          <h2 className="h2" style={{ marginTop: "14px" }}>
            {"Ce qu'en disent les organisatrices."}
          </h2>
        </div>
        <div className="g c3" style={{ marginTop: "50px" }}>
          {items.map((t) => (
            <div
              key={t.id}
              className="card"
              style={{ padding: "30px", display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <div role="img" aria-label={`Note : ${t.rating} sur 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <svg key={n} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path d={STAR} fill={n <= t.rating ? "#E82050" : "#D9D0C9"} />
                  </svg>
                ))}
              </div>
              <p className="inv" style={{ margin: "0", fontSize: "24px", lineHeight: "1.3" }}>
                {`« ${t.quote} »`}
              </p>
              <div className="row" style={{ marginTop: "auto" }}>
                {t.photoUrl ? (
                  <img
                    src={t.photoUrl}
                    alt=""
                    width={44}
                    height={44}
                    loading="lazy"
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 999,
                      objectFit: "cover",
                      flex: "none",
                    }}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 999,
                      flex: "none",
                      display: "grid",
                      placeItems: "center",
                      background: "#16110F",
                      color: "#FFFFFF",
                      fontWeight: 700,
                      fontSize: 14,
                    }}
                  >
                    {initials(t.authorName)}
                  </span>
                )}
                <div>
                  <b>{t.authorName}</b>
                  {t.authorDetail ? (
                    <div className="mut" style={{ fontSize: "13.5px" }}>
                      {t.authorDetail}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
