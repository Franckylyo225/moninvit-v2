import { mix } from "@/lib/link-card/color";
import { Scene } from "../kit";
import { Bloc, FORT, Fond, PLEIN, SIDE, Voile, defineMode } from "./mode";

// Bichrome : la photo passe dans la couleur choisie, comme une sérigraphie.
export default defineMode({
  slug: "anniv-duotone",
  accent: "#C2412D",
  colors: (acc) => ({
    bg: "#FFF0E4",
    ink: "#3A0F2B",
    acc,
    card: "#FFFFFF",
    band: "#3A0F2B",
    bink: "#FFE3D3",
  }),
  disp: "'Abril Fatface',serif",
  body: "'Figtree',sans-serif",
  google: ["Abril Fatface", "Figtree:wght@400;500;600;700"],
  vars: "--h2:42px;--fbs:52px;--scrs:30px;--nl:.94;--nt:-.025em;",
  css: PLEIN + FORT,
  caption: "On fête ça ensemble",
  hero: (h) => (
    <Scene top={0} bottom={36} side={0} min={844} bg="#3A0F2B" color="#FFF0E4">
      <Fond
        bg="#3A0F2B"
        h={h}
        focus="50% 22%"
        tone={mix(h.p.acc, "#FFD7BD", 0.45)}
        ink="#3A0F2B"
        imgStyle={{
          filter: "grayscale(1) brightness(2.1) contrast(1.05)",
          mixBlendMode: "multiply",
        }}
      >
        <Voile bg="#3A0F2B" style={{ mixBlendMode: "lighten" }} />
        <Voile bg="linear-gradient(rgba(58,15,43,0) 46%,rgba(58,15,43,.86) 70%,#3A0F2B 88%)" />
      </Fond>
      <Bloc
        h={h}
        fit={{ w: 346, max: 124, r: 0.54, lines: 2 }}
        ink="#FFF0E4"
        cap="#FFD0B5"
        btn="#FFF0E4"
        btnInk="#3A0F2B"
        caption={false}
        lead={34}
        style={{ ...SIDE, marginTop: "auto", paddingTop: 380 }}
      />
    </Scene>
  ),
});
