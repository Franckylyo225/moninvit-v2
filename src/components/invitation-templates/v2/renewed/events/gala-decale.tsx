import { Scene, Stage } from "../kit";
import { Bloc, FORT, GAUCHE, LARGE, PLEIN, Panneau, SIDE, defineMode } from "./mode";

// Décalé : la photo coupée en deux, l'une plus haut que l'autre.
export default defineMode({
  slug: "gala-decale",
  accent: "#8C2450",
  colors: (acc) => ({
    bg: "#F4E9EC",
    ink: "#3A1026",
    acc,
    card: "#FFFFFF",
    band: "#3A1026",
    bink: "#F4E9EC",
  }),
  disp: "'DM Serif Display',serif",
  body: "'Manrope',sans-serif",
  google: ["DM Serif Display", "Manrope:wght@400;500;600;700"],
  vars: "--h2:40px;--fbs:46px;--scrs:30px;--nl:.98;--nt:-.025em;",
  css: GAUCHE + PLEIN + FORT,
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#F4E9EC" align="left">
      <Stage h={480} style={{ width: LARGE }}>
        <Panneau
          h={h}
          at={[0, 0, 192, 420]}
          of={[0, 0, 390, 480]}
          focus="50% 24%"
          tone="#DDB9C6"
          ink="#3A1026"
          size={28}
        />
        <Panneau
          h={h}
          hidden
          at={[198, 44, 192, 436]}
          of={[0, 44, 390, 480]}
          focus="50% 24%"
          tone="#DDB9C6"
          ink="#3A1026"
          size={28}
        />
      </Stage>
      <Bloc h={h} fit={{ w: 342, max: 76, r: 0.5 }} caption={false} gap={18} style={SIDE} />
    </Scene>
  ),
});
