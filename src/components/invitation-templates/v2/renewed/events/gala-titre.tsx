import { Names, Photo, Scene, Stage, u } from "../kit";
import { Bloc, FORT, GAUCHE, GRIS, LARGE, PLEIN, SIDE, defineMode } from "./mode";

// Grand Titre : le nom de la soirée en capitales sur toute la largeur.
export default defineMode({
  slug: "gala-titre",
  accent: "#B3261E",
  colors: (acc) => ({
    bg: "#F2EEE6",
    ink: "#161514",
    acc,
    card: "#FFFFFF",
    band: "#161514",
    bink: "#F2EEE6",
  }),
  disp: "'Anton',sans-serif",
  body: "'Manrope',sans-serif",
  google: ["Anton", "Manrope:wght@400;500;600;700"],
  vars: "--h2:42px;--fbs:46px;--scrs:28px;--nl:1.14;--nt:0em;",
  css:
    GAUCHE +
    PLEIN +
    FORT +
    "§ .k-h2,§ .k-fbig{text-transform:uppercase;line-height:1.22}§ .k-img{filter:grayscale(1)}",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={26} side={0} min={844} bg="#F2EEE6" align="left">
      <div style={{ ...SIDE, width: "100%" }}>
        <Names h={h} fit={{ w: 340, max: 112, r: 0.45, caps: true }} color={h.p.eb} />
      </div>
      <Stage h={286} style={{ width: LARGE, marginTop: u(16) }}>
        <Photo h={h} focus="50% 24%" tone="#D8D1C3" ink="#161514" size={24} imgStyle={GRIS} />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 340, max: 40 }}
        name={false}
        caption={false}
        cap="#161514"
        style={{ ...SIDE, paddingTop: 10 }}
      />
    </Scene>
  ),
});
