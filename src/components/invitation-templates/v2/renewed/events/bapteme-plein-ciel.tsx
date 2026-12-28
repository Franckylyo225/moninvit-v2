import { Photo, Scene, Stage } from "../kit";
import { Doux, LARGE, SIDE, defineDoux } from "./doux";

// Plein Ciel : la photo se dissout dans un bleu très pâle, le prénom en italique.
export default defineDoux({
  slug: "bapteme-plein-ciel",
  accent: "#3F6A84",
  colors: (acc) => ({ bg: "#EEF4F8", ink: "#243D4C", acc, band: "#D9E6EF", bink: "#243D4C" }),
  disp: "'Cormorant Garamond',serif",
  dw: 500,
  body: "'Figtree',sans-serif",
  google: ["Cormorant Garamond:ital,wght@1,500", "Figtree:wght@400;500;600;700"],
  vars: "--h2:42px;--fbs:50px;--scrs:32px;",
  css: "§ .r-names,§ .k-h2,§ .d-age,§ .k-sig,§ .k-fbig{font-style:italic}",
  caption: "Son baptême",
  hero: (h) => (
    <Scene top={0} side={0} bg="#EEF4F8">
      <Stage h={466} style={{ width: LARGE }}>
        <Photo h={h} focus="50% 30%" tone="#CFDFEA" ink="#243D4C" size={24}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(rgba(238,244,248,0) 52%,rgba(238,244,248,.72) 82%,#EEF4F8 99%)",
            }}
          />
        </Photo>
      </Stage>
      <Doux h={h} fit={{ w: 340, max: 96, r: 0.4 }} gap={0} style={{ ...SIDE, marginTop: -38 }} />
    </Scene>
  ),
});
