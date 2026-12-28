import { Scene, Stage } from "../kit";
import { AILES_CSS, Ailes, Aureole, Cadre, OR, orneAiles } from "./ailes";
import { Bloc, GRIS, LARGE, SIDE, defineMode } from "./mode";

// Ardoise : un cercle d'or et une auréole, sur un gris profond.
export default defineMode({
  slug: "hommage-ardoise",
  accent: "#D6C8AA",
  colors: (acc) => ({
    bg: "#2A3036",
    ink: "#F5F2EB",
    acc,
    tx: "#D8DADB",
    card: "#363D44",
    band: "#363D44",
    bink: "#F5F2EB",
  }),
  disp: "'Gilda Display',serif",
  body: "'Mulish',sans-serif",
  google: ["Gilda Display", "Mulish:wght@400;500;600;700"],
  vars: "--h2:35px;--fbs:40px;--scrs:27px;--nl:1.04;--nt:-.02em;",
  css: AILES_CSS + "§ .k-img{filter:grayscale(1)}",
  caption: "En sa mémoire",
  ornaments: orneAiles,
  hero: (h) => (
    <Scene top={20} side={0} min={844} bg="#2A3036" color="#F5F2EB">
      <Stage h={418} style={{ width: LARGE }}>
        <Ailes h={h} y={286} x={84} w={172} tilt={14} />
        <Cadre
          h={h}
          at={[69, 86, 252, 252]}
          bg="#2A3036"
          focus="50% 22%"
          tone="#434B53"
          ink="#F5F2EB"
          size={32}
          imgStyle={GRIS}
        />
        <Aureole y={26} w={138} />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 340, max: 60, r: 0.5 }}
        lead={21}
        line={{ color: OR[1], opacity: 1 }}
        style={SIDE}
      />
    </Scene>
  ),
});
