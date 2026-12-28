import { Photo, Scene, u } from "../kit";
import { Bloc, defineMode } from "./mode";

// Lignes d'Or : trois filets fins encadrent la soirée.
export default defineMode({
  slug: "gala-lignes-or",
  accent: "#DDBB77",
  colors: (acc) => ({
    bg: "#0D2A24",
    ink: "#F6EFDD",
    acc,
    tx: "#D6DDD4",
    card: "#173A32",
    band: "#173A32",
    bink: "#F6EFDD",
  }),
  disp: "'Marcellus',serif",
  body: "'Jost',sans-serif",
  google: ["Marcellus", "Jost:wght@400;500;600;700"],
  vars: "--h2:34px;--fbs:38px;--scrs:27px;--nl:1.1;--nt:.03em;",
  css: "§ .k-h2,§ .k-fbig{text-transform:uppercase}",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={16} bottom={16} side={16} min={844} bg="#0D2A24" color="#F6EFDD">
      <div
        style={{
          flex: "1 0 auto",
          width: "100%",
          display: "flex",
          border: `1px solid ${h.p.acc}`,
          padding: 5,
        }}
      >
        <div style={{ flex: 1, display: "flex", border: `1px solid ${h.p.acc}`, padding: 5 }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              border: `1px solid ${h.p.acc}`,
              paddingBottom: u(26),
            }}
          >
            <div style={{ position: "relative", width: "100%", height: u(396), flex: "none" }}>
              <Photo h={h} focus="50% 24%" tone="#1F4A40" ink="#F6EFDD" size={28} />
            </div>
            <Bloc
              h={h}
              fit={{ w: 288, max: 50, r: 0.56, caps: true }}
              style={{ padding: `${u(24)} 14px 0`, margin: "auto 0" }}
            />
          </div>
        </div>
      </div>
    </Scene>
  ),
});
