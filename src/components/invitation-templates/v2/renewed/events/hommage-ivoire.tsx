import { Scene, Stage } from "../kit";
import { AILES_CSS, Ailes, Cadre, OR, orneAiles } from "./ailes";
import { Bloc, LARGE, SIDE, defineMode } from "./mode";

// Ivoire : le portrait sous une arche dorée, deux ailes qui battent lentement.
export default defineMode({
  slug: "hommage-ivoire",
  accent: "#6B5B3E",
  colors: (acc) => ({
    bg: "#F9F5EC",
    ink: "#35302A",
    acc,
    card: "#FFFFFF",
    band: "#EBE3D2",
    bink: "#35302A",
  }),
  disp: "'Cormorant Garamond',serif",
  dw: 500,
  body: "'Mulish',sans-serif",
  google: ["Cormorant Garamond:wght@500", "Mulish:wght@400;500;600;700"],
  vars: "--h2:41px;--fbs:46px;--scrs:30px;--nl:.98;--nt:-.025em;",
  css: AILES_CSS,
  caption: "En sa mémoire",
  ornaments: orneAiles,
  hero: (h) => (
    <Scene top={34} side={0} min={844} bg="#F9F5EC">
      <Stage h={404} style={{ width: LARGE }}>
        <Ailes h={h} y={288} x={74} w={176} bas={366} />
        <Cadre
          h={h}
          at={[86, 20, 218, 350]}
          arche
          bg="#F9F5EC"
          focus="50% 24%"
          tone="#E5DAC3"
          ink="#35302A"
          size={34}
        />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 340, max: 66, r: 0.43 }}
        lead={22}
        line={{ color: OR[2], opacity: 1 }}
        style={{ ...SIDE, marginTop: 12 }}
      />
    </Scene>
  ),
});
