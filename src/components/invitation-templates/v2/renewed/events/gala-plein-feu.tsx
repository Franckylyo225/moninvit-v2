import { Scene } from "../kit";
import { Bloc, FORT, Fond, PLEIN, SIDE, Voile, defineMode } from "./mode";

// Plein Feu : la photo occupe tout l'écran, le titre dans l'ombre.
export default defineMode({
  slug: "gala-plein-feu",
  accent: "#8A5A24",
  colors: (acc) => ({
    bg: "#FAF5EC",
    ink: "#241A12",
    acc,
    card: "#FFFFFF",
    band: "#241A12",
    bink: "#FAF5EC",
  }),
  disp: "'Bodoni Moda',serif",
  dw: 500,
  body: "'Jost',sans-serif",
  google: ["Bodoni Moda:ital,opsz,wght@1,6..96,500", "Jost:wght@400;500;600;700"],
  vars: "--h2:40px;--fbs:46px;--scrs:30px;--nl:.98;--nt:-.035em;",
  css:
    PLEIN +
    FORT +
    "§ .r-page{font-variation-settings:'opsz' 30}§ .r-names,§ .k-h2,§ .k-sig,§ .k-fbig{font-style:italic}",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} bottom={38} side={0} min={844} bg="#17100A" color="#FFF9EF">
      <Fond bg="#17100A" h={h} focus="50% 20%" tone="#3A2B1E" ink="#FFF9EF">
        <Voile bg="linear-gradient(rgba(23,16,10,.12),rgba(23,16,10,0) 36%,rgba(23,16,10,.82) 64%,rgba(23,16,10,.96))" />
      </Fond>
      <Bloc
        h={h}
        fit={{ w: 342, max: 84, r: 0.48 }}
        ink="#FFF9EF"
        cap="#F2D9AE"
        btn="#FFF9EF"
        btnInk="#241A12"
        style={{ ...SIDE, marginTop: "auto", paddingTop: 360 }}
      />
    </Scene>
  ),
});
