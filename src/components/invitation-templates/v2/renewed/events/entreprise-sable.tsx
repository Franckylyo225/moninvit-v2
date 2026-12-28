import { Photo, Scene, Stage, box, u } from "../kit";
import { Bouton, Entete, LARGE, Reperes, SIDE, Titre, definePro } from "./pro";

// Sable : la date tient la marge, la photo occupe le reste de la page.
export default definePro({
  slug: "entreprise-sable",
  accent: "#76502F",
  colors: (acc) => ({
    bg: "#F5EFE5",
    ink: "#33291F",
    acc,
    alt: "#EADFCF",
    card: "#FBF7F0",
    band: "#EADFCF",
    bink: "#33291F",
  }),
  disp: "'Source Serif 4',serif",
  dw: 500,
  body: "'Source Sans 3',sans-serif",
  google: ["Source Serif 4:opsz,wght@8..60,500", "Source Sans 3:wght@400;500;600;700"],
  R: 2,
  Rb: "2px",
  vars: "--h2:33px;--nl:1.06;--nt:-.02em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} bg="#F5EFE5" align="left">
      <Entete h={h} />
      <Stage h={372} style={{ width: LARGE }}>
        <Photo
          h={h}
          at={h.dd ? [108, 0, 282, 372] : [24, 0, 366, 372]}
          focus="50% 34%"
          tone="#E1D2BC"
          ink="#33291F"
          size={26}
        />
        {h.dd ? (
          <div
            style={{
              ...box(24, 0, 72, 372),
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              fontFamily: "var(--disp)",
              fontWeight: 500,
              fontSize: u(38),
              lineHeight: 1,
              fontVariantNumeric: "lining-nums",
              borderTop: "1px solid #33291F",
              paddingTop: u(12),
            }}
          >
            <span>
              {h.dd}
              <br />
              {h.mm}
              <br />
              {h.yyyy.slice(2)}
            </span>
            {h.time ? <span style={{ fontSize: u(22) }}>{h.time}</span> : null}
          </div>
        ) : null}
      </Stage>
      <div style={{ ...SIDE, width: "100%", paddingTop: 26 }}>
        <Titre h={h} fit={{ w: 336, max: 46, r: 0.5 }} />
        <Reperes h={h} cols skip="heure" style={{ marginTop: 22 }} />
        <Bouton h={h} />
      </div>
    </Scene>
  ),
});
