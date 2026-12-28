import { legible, mix } from "@/lib/link-card/color";
import { readableOn } from "@/lib/v2-style";
import { Photo, Scene, u } from "../kit";
import { Bloc, GAUCHE, PLEIN, defineMode } from "./mode";

// Cobalt : la couleur choisie en aplat, le texte au-dessus, la photo dans l'angle.
export default defineMode({
  slug: "anniv-cobalt",
  accent: "#1D3FC4",
  colors: (acc) => ({
    bg: "#F3F5FD",
    ink: "#101B4A",
    acc,
    card: "#FFFFFF",
    band: acc,
    bink: "#FFFFFF",
  }),
  disp: "'Unbounded',sans-serif",
  dw: 600,
  body: "'Figtree',sans-serif",
  google: ["Unbounded:wght@600", "Figtree:wght@400;500;600;700"],
  vars: "--h2:28px;--fbs:32px;--scrs:22px;--nl:1.04;--nt:-.045em;",
  css: GAUCHE + PLEIN + "§ .k-cdd b{font-size:104px}§ .k-cdr b{font-size:32px}",
  caption: "On fête ça ensemble",
  hero: (h) => {
    const fond = h.p.acc;
    const ink = readableOn(fond);
    const vif = legible("#FFD9E4", fond, 4.6);
    return (
      <Scene top={36} bottom={0} min={844} bg={fond} align="left">
        <Bloc
          h={h}
          fit={{ w: 342, max: 74, r: 0.72, lines: 2 }}
          ink={ink}
          soft={ink}
          cap={vif}
          btn={vif}
          caption={false}
          gap={0}
          lead={24}
        />
        <div
          style={{
            position: "relative",
            flex: "1 0 auto",
            minHeight: u(420),
            width: u(318),
            margin: `${u(34)} -24px 0 auto`,
          }}
        >
          <Photo h={h} focus="50% 24%" tone={mix(fond, "#FFFFFF", 0.2)} ink={ink} size={30} />
        </div>
      </Scene>
    );
  },
});
