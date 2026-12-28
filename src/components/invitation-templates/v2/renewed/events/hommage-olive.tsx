import { legible, mix } from "@/lib/link-card/color";
import { readableOn } from "@/lib/v2-style";
import { Photo, Scene, Stage, u } from "../kit";
import { FLEURS_CSS, Fleurs, guirlande, orneFleur } from "./fleurs";
import { Bloc, LARGE, PLEIN, SIDE, defineMode } from "./mode";

// Olive : la couleur choisie en aplat, des roses blanches et de l'olivier à la jointure.
export default defineMode({
  slug: "hommage-olive",
  accent: "#474F38",
  colors: (acc) => ({
    bg: "#F5F4EC",
    ink: "#2C3222",
    acc,
    card: "#FFFFFF",
    band: "#DFE1D0",
    bink: "#2C3222",
  }),
  disp: "'Marcellus',serif",
  body: "'Mulish',sans-serif",
  google: ["Marcellus", "Mulish:wght@400;500;600;700"],
  vars: "--h2:34px;--fbs:38px;--scrs:27px;--nl:1.06;--nt:-.015em;",
  css: FLEURS_CSS + PLEIN,
  caption: "En sa mémoire",
  ornaments: orneFleur("rose"),
  hero: (h) => {
    const fond = h.p.acc;
    const ink = readableOn(fond);
    const ton = legible("#E6DFC4", fond, 4.6);
    return (
      <Scene top={0} side={0} min={844} bg={fond}>
        <Stage h={404} style={{ width: LARGE }}>
          <Photo h={h} focus="50% 26%" tone={mix(fond, "#FFFFFF", 0.22)} ink={ink} size={24} />
          <Fleurs
            id={`${h.id}-g`}
            g={guirlande("rose")}
            c={{
              p: ["#FFFFFF", "#FBF6E9", "#E9DDBE"],
              trait: "#CDBF9C",
              f: ["#A9B48A", "#7C8A60"],
              or: "#D9B25A",
            }}
            style={{ left: 0, bottom: u(-44), width: "100%" }}
            origin="50% 80%"
          />
        </Stage>
        <Bloc
          h={h}
          fit={{ w: 340, max: 58, r: 0.5 }}
          ink={ink}
          soft={ink}
          cap={ton}
          btn={ton}
          lead={21}
          line={{}}
          style={{ ...SIDE, paddingTop: u(62) }}
        />
      </Scene>
    );
  },
});
