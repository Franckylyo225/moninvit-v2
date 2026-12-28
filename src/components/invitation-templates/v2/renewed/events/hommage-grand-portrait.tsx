import { Scene, u } from "../kit";
import { FLEURS_CSS, Fleurs, angle, orneFleur } from "./fleurs";
import { Bloc, Fond, GAUCHE, GRIS, PLEIN, SIDE, Voile, defineMode } from "./mode";

// Grand Portrait : noir et blanc plein écran, une gerbe de lys blancs dans l'ombre.
export default defineMode({
  slug: "hommage-grand-portrait",
  accent: "#5B5148",
  colors: (acc) => ({
    bg: "#F6F4F1",
    ink: "#1D1A18",
    acc,
    card: "#FFFFFF",
    band: "#1D1A18",
    bink: "#F6F4F1",
  }),
  disp: "'Cormorant Garamond',serif",
  dw: 500,
  body: "'Mulish',sans-serif",
  google: ["Cormorant Garamond:wght@500", "Mulish:wght@400;500;600;700"],
  vars: "--h2:42px;--fbs:48px;--scrs:31px;--nl:.94;--nt:-.03em;",
  css: FLEURS_CSS + GAUCHE + PLEIN + "§ .k-img{filter:grayscale(1)}",
  caption: "En sa mémoire",
  ornaments: orneFleur("lys"),
  hero: (h) => (
    <Scene top={0} bottom={36} side={0} min={844} bg="#141210" color="#FFFFFF" align="left">
      <Fond bg="#141210" h={h} focus="50% 22%" tone="#3A3531" ink="#FFFFFF" imgStyle={GRIS}>
        <Voile bg="linear-gradient(rgba(20,18,16,0) 38%,rgba(20,18,16,.8) 62%,rgba(20,18,16,.95))" />
      </Fond>
      <div style={{ position: "relative", width: "100%", marginTop: "auto", paddingTop: u(400) }}>
        <Fleurs
          id={`${h.id}-g`}
          g={angle("lys")}
          flip="x"
          c={{
            p: ["#FFFFFF", "#F1F0EC", "#C9CDBE"],
            trait: "#A9A9A0",
            f: ["#77806F", "#4C5547"],
            or: "#D9A945",
          }}
          style={{ right: u(-24), top: u(196), width: u(214) }}
          origin="88% 80%"
        />
        <Bloc
          h={h}
          fit={{ w: 342, max: 86, r: 0.43 }}
          ink="#FFFFFF"
          cap="#EFE7DC"
          btn="#FFFFFF"
          btnInk="#1D1A18"
          lead={22}
          line={{ margin: "18px 0 0" }}
          style={SIDE}
        />
      </div>
    </Scene>
  ),
});
