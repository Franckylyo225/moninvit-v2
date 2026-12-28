import { Photo, Scene, Stage } from "../kit";
import { Doux, defineDoux } from "./doux";

// Nuit Douce : un bleu profond, une photo au calme, le prénom doré.
export default defineDoux({
  slug: "bapteme-nuit-douce",
  accent: "#E3C793",
  colors: (acc) => ({
    bg: "#1F2B45",
    ink: "#F9F3E6",
    acc,
    tx: "#DCDFE6",
    card: "#2A3753",
    band: "#2A3753",
    bink: "#F9F3E6",
  }),
  disp: "'Playfair Display',serif",
  dw: 400,
  body: "'Jost',sans-serif",
  google: ["Playfair Display:ital@1", "Jost:wght@400;500;600;700"],
  R: 2,
  vars: "--h2:36px;--fbs:42px;--scrs:28px;--nt:-.02em;",
  css: "§ .r-names,§ .k-h2,§ .d-age,§ .k-sig,§ .k-fbig{font-style:italic}",
  caption: "Son baptême",
  hero: (h) => (
    <Scene top={48} bg="#1F2B45" color="#F9F3E6">
      <Stage h={352} w={270}>
        <Photo h={h} focus="50% 30%" tone="#33425F" ink="#F9F3E6" size={30} />
      </Stage>
      <Doux
        h={h}
        fit={{ w: 340, max: 88, r: 0.5 }}
        cap="#DCDFE6"
        line={{}}
        gap={4}
        style={{ marginTop: 30 }}
        nameStyle={{ color: h.p.eb }}
      />
    </Scene>
  ),
});
