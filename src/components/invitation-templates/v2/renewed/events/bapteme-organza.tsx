import { Photo, Scene } from "../kit";
import { Doux, defineDoux } from "./doux";

// Organza : un voile clair posé sur la photo, le texte au centre.
export default defineDoux({
  slug: "bapteme-organza",
  accent: "#85545E",
  colors: (acc) => ({
    bg: "#FBF6F4",
    ink: "#45302F",
    acc,
    card: "#FFFFFF",
    band: "#F0E1DD",
    bink: "#45302F",
  }),
  disp: "'Instrument Serif',serif",
  body: "'Instrument Sans',sans-serif",
  google: ["Instrument Serif:ital@0;1", "Instrument Sans:wght@400;500;600;700"],
  R: 2,
  vars: "--h2:41px;--fbs:50px;--scrs:32px;--nt:-.02em;",
  css: "§ .r-names,§ .k-sig,§ .k-fbig{font-style:italic}",
  caption: "Son baptême",
  hero: (h) => (
    <Scene top={0} bottom={26} side={24} min={844} bg="#EBD9D4">
      <Photo
        h={h}
        at={h.photo ? undefined : [0, 0, 390, 480]}
        style={{ zIndex: -1 }}
        focus="50% 22%"
        tone="#EBD9D4"
        ink="#45302F"
        size={24}
      />
      <Doux
        h={h}
        fit={{ w: 296, max: 88, r: 0.41 }}
        gap={2}
        style={{
          marginTop: "auto",
          padding: "28px 20px 30px",
          background: "rgba(255,250,248,.93)",
        }}
      />
      <div aria-hidden="true" style={{ order: -1, flex: "none", height: 440 }} />
    </Scene>
  ),
});
