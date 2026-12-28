import { Photo, Scene, Stage } from "../kit";
import { Bouton, Entete, Reperes, SIDE, Titre, definePro } from "./pro";

// Ardoise : un gris profond, la photo posée dans ses marges, tout centré.
export default definePro({
  slug: "entreprise-ardoise",
  accent: "#E2C3A0",
  colors: (acc) => ({
    bg: "#2E3842",
    ink: "#F6F5F1",
    acc,
    tx: "#DADDDF",
    alt: "#3A4651",
    card: "#36424D",
    band: "#3A4651",
    bink: "#F6F5F1",
  }),
  disp: "'Libre Franklin',sans-serif",
  dw: 300,
  body: "'Libre Franklin',sans-serif",
  google: ["Libre Franklin:wght@300;400;500;600;700"],
  R: 2,
  Rb: "2px",
  vars: "--h2:32px;--nl:1.1;--nt:-.025em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} bg="#2E3842" color="#F6F5F1" align="left">
      <Entete h={h} />
      <div style={{ ...SIDE, width: "100%", textAlign: "center" }}>
        <Stage h={256} w={342}>
          <Photo h={h} focus="50% 34%" tone="#45525E" ink="#F6F5F1" size={26} />
        </Stage>
        <Titre h={h} fit={{ w: 330, max: 44, r: 0.52 }} style={{ marginTop: 30 }} />
        <Reperes h={h} style={{ marginTop: 24, textAlign: "left" }} />
        <Bouton h={h} />
      </div>
    </Scene>
  ),
});
