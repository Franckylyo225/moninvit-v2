import { Photo, Scene, u } from "../kit";
import { Doux, LARGE, SIDE, defineDoux } from "./doux";

// Le Faire-part : beaucoup d'air, des lettres fines, la photo en bas de page.
export default defineDoux({
  slug: "bapteme-faire-part",
  accent: "#566849",
  colors: (acc) => ({
    bg: "#F7F6EF",
    ink: "#333E2E",
    acc,
    card: "#FFFFFF",
    band: "#E3E7D8",
    bink: "#333E2E",
  }),
  disp: "'Italiana',serif",
  body: "'Mulish',sans-serif",
  google: ["Italiana", "Mulish:wght@400;500;600;700"],
  R: 2,
  vars: "--h2:39px;--fbs:46px;--scrs:30px;--nl:1;--nt:0em;",
  caption: "Son baptême",
  hero: (h) => (
    <Scene top={52} bottom={0} side={0} min={844} bg="#F7F6EF">
      <Doux
        h={h}
        fit={{ w: 336, max: 92, r: 0.5 }}
        gap={12}
        line={{}}
        style={{ ...SIDE, paddingBottom: 40 }}
      />
      <div style={{ position: "relative", width: LARGE, flex: "1 0 auto", minHeight: u(390) }}>
        <Photo h={h} focus="50% 28%" tone="#DDE2CF" ink="#333E2E" size={26} />
      </div>
    </Scene>
  ),
});
