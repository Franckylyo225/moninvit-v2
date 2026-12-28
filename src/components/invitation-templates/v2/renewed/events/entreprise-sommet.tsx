import { Photo, Scene, Stage } from "../kit";
import { Bouton, Entete, LARGE, Reperes, SIDE, Titre, definePro } from "./pro";

// Sommet : l'affiche d'une grande conférence, titre d'abord, sur graphite.
export default definePro({
  slug: "entreprise-sommet",
  accent: "#A9C1F5",
  colors: (acc) => ({
    bg: "#16181D",
    ink: "#F4F5F7",
    acc,
    tx: "#D3D6DC",
    alt: "#23262D",
    card: "#1F2229",
    band: "#23262D",
    bink: "#F4F5F7",
  }),
  disp: "'Instrument Sans',sans-serif",
  dw: 600,
  body: "'Instrument Sans',sans-serif",
  google: ["Instrument Sans:wght@400;500;600;700"],
  vars: "--h2:32px;--nl:1;--nt:-.035em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} bg="#16181D" color="#F4F5F7" align="left">
      <Entete h={h} line />
      <div style={{ ...SIDE, width: "100%", paddingTop: 30, paddingBottom: 28 }}>
        <Titre h={h} fit={{ w: 342, max: 58, r: 0.52 }} gap={14} />
      </div>
      <Stage h={250} style={{ width: LARGE }}>
        <Photo h={h} focus="50% 36%" tone="#2B2F38" ink="#F4F5F7" size={20} />
      </Stage>
      <div style={{ ...SIDE, width: "100%", paddingTop: 24 }}>
        <Reperes h={h} cols skip="heure" />
        <Bouton h={h} style={{ width: "100%" }} />
      </div>
    </Scene>
  ),
});
