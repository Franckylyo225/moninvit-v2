import { mix } from "@/lib/link-card/color";
import { Photo, Scene, Stage, u } from "../kit";
import { Bloc, FORT, GAUCHE, LARGE, PLEIN, SIDE, defineMode } from "./mode";

// L'Affiche : la photo en grand, le prénom en capitales qui mord dessus.
export default defineMode({
  slug: "anniv-affiche",
  accent: "#C93A1E",
  colors: (acc) => ({
    bg: "#FFF3E6",
    ink: "#2A1410",
    acc,
    card: "#FFFFFF",
    band: "#2A1410",
    bink: "#FFF3E6",
  }),
  disp: "'Anton',sans-serif",
  body: "'Figtree',sans-serif",
  google: ["Anton", "Figtree:wght@400;500;600;700"],
  vars: "--h2:42px;--fbs:54px;--scrs:30px;--nl:1.14;--nt:0em;",
  css: GAUCHE + PLEIN + FORT + "§ .k-h2,§ .k-fbig{text-transform:uppercase;line-height:1.22}",
  caption: "On fête ça ensemble",
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#FFF3E6" align="left">
      <Stage h={500} style={{ width: LARGE }}>
        <Photo h={h} focus="50% 22%" tone={mix(h.p.acc, "#FFF3E6", 0.3)} ink="#2A1410" size={30} />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 318, max: 128, r: 0.45, caps: true, lines: 2 }}
        caption={false}
        lead={30}
        style={{ ...SIDE, marginTop: u(-84) }}
        nameStyle={{
          margin: "0 0 0 -24px",
          width: "fit-content",
          padding: `${u(14)} ${u(20)} 0 24px`,
          background: "#FFF3E6",
          color: h.p.eb,
        }}
      />
    </Scene>
  ),
});
