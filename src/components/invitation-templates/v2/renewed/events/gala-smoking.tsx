import { Photo, Scene, Stage, u } from "../kit";
import { Bloc, FORT, GAUCHE, PLEIN, defineMode } from "./mode";

// Smoking : noir, blanc cassé et une pointe d'or ; un titre de grande soirée.
export default defineMode({
  slug: "gala-smoking",
  accent: "#D9BD86",
  colors: (acc) => ({
    bg: "#0F0F10",
    ink: "#F7F2E9",
    acc,
    tx: "#DDD8CE",
    card: "#1C1C1E",
    band: "#1C1C1E",
    bink: "#F7F2E9",
  }),
  disp: "'Bodoni Moda',serif",
  dw: 500,
  body: "'Jost',sans-serif",
  google: ["Bodoni Moda:opsz,wght@6..96,500", "Jost:wght@400;500;600;700"],
  vars: "--h2:40px;--fbs:44px;--scrs:28px;--nl:.98;--nt:-.035em;",
  css: GAUCHE + PLEIN + FORT + "§ .r-page{font-variation-settings:'opsz' 30}",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={34} bottom={40} min={844} bg="#0F0F10" color="#F7F2E9" align="left">
      <Bloc h={h} fit={{ w: 342, max: 78, r: 0.49 }} sub={false} gap={10}>
        <Stage h={306} w={342} style={{ margin: `${u(24)} 0 0` }}>
          <Photo h={h} focus="50% 24%" tone="#2A2A2D" ink="#F7F2E9" size={30} />
        </Stage>
        {h.sub ? (
          <p className="m-host" style={{ marginTop: 20, color: h.p.eb }}>
            {h.sub}
          </p>
        ) : null}
      </Bloc>
    </Scene>
  ),
});
