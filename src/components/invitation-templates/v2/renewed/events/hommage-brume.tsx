import { Photo, Scene, Stage, u } from "../kit";
import { FLEURS_CSS, Fleurs, guirlande, orneFleur } from "./fleurs";
import { Bloc, LARGE, SIDE, Voile, defineMode } from "./mode";

// Brume : la photo s'efface dans un gris-bleu clair, une guirlande de lys au bas.
export default defineMode({
  slug: "hommage-brume",
  accent: "#4B6274",
  colors: (acc) => ({
    bg: "#E8EDF0",
    ink: "#26343F",
    acc,
    card: "#F8FAFB",
    band: "#D5DEE4",
    bink: "#26343F",
  }),
  disp: "'Libre Caslon Display',serif",
  body: "'Source Sans 3',sans-serif",
  google: ["Libre Caslon Display", "Source Sans 3:wght@400;500;600;700"],
  vars: "--h2:38px;--fbs:44px;--scrs:29px;--nl:1;--nt:-.02em;",
  css: FLEURS_CSS,
  caption: "En sa mémoire",
  ornaments: orneFleur("lys"),
  hero: (h) => (
    <Scene top={0} side={0} bottom={164} min={844} bg="#E8EDF0">
      <Stage h={418} style={{ width: LARGE }}>
        <Photo
          h={h}
          focus="50% 26%"
          tone="#C5D1D9"
          ink="#26343F"
          size={26}
          imgStyle={{ filter: "saturate(.45)" }}
        >
          <Voile bg="linear-gradient(rgba(232,237,240,0) 46%,rgba(232,237,240,.78) 80%,#E8EDF0 98%)" />
        </Photo>
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 340, max: 64, r: 0.46 }}
        lead={21}
        line={{}}
        style={{ ...SIDE, marginTop: u(-52) }}
      />
      <Fleurs
        id={`${h.id}-g`}
        g={guirlande("lys", "rose")}
        c={{
          p: ["#FFFFFF", "#F6F8F8", "#D6DFD2"],
          trait: "#B4C2C6",
          f: ["#8CA3A8", "#5F7C86"],
          or: "#D3A24A",
        }}
        style={{ left: 0, bottom: u(16), width: "100%" }}
        origin="50% 100%"
      />
    </Scene>
  ),
});
