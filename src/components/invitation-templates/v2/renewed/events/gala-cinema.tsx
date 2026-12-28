import { Photo, Scene, Stage, u } from "../kit";
import { Bloc, LARGE, SIDE, defineMode } from "./mode";

// Cinéma : une image panoramique sur fond noir, le titre comme un générique.
export default defineMode({
  slug: "gala-cinema",
  accent: "#E0A458",
  colors: (acc) => ({
    bg: "#0B0C0E",
    ink: "#F4F1EA",
    acc,
    tx: "#D5D3CD",
    card: "#17191D",
    band: "#17191D",
    bink: "#F4F1EA",
  }),
  disp: "'Cinzel',serif",
  dw: 500,
  body: "'Jost',sans-serif",
  google: ["Cinzel:wght@500", "Jost:wght@400;500;600;700"],
  vars: "--h2:32px;--fbs:36px;--scrs:25px;--nl:1.12;--nt:.02em;",
  css: "§ .k-fig{padding-left:0;padding-right:0}§ .k-fig .k-img{height:230px;border-radius:0}",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={96} side={0} min={844} bg="#0B0C0E" color="#F4F1EA">
      {h.sub ? (
        <p className="m-host" style={{ ...SIDE, color: h.p.eb }}>
          {h.sub}
        </p>
      ) : null}
      <Stage h={252} style={{ width: LARGE, margin: `${u(30)} 0 ${u(34)}` }}>
        <Photo h={h} focus="50% 26%" tone="#24272D" ink="#F4F1EA" size={22} />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 338, max: 56, r: 0.6, caps: true }}
        sub={false}
        cap="#D5D3CD"
        style={SIDE}
        line={{ color: h.p.eb }}
      />
    </Scene>
  ),
});
