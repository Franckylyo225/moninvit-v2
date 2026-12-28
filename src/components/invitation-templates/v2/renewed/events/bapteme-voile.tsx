import { Photo, Scene, Stage } from "../kit";
import { Doux, defineDoux } from "./doux";

// Voile Blanc : un tirage sous une large marge blanche, le prénom à la plume.
export default defineDoux({
  slug: "bapteme-voile",
  accent: "#85664A",
  colors: (acc) => ({
    bg: "#F6F3EE",
    ink: "#3B3531",
    acc,
    card: "#FFFFFF",
    band: "#EAE3D9",
    bink: "#3B3531",
  }),
  disp: "'Pinyon Script',cursive",
  body: "'Jost',sans-serif",
  google: ["Pinyon Script", "Jost:wght@400;500;600;700"],
  R: 2,
  vars: "--h2:46px;--fbs:56px;--scrs:38px;--digf:'Jost',sans-serif;",
  css: "§ .k-ev time,§ .k-cddate,§ .d-age{font-family:var(--body);font-weight:500}",
  caption: "Son baptême",
  hero: (h) => (
    <Scene top={36} bg="#F6F3EE">
      <Stage
        h={420}
        w={318}
        style={{ background: "#FFFFFF", boxShadow: "0 26px 50px -34px rgba(59,53,49,.55)" }}
      >
        <Photo
          h={h}
          at={[20, 20, 278, 356]}
          focus="50% 30%"
          tone="#EFE8DE"
          ink="#3B3531"
          size={34}
        />
      </Stage>
      <Doux h={h} fit={{ w: 340, max: 92, r: 0.4 }} age={19} gap={6} style={{ marginTop: 26 }} />
    </Scene>
  ),
});
