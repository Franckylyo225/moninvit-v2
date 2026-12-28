import { Photo, Scene, Stage, u } from "../kit";
import { Bloc, LARGE, PLEIN, SIDE, Voile, defineMode } from "./mode";

// Grand Soir : la photo se fond dans un bordeaux profond, le prénom à la plume.
export default defineMode({
  slug: "anniv-grand-soir",
  accent: "#E6BE82",
  colors: (acc) => ({
    bg: "#2B0E17",
    ink: "#FBEFE2",
    acc,
    tx: "#E8D6CC",
    card: "#3A1621",
    band: "#3A1621",
    bink: "#FBEFE2",
  }),
  disp: "'Great Vibes',cursive",
  body: "'Jost',sans-serif",
  google: ["Great Vibes", "Jost:wght@400;500;600;700"],
  vars: "--h2:52px;--fbs:66px;--scrs:42px;--digf:'Jost',sans-serif;",
  css: PLEIN + "§ .k-ev time,§ .k-cddate,§ .d-age{font-family:var(--body);font-weight:500}",
  caption: "On fête ça ensemble",
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#2B0E17" color="#FBEFE2">
      <Stage h={520} style={{ width: LARGE }}>
        <Photo h={h} focus="50% 24%" tone="#54202E" ink="#FBEFE2" size={28}>
          <Voile bg="linear-gradient(rgba(43,14,23,0) 50%,rgba(43,14,23,.8) 80%,#2B0E17 98%)" />
        </Photo>
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 336, max: 116, r: 0.46, lines: 2 }}
        caption={false}
        cap="#FBEFE2"
        gap={0}
        lead={22}
        style={{ ...SIDE, marginTop: u(-96) }}
        nameStyle={{ color: h.p.eb }}
      />
    </Scene>
  ),
});
