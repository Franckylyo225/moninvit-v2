import { Photo, Scene, Stage, u } from "../kit";
import { Bloc, FORT, GAUCHE, GRIS, PLEIN, Voile, defineMode } from "./mode";

// Studio : portrait noir et blanc sur fond noir, une seule couleur vive.
export default defineMode({
  slug: "anniv-studio",
  accent: "#F2B33D",
  colors: (acc) => ({
    bg: "#131211",
    ink: "#FFF8EA",
    acc,
    tx: "#E2DCD0",
    card: "#201E1C",
    band: "#201E1C",
    bink: "#FFF8EA",
  }),
  disp: "'Instrument Serif',serif",
  body: "'Instrument Sans',sans-serif",
  google: ["Instrument Serif:ital@0;1", "Instrument Sans:wght@400;500;600;700"],
  vars: "--h2:48px;--fbs:62px;--scrs:34px;--nl:.92;--nt:-.035em;",
  css:
    GAUCHE +
    PLEIN +
    FORT +
    "§ .r-names,§ .k-sig,§ .k-fbig{font-style:italic}§ .k-img{filter:grayscale(1)}",
  caption: "On fête ça ensemble",
  hero: (h) => (
    <Scene top={24} min={844} bg="#131211" color="#FFF8EA" align="left">
      <Stage h={430} w={342}>
        <Photo h={h} focus="50% 24%" tone="#2B2825" ink="#FFF8EA" size={34} imgStyle={GRIS}>
          <Voile bg="linear-gradient(rgba(19,18,17,0) 58%,rgba(19,18,17,.78) 88%,#131211)" />
        </Photo>
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 338, max: 132, r: 0.47, lines: 2 }}
        caption={false}
        cap="#FFF8EA"
        gap={0}
        lead={32}
        style={{ marginTop: u(-46) }}
        nameStyle={{ color: h.p.eb, textShadow: "0 2px 26px rgba(19,18,17,.75)" }}
      />
    </Scene>
  ),
});
