import { Photo, Scene, Stage } from "../kit";
import { Bloc, Cote, FORT, GAUCHE, LARGE, PLEIN, SIDE, defineMode, jour } from "./mode";

// Citron : un jaune franc, la photo au bord droit, la date dans la marge.
export default defineMode({
  slug: "anniv-citron",
  accent: "#2B2410",
  colors: (acc) => ({
    bg: "#F8DF62",
    ink: "#2B2410",
    acc,
    card: "#FDF3C0",
    band: "#2B2410",
    bink: "#F8DF62",
  }),
  disp: "'Bricolage Grotesque',sans-serif",
  dw: 700,
  body: "'Figtree',sans-serif",
  google: ["Bricolage Grotesque:opsz,wght@12..96,700", "Figtree:wght@400;500;600;700"],
  vars: "--h2:40px;--fbs:50px;--scrs:28px;--nl:.92;--nt:-.055em;",
  css: GAUCHE + PLEIN + FORT,
  caption: "On fête ça ensemble",
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#F8DF62" align="left">
      <Stage h={470} style={{ width: LARGE }}>
        {h.dd ? (
          <Cote x={24} y={26}>
            {jour(h)}
          </Cote>
        ) : null}
        <Photo
          h={h}
          at={[72, 0, 318, 470]}
          focus="50% 22%"
          tone="#EBC93C"
          ink="#2B2410"
          size={32}
        />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 344, max: 112, r: 0.53, lines: 2 }}
        caption={false}
        lead={30}
        gap={16}
        style={SIDE}
      />
    </Scene>
  ),
});
