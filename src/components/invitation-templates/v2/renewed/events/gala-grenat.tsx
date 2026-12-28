import { legible, mix } from "@/lib/link-card/color";
import { readableOn } from "@/lib/v2-style";
import { Photo, Scene, u } from "../kit";
import { Bloc, FORT, LARGE, PLEIN, SIDE, defineMode } from "./mode";

// Grenat : la couleur choisie en aplat, le titre en italique, la photo jusqu'au bord.
export default defineMode({
  slug: "gala-grenat",
  accent: "#6E1426",
  colors: (acc) => ({
    bg: "#FBF3EF",
    ink: "#3A0D17",
    acc,
    card: "#FFFFFF",
    band: acc,
    bink: "#FFFFFF",
  }),
  disp: "'Playfair Display',serif",
  dw: 500,
  body: "'Jost',sans-serif",
  google: ["Playfair Display:ital,wght@1,500", "Jost:wght@400;500;600;700"],
  vars: "--h2:38px;--fbs:44px;--scrs:30px;--nl:1;--nt:-.03em;",
  css: PLEIN + FORT + "§ .r-names,§ .k-h2,§ .k-sig,§ .k-fbig{font-style:italic}",
  caption: "Vous êtes invité(e)",
  hero: (h) => {
    const fond = h.p.acc;
    const ink = readableOn(fond);
    const ton = legible("#F3CDB9", fond, 4.6);
    return (
      <Scene top={42} bottom={0} side={0} min={844} bg={fond}>
        <Bloc
          h={h}
          fit={{ w: 340, max: 72, r: 0.5 }}
          ink={ink}
          soft={ink}
          cap={ton}
          btn={ton}
          style={{ ...SIDE, paddingBottom: u(38) }}
        />
        <div style={{ position: "relative", width: LARGE, flex: "1 0 auto", minHeight: u(400) }}>
          <Photo h={h} focus="50% 24%" tone={mix(fond, "#FFFFFF", 0.16)} ink={ink} size={26} />
        </div>
      </Scene>
    );
  },
});
