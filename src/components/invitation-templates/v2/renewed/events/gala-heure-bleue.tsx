import { Photo, Scene, Stage, u } from "../kit";
import { Bloc, LARGE, PLEIN, SIDE, Voile, defineMode } from "./mode";

// Heure Bleue : la photo se fond dans la nuit, le titre en lettres claires.
export default defineMode({
  slug: "gala-heure-bleue",
  accent: "#E9C68A",
  colors: (acc) => ({
    bg: "#13203B",
    ink: "#F6F1E4",
    acc,
    tx: "#D9DDE6",
    card: "#1E2C4B",
    band: "#1E2C4B",
    bink: "#F6F1E4",
  }),
  disp: "'Marcellus',serif",
  body: "'Mulish',sans-serif",
  google: ["Marcellus", "Mulish:wght@400;500;600;700"],
  vars: "--h2:36px;--fbs:40px;--scrs:28px;--nl:1.06;--nt:-.015em;",
  css: PLEIN,
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#13203B" color="#F6F1E4">
      <Stage h={510} style={{ width: LARGE }}>
        <Photo h={h} focus="50% 24%" tone="#2C3D61" ink="#F6F1E4" size={26}>
          <Voile bg="linear-gradient(rgba(19,32,59,0) 46%,rgba(19,32,59,.8) 78%,#13203B 98%)" />
        </Photo>
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 340, max: 62, r: 0.5 }}
        style={{ ...SIDE, marginTop: u(-84) }}
        line={{ color: h.p.eb }}
      />
    </Scene>
  ),
});
