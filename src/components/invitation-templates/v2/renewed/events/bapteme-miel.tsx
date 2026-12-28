import { Photo, Scene, Stage } from "../kit";
import { Doux, LARGE, SIDE, defineDoux } from "./doux";

// Miel : un ton chaud, la photo calée dans l'angle, le texte aligné à gauche.
export default defineDoux({
  slug: "bapteme-miel",
  accent: "#8A5A1C",
  colors: (acc) => ({
    bg: "#F8EBD3",
    ink: "#46321A",
    acc,
    card: "#FFF9EE",
    band: "#F0D9AF",
    bink: "#46321A",
  }),
  disp: "'Fraunces',serif",
  dw: 400,
  body: "'Figtree',sans-serif",
  google: ["Fraunces:opsz,wght,SOFT@9..144,400,100", "Figtree:wght@400;500;600;700"],
  vars: "--h2:36px;--fbs:42px;--scrs:27px;--nt:-.035em;",
  css: "§ .r-names{font-variation-settings:'SOFT' 100}",
  caption: "Son baptême",
  hero: (h) => (
    <Scene top={0} side={0} bg="#F8EBD3" align="left">
      <Stage h={436} style={{ width: LARGE }}>
        <Photo h={h} at={[0, 0, 334, 436]} focus="50% 30%" tone="#EBCF9C" ink="#46321A" size={28} />
      </Stage>
      <Doux h={h} fit={{ w: 340, max: 88, r: 0.52 }} gap={2} style={{ ...SIDE, paddingTop: 26 }} />
    </Scene>
  ),
});
