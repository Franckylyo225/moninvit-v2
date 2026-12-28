import { Photo, Scene, Stage } from "../kit";
import { Bouton, Entete, LARGE, Reperes, SIDE, Titre, definePro } from "./pro";

const NUIT = "#121D30";

// Bleu Minuit : la photo se fond dans un bleu profond, le titre se lit en clair.
export default definePro({
  slug: "entreprise-minuit",
  accent: "#D9C08C",
  colors: (acc) => ({
    bg: "#121D30",
    ink: "#F5F2EA",
    acc,
    tx: "#D5D9E0",
    alt: "#1D2A41",
    card: "#1A263B",
    band: "#1D2A41",
    bink: "#F5F2EA",
  }),
  disp: "'Hanken Grotesk',sans-serif",
  dw: 500,
  body: "'Hanken Grotesk',sans-serif",
  google: ["Hanken Grotesk:wght@400;500;600;700"],
  vars: "--h2:32px;--nl:1.06;--nt:-.025em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} bg={NUIT} color="#F5F2EA" align="left">
      <Stage h={400} style={{ width: LARGE }}>
        <Photo h={h} focus="50% 34%" tone="#24344F" ink="#F5F2EA" size={24}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(rgba(18,29,48,.82),rgba(18,29,48,.18) 24%,rgba(18,29,48,0) 46%,${NUIT} 97%)`,
            }}
          />
        </Photo>
        <Entete h={h} />
      </Stage>
      <div style={{ ...SIDE, width: "100%" }}>
        <Titre h={h} fit={{ w: 336, max: 46, r: 0.51 }} />
        <Reperes h={h} style={{ marginTop: 22 }} />
        <Bouton h={h} />
      </div>
    </Scene>
  ),
});
