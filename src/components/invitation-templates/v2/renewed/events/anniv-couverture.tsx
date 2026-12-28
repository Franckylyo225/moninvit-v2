import { Names, Scene } from "../kit";
import { Bloc, FORT, Fond, GAUCHE, PLEIN, SIDE, Voile, defineMode } from "./mode";

// La Couverture : la photo plein écran, le prénom en titre de magazine.
export default defineMode({
  slug: "anniv-couverture",
  accent: "#A3123F",
  colors: (acc) => ({
    bg: "#FBF4F1",
    ink: "#2A1018",
    acc,
    card: "#FFFFFF",
    band: "#2A1018",
    bink: "#FBF4F1",
  }),
  disp: "'Bodoni Moda',serif",
  dw: 600,
  body: "'Figtree',sans-serif",
  google: ["Bodoni Moda:opsz,wght@6..96,600", "Figtree:wght@400;500;600;700"],
  vars: "--h2:40px;--fbs:50px;--scrs:28px;--nl:.92;--nt:-.05em;",
  css: GAUCHE + PLEIN + FORT + "§ .r-page{font-variation-settings:'opsz' 24}",
  caption: "On fête ça ensemble",
  hero: (h) => (
    <Scene top={22} bottom={34} side={0} min={844} bg="#2A1018" color="#FFFFFF" align="left">
      <Fond bg="#2A1018" h={h} focus="50% 20%" tone="#5A2436" ink="#FFFFFF">
        <Voile bg="linear-gradient(rgba(30,8,16,.74),rgba(30,8,16,.3) 20%,rgba(30,8,16,0) 32%,rgba(30,8,16,0) 48%,rgba(30,8,16,.82) 74%,rgba(30,8,16,.94))" />
      </Fond>
      <div style={{ width: "100%", padding: "0 18px", textAlign: "center" }}>
        <Names h={h} fit={{ w: 354, max: 140, r: 0.53, lines: 2 }} color="#FFFFFF" />
      </div>
      <Bloc
        h={h}
        fit={{ w: 340, max: 40 }}
        name={false}
        caption={false}
        ink="#FFFFFF"
        cap="#FFFFFF"
        btn="#FFFFFF"
        btnInk="#2A1018"
        lead={52}
        style={{ ...SIDE, marginTop: "auto", paddingTop: 260 }}
      />
    </Scene>
  ),
});
