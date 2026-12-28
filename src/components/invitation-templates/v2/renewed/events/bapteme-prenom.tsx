import { Photo, Scene, Stage } from "../kit";
import { Doux, defineDoux } from "./doux";

// Le Prénom : quelques lettres qui prennent toute la largeur, puis la photo.
export default defineDoux({
  slug: "bapteme-prenom",
  accent: "#96505A",
  colors: (acc) => ({
    bg: "#FAECE8",
    ink: "#4B2830",
    acc,
    card: "#FFF8F6",
    band: "#F3D9D3",
    bink: "#4B2830",
  }),
  disp: "'Bodoni Moda',serif",
  dw: 500,
  body: "'Figtree',sans-serif",
  google: ["Bodoni Moda:opsz,wght@6..96,500", "Figtree:wght@400;500;600;700"],
  R: 2,
  vars: "--h2:36px;--fbs:42px;--scrs:26px;--nl:.95;--nt:-.045em;",
  css: "§ .r-page{font-variation-settings:'opsz' 30}",
  caption: "Son baptême",
  hero: (h) => (
    <Scene top={34} bg="#FAECE8">
      <Doux
        h={h}
        fit={{ w: 346, max: 148, r: 0.49, lines: 2 }}
        gap={0}
        style={{ order: 0 }}
        age={24}
      >
        <Stage h={340} w={342} style={{ margin: "24px 0 24px" }}>
          <Photo h={h} focus="50% 30%" tone="#EFCFC8" ink="#4B2830" size={26} />
        </Stage>
      </Doux>
    </Scene>
  ),
});
