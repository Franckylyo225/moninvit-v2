import { Scene, Stage } from "../kit";
import { AILES_CSS, Ailes, Cadre, Eclats, OR, Rayons, orneAiles } from "./ailes";
import { Bloc, LARGE, SIDE, defineMode } from "./mode";

// Le Médaillon : un cercle doré, de grandes ailes souples et des rayons de lumière.
export default defineMode({
  slug: "hommage-medaillon",
  accent: "#7C4A45",
  colors: (acc) => ({
    bg: "#F6ECE7",
    ink: "#3C2422",
    acc,
    card: "#FFFFFF",
    band: "#E8D5CD",
    bink: "#3C2422",
  }),
  disp: "'Cormorant Garamond',serif",
  dw: 500,
  body: "'Mulish',sans-serif",
  google: ["Cormorant Garamond:ital,wght@1,500", "Mulish:wght@400;500;600;700"],
  vars: "--h2:43px;--fbs:50px;--scrs:33px;--nl:.96;--nt:-.02em;",
  css: AILES_CSS + "§ .r-names,§ .k-h2,§ .d-age,§ .k-sig,§ .k-fbig{font-style:italic}",
  caption: "En sa mémoire",
  ornaments: orneAiles,
  hero: (h) => (
    <Scene top={10} side={0} min={844} bg="radial-gradient(circle at 50% 24%,#FFFAF4,#F6ECE7 46%)">
      <Stage h={428} style={{ width: LARGE }}>
        <Rayons y={214} r={224} o={0.42} />
        <Eclats y={214} r={144} />
        <Ailes h={h} y={282} x={76} w={194} tilt={4} souple />
        <Cadre
          h={h}
          at={[70, 89, 250, 250]}
          double
          jeu={9}
          bg="#FFFAF4"
          focus="50% 22%"
          tone="#E2C9BF"
          ink="#3C2422"
          size={32}
        />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 340, max: 70, r: 0.41 }}
        lead={22}
        line={{ color: OR[2], opacity: 1 }}
        style={SIDE}
      />
    </Scene>
  ),
});
