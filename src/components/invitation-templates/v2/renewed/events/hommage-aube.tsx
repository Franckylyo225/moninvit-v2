import { Scene, Stage } from "../kit";
import { AILES_CSS, Ailes, Cadre, OR, Plumes, Rayons, orneAiles } from "./ailes";
import { Bloc, LARGE, SIDE, defineMode } from "./mode";

// Aube : une grande arche dans la lumière, des ailes levées et des plumes qui tombent.
export default defineMode({
  slug: "hommage-aube",
  accent: "#8A5236",
  colors: (acc) => ({
    bg: "#FBF1E8",
    ink: "#3C2A20",
    acc,
    card: "#FFFFFF",
    band: "#F0DCCB",
    bink: "#3C2A20",
  }),
  disp: "'Fraunces',serif",
  dw: 300,
  body: "'Mulish',sans-serif",
  google: ["Fraunces:opsz,wght@9..144,300", "Mulish:wght@400;500;600;700"],
  vars: "--h2:35px;--fbs:40px;--scrs:27px;--nl:1;--nt:-.04em;",
  css: AILES_CSS,
  caption: "En sa mémoire",
  ornaments: orneAiles,
  hero: (h) => (
    <Scene top={16} side={0} min={844} bg="linear-gradient(#F9DDC4,#FDEFE0 34%,#FBF1E8 60%)">
      <Stage h={456} style={{ width: LARGE }}>
        <Rayons y={190} r={250} color="#FFFFFF" o={0.9} />
        <Ailes h={h} y={334} x={76} w={204} tilt={-8} souple />
        <Cadre
          h={h}
          at={[82, 58, 226, 368]}
          arche
          double
          jeu={8}
          bg="#FFF8F0"
          focus="50% 24%"
          tone="#EBD0BC"
          ink="#3C2A20"
          size={34}
        />
        <Plumes
          at={[
            [34, 40, 0],
            [330, 10, 5.5],
            [58, 90, 10],
          ]}
        />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 340, max: 60, r: 0.5 }}
        lead={20}
        line={{ color: OR[2], opacity: 1 }}
        style={{ ...SIDE, marginTop: 14 }}
      />
    </Scene>
  ),
});
