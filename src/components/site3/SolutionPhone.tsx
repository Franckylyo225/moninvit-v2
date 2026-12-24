/**
 * Un vrai écran dans le téléphone graphite. Section « La solution » : coupé
 * par le bas de la carte (on n'en voit que le haut). Avec `full`, le téléphone
 * entier (page « Comment ça marche »).
 */
export function SolutionPhone({
  src,
  alt,
  bar = "#F6F3EE",
  ink = "#16110F",
  full = false,
  small = false,
  anchor = "top",
}: {
  src: string;
  alt: string;
  /** Couleur de la barre d'état : celle du haut de l'écran. */
  bar?: string;
  ink?: string;
  /** Téléphone entier, à la taille des téléphones de la page. */
  full?: boolean;
  /** Avec `full` : un peu plus petit, pour les cadres de 560 px de haut. */
  small?: boolean;
  /** Partie de l'écran gardée quand la capture est plus haute que l'écran. */
  anchor?: "top" | "bottom";
}) {
  return (
    <span className={full ? (small ? "s3sp s3sp-full s3sp-sm" : "s3sp s3sp-full") : "s3sp"}>
      <span className="s3sp-btn s3sp-btn-a" />
      <span className="s3sp-btn s3sp-btn-b" />
      <span className="s3sp-btn s3sp-btn-c" />
      <span className="s3sp-screen" style={{ background: bar }}>
        <span className="s3sp-status" style={{ color: ink }} aria-hidden="true">
          <b>9:41</b>
          <span className="s3sp-icons">
            <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
              <rect x="0" y="7" width="3" height="4" rx="1" />
              <rect x="4.5" y="5" width="3" height="6" rx="1" />
              <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
              <rect x="13.5" y="0" width="3" height="11" rx="1" />
            </svg>
            <svg width="24" height="11" viewBox="0 0 24 11" fill="none">
              <rect
                x="0.5"
                y="0.5"
                width="20"
                height="10"
                rx="3"
                stroke="currentColor"
                opacity=".45"
              />
              <rect x="2" y="2" width="15" height="7" rx="1.6" fill="currentColor" />
              <rect
                x="21.5"
                y="3.5"
                width="2"
                height="4"
                rx="1"
                fill="currentColor"
                opacity=".45"
              />
            </svg>
          </span>
        </span>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          width={585}
          height={1266}
          style={anchor === "bottom" ? { objectPosition: "bottom" } : undefined}
        />
        <span className="s3sp-island" />
      </span>
    </span>
  );
}
