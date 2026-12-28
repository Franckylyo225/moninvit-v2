import { Photo, Scene, Stage, u } from "../kit";
import { Bouton, Entete, Reperes, SIDE, Titre, definePro } from "./pro";

// La Grille : la date en très grand, un filet épais, tout calé sur deux colonnes.
export default definePro({
  slug: "entreprise-grille",
  accent: "#BF3420",
  colors: (acc) => ({
    bg: "#FFFFFF",
    ink: "#121212",
    acc,
    alt: "#F2F2F0",
    band: "#F2F2F0",
    bink: "#121212",
  }),
  disp: "'Archivo',sans-serif",
  dw: 600,
  body: "'Archivo',sans-serif",
  google: ["Archivo:wght@400;500;600;700"],
  R: 0,
  Rb: "0px",
  vars: "--h2:31px;--nl:1.04;--nt:-.03em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} bg="#FFFFFF" align="left">
      <Entete h={h} />
      <div style={{ ...SIDE, width: "100%" }}>
        {h.dd ? (
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              borderTop: "4px solid #121212",
              paddingTop: u(14),
              marginBottom: u(18),
            }}
          >
            <span
              style={{
                fontFamily: "var(--disp)",
                fontWeight: 600,
                fontSize: u(136),
                lineHeight: 0.76,
                letterSpacing: "-.06em",
                marginLeft: u(-6),
                color: h.p.eb,
                fontVariantNumeric: "lining-nums tabular-nums",
              }}
            >
              {h.dd}
            </span>
            <span style={{ width: u(163), fontSize: 17, fontWeight: 600, lineHeight: 1.35 }}>
              {[h.day, [h.month, h.yyyy].filter(Boolean).join(" "), h.time]
                .filter(Boolean)
                .map((x) => (
                  <span key={x} style={{ display: "block" }}>
                    {x.charAt(0).toLocaleUpperCase("fr-FR") + x.slice(1)}
                  </span>
                ))}
            </span>
          </div>
        ) : null}
        <Stage h={h.dd ? 208 : 320} w={342}>
          <Photo h={h} focus="50% 34%" tone="#E7E7E3" ink="#121212" size={24} />
        </Stage>
        <Titre h={h} fit={{ w: 336, max: 46, r: 0.53 }} style={{ marginTop: 24 }} />
        {h.place ? (
          <p className="r-place" style={{ margin: "14px 0 0", fontSize: 16.5, fontWeight: 500 }}>
            {h.place}
          </p>
        ) : null}
        <Bouton h={h} />
      </div>
    </Scene>
  ),
});
