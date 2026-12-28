import { Photo, Scene, u } from "../kit";
import { Bouton, Entete, LARGE, Reperes, SIDE, Titre, definePro } from "./pro";

// Éditorial : le titre d'abord, comme une une de revue ; la photo ferme la page.
export default definePro({
  slug: "entreprise-editorial",
  accent: "#8C4429",
  colors: (acc) => ({
    bg: "#FAF7F1",
    ink: "#241F1A",
    acc,
    alt: "#EFE8DC",
    band: "#EFE8DC",
    bink: "#241F1A",
  }),
  disp: "'Newsreader',serif",
  dw: 500,
  body: "'Instrument Sans',sans-serif",
  google: ["Newsreader:opsz,wght@6..72,500", "Instrument Sans:wght@400;500;600;700"],
  R: 2,
  Rb: "2px",
  vars: "--h2:35px;--nl:1.02;--nt:-.025em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} bottom={0} side={0} bg="#FAF7F1" align="left">
      <Entete h={h} line />
      <div style={{ ...SIDE, width: "100%", paddingTop: 34, paddingBottom: 34 }}>
        <Titre h={h} fit={{ w: 342, max: 60, r: 0.46 }} gap={14} />
        <Reperes h={h} cols style={{ marginTop: 28 }} skip="heure" />
        <Bouton h={h} />
      </div>
      <div style={{ position: "relative", width: LARGE, flex: "1 0 auto", minHeight: u(330) }}>
        <Photo h={h} focus="50% 34%" tone="#E6DBC9" ink="#241F1A" size={24} />
      </div>
    </Scene>
  ),
});
