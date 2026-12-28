import { legible, mix } from "@/lib/link-card/color";
import { readableOn } from "@/lib/v2-style";
import { Photo, Scene, u } from "../kit";
import { Bouton, Entete, Reperes, SIDE, Titre, definePro } from "./pro";

// Rapport Annuel : une couverture d'un seul ton, l'année en grand, la photo en bas à droite.
export default definePro({
  slug: "entreprise-rapport",
  accent: "#5A1F2E",
  colors: (acc) => ({
    bg: "#FCF9F7",
    ink: "#2B1D20",
    acc,
    alt: "#F1E8E5",
    band: "#F1E8E5",
    bink: "#2B1D20",
  }),
  disp: "'Spectral',serif",
  dw: 500,
  body: "'Work Sans',sans-serif",
  google: ["Spectral:wght@400;500", "Work Sans:wght@400;500;600;700"],
  R: 2,
  Rb: "2px",
  vars: "--h2:34px;--nl:1.06;--nt:-.02em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => {
    const fond = h.p.acc;
    const ink = readableOn(fond);
    const ton = legible("#E8C6B2", fond, 4.6);
    return (
      <Scene top={0} bottom={0} side={0} bg={fond} color={ink} align="left">
        <Entete h={h} />
        <div style={{ ...SIDE, width: "100%", paddingTop: 6, paddingBottom: 32 }}>
          {h.yyyy ? (
            <span
              aria-hidden="true"
              style={{
                display: "block",
                margin: `0 0 ${u(26)} ${u(-5)}`,
                fontFamily: "var(--disp)",
                fontWeight: 400,
                fontSize: u(132),
                lineHeight: 0.82,
                letterSpacing: "-.055em",
                fontVariantNumeric: "lining-nums",
                color: ton,
              }}
            >
              {h.yyyy}
            </span>
          ) : null}
          <Titre h={h} cap={ton} color={ink} fit={{ w: 336, max: 46, r: 0.5 }} />
          <Reperes
            h={h}
            cols
            skip="heure"
            line={mix(fond, ink, 0.4)}
            muted={mix(ink, fond, 0.16)}
            style={{ marginTop: 22 }}
          />
          <Bouton h={h} bg={ton} />
        </div>
        <div
          style={{
            position: "relative",
            alignSelf: "flex-end",
            flex: "1 0 auto",
            width: u(318),
            minHeight: u(270),
          }}
        >
          <Photo h={h} focus="50% 34%" tone={mix(fond, "#FFFFFF", 0.16)} ink={ink} size={26} />
        </div>
      </Scene>
    );
  },
});
