import { Photo, Scene, Stage } from "../kit";
import { Bouton, Entete, LARGE, Reperes, SIDE, Titre, definePro } from "./pro";

// Signature : l'en-tête de l'entreprise, la photo d'un bord à l'autre, les repères en lignes.
export default definePro({
  slug: "entreprise-signature",
  accent: "#1D4C8F",
  colors: (acc) => ({
    bg: "#FFFFFF",
    ink: "#14213A",
    acc,
    alt: "#EEF2F8",
    band: "#EEF2F8",
    bink: "#14213A",
  }),
  disp: "'Schibsted Grotesk',sans-serif",
  dw: 600,
  body: "'Schibsted Grotesk',sans-serif",
  google: ["Schibsted Grotesk:wght@400;500;600;700"],
  vars: "--h2:30px;--nl:1.06;--nt:-.025em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} bg="#FFFFFF" align="left">
      <Entete h={h} />
      <Stage h={278} style={{ width: LARGE }}>
        <Photo h={h} focus="50% 34%" tone="#DFE7F2" ink="#14213A" size={26} />
      </Stage>
      <div style={{ ...SIDE, width: "100%", paddingTop: 26 }}>
        <Titre h={h} fit={{ w: 336, max: 44, r: 0.53 }} />
        <Reperes h={h} style={{ marginTop: 22 }} />
        <Bouton h={h} />
      </div>
    </Scene>
  ),
});
