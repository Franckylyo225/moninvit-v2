import { Scene, Stage } from "../kit";
import { Bloc, FORT, GAUCHE, LARGE, PLEIN, Panneau, SIDE, defineMode } from "./mode";

// Triptyque : une photo en trois panneaux décalés.
export default defineMode({
  slug: "anniv-triptyque",
  accent: "#0F645F",
  colors: (acc) => ({
    bg: "#F1EEE6",
    ink: "#14302F",
    acc,
    card: "#FFFFFF",
    band: "#14302F",
    bink: "#F1EEE6",
  }),
  disp: "'Syne',sans-serif",
  dw: 700,
  body: "'Figtree',sans-serif",
  google: ["Syne:wght@700", "Figtree:wght@400;500;600;700"],
  vars: "--h2:36px;--fbs:42px;--scrs:26px;--nl:.95;--nt:-.05em;",
  css: GAUCHE + PLEIN + FORT,
  caption: "On fête ça ensemble",
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#F1EEE6" align="left">
      <Stage h={510} style={{ width: LARGE }}>
        {[0, 1, 2].map((i) => (
          <Panneau
            key={i}
            h={h}
            hidden={i !== 1}
            at={[i * 132, [0, 34, 68][i], 126, 440]}
            of={[0, 0, 390, 510]}
            focus="50% 26%"
            tone="#BFD3CC"
            ink="#14302F"
            size={34}
          />
        ))}
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 338, max: 96, r: 0.68, lines: 2 }}
        caption={false}
        lead={30}
        gap={0}
        style={{ ...SIDE, paddingTop: 6 }}
      />
    </Scene>
  ),
});
