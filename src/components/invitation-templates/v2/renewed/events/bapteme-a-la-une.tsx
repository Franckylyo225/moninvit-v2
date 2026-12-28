import { Names, Photo, Scene, Stage, u } from "../kit";
import { Doux, LARGE, SIDE, defineDoux } from "./doux";

// À la Une : le prénom en titre de magazine, posé sur le haut de la photo.
export default defineDoux({
  slug: "bapteme-a-la-une",
  accent: "#665480",
  colors: (acc) => ({
    bg: "#F3F0F7",
    ink: "#372D48",
    acc,
    card: "#FFFFFF",
    band: "#E2DBEC",
    bink: "#372D48",
  }),
  disp: "'Playfair Display',serif",
  dw: 500,
  body: "'Figtree',sans-serif",
  google: ["Playfair Display:wght@500", "Figtree:wght@400;500;600;700"],
  R: 2,
  vars: "--h2:35px;--fbs:42px;--scrs:27px;--nl:.92;--nt:-.045em;",
  caption: "Son baptême",
  hero: (h) => (
    <Scene top={26} side={0} bg="#F3F0F7">
      <div style={{ position: "relative", zIndex: 2, width: "100%", padding: "0 18px" }}>
        <Names h={h} fit={{ w: 352, max: 150, r: 0.5, lines: 2 }} />
      </div>
      <Stage h={452} style={{ width: LARGE, marginTop: u(-34) }}>
        <Photo h={h} focus="50% 30%" tone="#D8CEE5" ink="#372D48" size={24}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(#F3F0F7,rgba(243,240,247,.72) 9%,rgba(243,240,247,0) 27%)",
            }}
          />
        </Photo>
      </Stage>
      <Doux
        h={h}
        name={false}
        fit={{ w: 340, max: 40 }}
        style={{ ...SIDE, paddingTop: 24 }}
        age={27}
      />
    </Scene>
  ),
});
