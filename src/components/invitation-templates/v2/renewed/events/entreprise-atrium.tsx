import { Photo, Scene, Stage } from "../kit";
import { Bouton, Entete, LARGE, Reperes, Titre, definePro } from "./pro";

// Atrium : une photo haute, un panneau blanc qui avance dessus.
export default definePro({
  slug: "entreprise-atrium",
  accent: "#2A5C52",
  colors: (acc) => ({
    bg: "#FFFFFF",
    ink: "#1B2927",
    acc,
    alt: "#ECF1EF",
    band: "#ECF1EF",
    bink: "#1B2927",
  }),
  disp: "'Work Sans',sans-serif",
  dw: 400,
  body: "'Work Sans',sans-serif",
  google: ["Work Sans:wght@400;500;600;700"],
  R: 2,
  Rb: "2px",
  vars: "--h2:31px;--nl:1.08;--nt:-.035em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} bg="#FFFFFF" align="left">
      <Stage h={432} style={{ width: LARGE }}>
        <Photo h={h} focus="50% 34%" tone="#D6E2DE" ink="#1B2927" size={24} />
      </Stage>
      <div
        style={{
          position: "relative",
          width: "calc(100% - 44px)",
          marginTop: -76,
          padding: "0 0 0 24px",
          background: "#FFFFFF",
          borderTop: `5px solid ${h.p.acc}`,
        }}
      >
        <Entete h={h} right="" style={{ padding: 0, minHeight: 54 }} />
        <Titre h={h} fit={{ w: 316, max: 44, r: 0.55 }} style={{ paddingTop: h.sub ? 4 : 24 }} />
        <Reperes h={h} style={{ marginTop: 22 }} />
        <Bouton h={h} />
      </div>
    </Scene>
  ),
});
