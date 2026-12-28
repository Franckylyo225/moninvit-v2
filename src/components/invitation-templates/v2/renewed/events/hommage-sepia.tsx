import { Scene, Stage } from "../kit";
import { AILES_CSS, Ailes, Cadre, OR, orneAiles } from "./ailes";
import { Bloc, LARGE, SIDE, defineMode } from "./mode";

// Sépia : un tirage ancien en arche, deux ailes ouvertes à ses pieds.
export default defineMode({
  slug: "hommage-sepia",
  accent: "#7A5232",
  colors: (acc) => ({
    bg: "#EDE3D3",
    ink: "#3B2A1E",
    acc,
    card: "#FBF7F0",
    band: "#DCCDB6",
    bink: "#3B2A1E",
  }),
  disp: "'Libre Caslon Display',serif",
  body: "'Mulish',sans-serif",
  google: ["Libre Caslon Display", "Mulish:wght@400;500;600;700"],
  vars: "--h2:38px;--fbs:44px;--scrs:29px;--nl:1;--nt:-.02em;",
  css: AILES_CSS + "§ .k-img{filter:sepia(.55) saturate(.8)}",
  caption: "En sa mémoire",
  ornaments: orneAiles,
  hero: (h) => (
    <Scene top={30} side={0} min={844} bg="#EDE3D3">
      <Stage h={438} style={{ width: LARGE }}>
        <Cadre
          h={h}
          at={[77, 10, 236, 330]}
          arche
          double
          bg="#FCF9F3"
          focus="50% 24%"
          tone="#DCCBB0"
          ink="#3B2A1E"
          size={32}
          imgStyle={{ filter: "sepia(.7) saturate(.75) contrast(1.02)" }}
        />
        <Ailes h={h} y={366} x={9} w={160} tilt={40} z={2} />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 340, max: 60, r: 0.46 }}
        lead={21}
        line={{ color: OR[2], opacity: 1 }}
        style={{ ...SIDE, marginTop: 6 }}
      />
    </Scene>
  ),
});
