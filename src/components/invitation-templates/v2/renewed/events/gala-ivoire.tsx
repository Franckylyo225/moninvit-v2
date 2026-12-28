import { Photo, Scene, Stage, u } from "../kit";
import { Bloc, LARGE, PLEIN, defineMode } from "./mode";

// Ivoire Gravé : le carton d'autrefois, la photo en bandeau, deux filets.
export default defineMode({
  slug: "gala-ivoire",
  accent: "#80602A",
  colors: (acc) => ({
    bg: "#FBF6EA",
    ink: "#2C2620",
    acc,
    card: "#FFFFFF",
    band: "#EFE5CF",
    bink: "#2C2620",
  }),
  disp: "'Italiana',serif",
  body: "'Jost',sans-serif",
  google: ["Italiana", "Jost:wght@400;500;600;700"],
  vars: "--h2:42px;--fbs:46px;--scrs:32px;--nl:1.04;--nt:0em;",
  css: PLEIN,
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#FBF6EA">
      <Stage h={380} style={{ width: LARGE }}>
        <Photo h={h} focus="50% 26%" tone="#E6D8B9" ink="#2C2620" size={24} />
      </Stage>
      <div style={{ width: "100%", padding: `${u(30)} 24px 0` }}>
        <div
          style={{
            borderTop: `1px solid ${h.p.eb}`,
            borderBottom: `1px solid ${h.p.eb}`,
            padding: `${u(26)} 0 ${u(30)}`,
          }}
        >
          <Bloc h={h} fit={{ w: 334, max: 66, r: 0.47 }} />
        </div>
      </div>
    </Scene>
  ),
});
