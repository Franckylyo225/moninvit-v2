import { legible, mix } from "@/lib/link-card/color";
import { readableOn } from "@/lib/v2-style";
import { Photo, Scene, Stage } from "../kit";
import { Doux, LARGE, SIDE, defineDoux } from "./doux";

// Argile Rose : la photo en haut, la couleur pleine en bas.
export default defineDoux({
  slug: "bapteme-argile",
  accent: "#9C5744",
  colors: (acc) => ({
    bg: "#FCF4EF",
    ink: "#4A2A20",
    acc,
    card: "#FFFFFF",
    band: "#F2DDD2",
    bink: "#4A2A20",
  }),
  disp: "'Gilda Display',serif",
  body: "'Figtree',sans-serif",
  google: ["Gilda Display", "Figtree:wght@400;500;600;700"],
  R: 2,
  vars: "--h2:36px;--fbs:42px;--scrs:28px;--nt:-.02em;",
  caption: "Son baptême",
  hero: (h) => {
    const fond = h.p.acc;
    const ink = readableOn(fond);
    const ton = legible("#FBE0D2", fond, 4.6);
    return (
      <Scene top={0} side={0} min={844} bg={fond}>
        <Stage h={420} style={{ width: LARGE }}>
          <Photo h={h} focus="50% 30%" tone="#EBCDBE" ink="#4A2A20" size={24} />
        </Stage>
        <Doux
          h={h}
          fit={{ w: 340, max: 84, r: 0.5 }}
          ink={ink}
          soft={mix(ink, fond, 0.08)}
          cap={ton}
          btn={ton}
          style={{ ...SIDE, paddingTop: 30 }}
        />
      </Scene>
    );
  },
});
