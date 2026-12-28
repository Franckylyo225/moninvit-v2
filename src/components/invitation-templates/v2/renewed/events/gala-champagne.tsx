import { Photo, Scene, Stage } from "../kit";
import { Bloc, Cote, FORT, GAUCHE, LARGE, PLEIN, SIDE, defineMode, jour } from "./mode";

// Champagne : la photo haute au bord droit, la date en marge, de fines lettres.
export default defineMode({
  slug: "gala-champagne",
  accent: "#74491C",
  colors: (acc) => ({
    bg: "#EFE2CB",
    ink: "#33261A",
    acc,
    card: "#FBF6EC",
    band: "#33261A",
    bink: "#EFE2CB",
  }),
  disp: "'Cormorant Garamond',serif",
  dw: 500,
  body: "'Mulish',sans-serif",
  google: ["Cormorant Garamond:wght@500", "Mulish:wght@400;500;600;700"],
  vars: "--h2:44px;--fbs:50px;--scrs:32px;--nl:.94;--nt:-.035em;",
  css: GAUCHE + PLEIN + FORT,
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#EFE2CB" align="left">
      <Stage h={456} style={{ width: LARGE }}>
        {h.dd ? (
          <Cote x={24} y={28} color={h.p.eb}>
            {jour(h)}
          </Cote>
        ) : null}
        <Photo
          h={h}
          at={[72, 28, 318, 428]}
          focus="50% 24%"
          tone="#DBC6A0"
          ink="#33261A"
          size={30}
        />
      </Stage>
      <Bloc h={h} fit={{ w: 344, max: 84, r: 0.43 }} caption={false} gap={20} style={SIDE} />
    </Scene>
  ),
});
