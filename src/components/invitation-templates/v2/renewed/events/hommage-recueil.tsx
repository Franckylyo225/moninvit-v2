import { Cta, Photo, Scene, u } from "../kit";
import { FLEURS_CSS, Fleurs, orneFleur, retombee } from "./fleurs";
import { Bloc, GAUCHE, PLEIN, SIDE, defineMode } from "./mode";

// Le Recueil : des lys retombent en haut de page, le nom en colonne, la photo en haute bande.
export default defineMode({
  slug: "hommage-recueil",
  accent: "#2F5A53",
  colors: (acc) => ({
    bg: "#EEF1EC",
    ink: "#1C302C",
    acc,
    card: "#FFFFFF",
    band: "#1C302C",
    bink: "#EEF1EC",
  }),
  disp: "'Playfair Display',serif",
  dw: 400,
  body: "'Mulish',sans-serif",
  google: ["Playfair Display:ital@1", "Mulish:wght@400;500;600;700"],
  vars: "--h2:36px;--fbs:42px;--scrs:28px;--nl:1.02;--nt:-.03em;",
  css:
    FLEURS_CSS +
    GAUCHE +
    PLEIN +
    "§ .r-names,§ .k-h2,§ .d-age,§ .k-sig,§ .k-fbig{font-style:italic}",
  caption: "En sa mémoire",
  ornaments: orneFleur("lys"),
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#EEF1EC" align="left">
      <div style={{ position: "relative", width: "100%", minHeight: u(670) }}>
        <div style={{ position: "relative", height: u(352) }}>
          <Fleurs
            id={`${h.id}-g`}
            g={retombee("lys", "rose")}
            c={{
              p: ["#FFFFFF", "#F8F8F2", "#DCE4CC"],
              trait: "#B9C4B4",
              f: ["#7F9C8E", "#4F7466"],
              or: "#D3A24A",
            }}
            style={{ left: u(-6), top: u(-10), width: u(204) }}
            origin="20% 0%"
          />
        </div>
        <Bloc
          h={h}
          fit={{ w: 196, max: 62, r: 0.5 }}
          lead={19}
          cta={false}
          line={{ margin: "22px 0 0" }}
          style={{ width: u(224), paddingLeft: 24, paddingRight: 4 }}
        />
        <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: u(154) }}>
          <Photo h={h} focus="50% 26%" tone="#C3D0C8" ink="#1C302C" size={44} />
        </div>
      </div>
      <div style={{ ...SIDE, paddingTop: 34 }}>
        <Cta h={h} />
      </div>
    </Scene>
  ),
});
