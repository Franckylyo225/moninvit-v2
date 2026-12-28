import { Photo, Scene, u } from "../kit";
import { FLEURS_CSS, Fleurs, angle, orneFleur } from "./fleurs";
import { Bloc, GAUCHE, LARGE, PLEIN, SIDE, defineMode } from "./mode";

// À l'Encre : le nom d'abord, en grand ; des chrysanthèmes au coin de la photo.
export default defineMode({
  slug: "hommage-encre",
  accent: "#34435C",
  colors: (acc) => ({
    bg: "#FAF9F5",
    ink: "#1C2330",
    acc,
    card: "#FFFFFF",
    band: "#1C2330",
    bink: "#FAF9F5",
  }),
  disp: "'Playfair Display',serif",
  dw: 400,
  body: "'Source Sans 3',sans-serif",
  google: ["Playfair Display", "Source Sans 3:wght@400;500;600;700"],
  vars: "--h2:36px;--fbs:42px;--scrs:27px;--nl:.98;--nt:-.03em;",
  css: FLEURS_CSS + GAUCHE + PLEIN,
  caption: "En sa mémoire",
  ornaments: orneFleur("chrys"),
  hero: (h) => (
    <Scene top={46} bottom={0} side={0} min={844} bg="#FAF9F5" align="left">
      <Bloc
        h={h}
        fit={{ w: 342, max: 82, r: 0.5 }}
        lead={21}
        line={{ margin: "20px 0 0", width: "100%" }}
        style={{ ...SIDE, paddingBottom: u(42) }}
      />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: LARGE,
          flex: "1 0 auto",
          minHeight: u(380),
        }}
      >
        <Photo h={h} focus="50% 26%" tone="#D5D9DF" ink="#1C2330" size={24} />
        <Fleurs
          id={`${h.id}-g`}
          g={angle("chrys")}
          flip="x"
          c={{
            p: ["#FFFFFF", "#F8F4E6", "#E6DBAE"],
            trait: "#C9C2A4",
            f: ["#5E7467", "#34503F"],
            or: "#CFA541",
          }}
          style={{ right: u(-20), top: u(-124), width: u(206) }}
          origin="88% 80%"
        />
      </div>
    </Scene>
  ),
});
