import { legible, mix } from "@/lib/link-card/color";
import { readableOn } from "@/lib/v2-style";
import { Photo, Scene, Stage } from "../kit";
import { Doux, defineDoux } from "./doux";

// Sauge : la couleur choisie en fond, un filet clair autour de la photo.
export default defineDoux({
  slug: "bapteme-sauge",
  accent: "#5B6B52",
  colors: (acc) => ({
    bg: "#F6F6F0",
    ink: "#303A2B",
    acc,
    card: "#FFFFFF",
    band: "#E1E6DA",
    bink: "#303A2B",
  }),
  disp: "'Marcellus',serif",
  body: "'Mulish',sans-serif",
  google: ["Marcellus", "Mulish:wght@400;500;600;700"],
  R: 2,
  vars: "--h2:34px;--fbs:36px;--scrs:27px;--nl:1.06;--nt:.06em;",
  css: "§ .k-fbig{letter-spacing:.06em;text-transform:uppercase}",
  caption: "Son baptême",
  hero: (h) => {
    const fond = h.p.acc;
    const ink = readableOn(fond);
    const ton = legible("#F1E6CC", fond, 4.6);
    return (
      <Scene top={44} min={844} bg={fond}>
        <Stage
          h={392}
          w={310}
          style={{ outline: `1px solid ${mix(ton, fond, 0.3)}`, outlineOffset: 10 }}
        >
          <Photo h={h} focus="50% 30%" tone={mix(fond, "#FFFFFF", 0.18)} ink={ink} size={28} />
        </Stage>
        <Doux
          h={h}
          fit={{ w: 334, max: 68, r: 0.55, caps: true }}
          ink={ink}
          soft={mix(ink, fond, 0.06)}
          cap={ton}
          btn={ton}
          gap={8}
          style={{ marginTop: 36 }}
        />
      </Scene>
    );
  },
});
