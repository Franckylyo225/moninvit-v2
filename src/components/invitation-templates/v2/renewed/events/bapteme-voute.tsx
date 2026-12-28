import { Photo, Scene, Stage, u } from "../kit";
import { Doux, defineDoux } from "./doux";

// Sous la Voûte : une seule courbe, celle du haut de la photo.
export default defineDoux({
  slug: "bapteme-voute",
  accent: "#83622F",
  colors: (acc) => ({
    bg: "#F9F4EA",
    ink: "#443825",
    acc,
    card: "#FFFFFF",
    band: "#ECE1CB",
    bink: "#443825",
  }),
  disp: "'Cormorant Garamond',serif",
  dw: 500,
  body: "'Mulish',sans-serif",
  google: ["Cormorant Garamond:wght@500", "Mulish:wght@400;500;600;700"],
  vars: "--h2:41px;--fbs:50px;--scrs:32px;--nt:-.025em;",
  caption: "Son baptême",
  hero: (h) => (
    <Scene top={36} bg="#F9F4EA">
      <Stage h={424} w={310}>
        <Photo
          h={h}
          focus="50% 30%"
          tone="#E9DCC2"
          ink="#443825"
          size={28}
          style={{ borderRadius: `${u(155)} ${u(155)} 0 0` }}
        />
      </Stage>
      <Doux h={h} fit={{ w: 340, max: 90, r: 0.43 }} gap={0} style={{ marginTop: 24 }} />
    </Scene>
  ),
});
