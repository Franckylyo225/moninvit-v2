import { Photo, Scene, Stage, box } from "../kit";
import { Bloc, LARGE, PLEIN, SIDE, Voile, defineMode } from "./mode";

// Reflet : la photo se mire dans un sol laqué.
export default defineMode({
  slug: "gala-reflet",
  accent: "#BFD0E2",
  colors: (acc) => ({
    bg: "#10171F",
    ink: "#F1F4F7",
    acc,
    tx: "#D3DAE1",
    card: "#1B242E",
    band: "#1B242E",
    bink: "#F1F4F7",
  }),
  disp: "'Italiana',serif",
  body: "'Jost',sans-serif",
  google: ["Italiana", "Jost:wght@400;500;600;700"],
  vars: "--h2:42px;--fbs:46px;--scrs:32px;--nl:1.02;--nt:0em;",
  css: PLEIN,
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#10171F" color="#F1F4F7">
      <Stage h={478} style={{ width: LARGE }}>
        <Photo
          h={h}
          at={[46, 36, 298, 336]}
          focus="50% 24%"
          tone="#2B3846"
          ink="#F1F4F7"
          size={28}
        />
        <div aria-hidden="true" style={{ ...box(46, 375, 298, 140), overflow: "hidden" }}>
          <div style={{ ...box(0, 0, 298, 336), transform: "scaleY(-1)" }}>
            <Photo h={{ ...h, initials: "" }} focus="50% 24%" tone="#2B3846" ink="#F1F4F7" />
          </div>
          <Voile bg="linear-gradient(rgba(16,23,31,.2),rgba(16,23,31,.72) 46%,#10171F 94%)" />
        </div>
      </Stage>
      <Bloc h={h} fit={{ w: 340, max: 68, r: 0.47 }} style={SIDE} />
    </Scene>
  ),
});
