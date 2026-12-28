import { Photo, Scene } from "../kit";
import { Doux, SIDE, defineDoux } from "./doux";

// Clair-obscur : la photo remplit la première page, le prénom écrit dans l'ombre.
export default defineDoux({
  slug: "bapteme-clair-obscur",
  accent: "#7A5A38",
  colors: (acc) => ({
    bg: "#FBF7F0",
    ink: "#33271C",
    acc,
    card: "#FFFFFF",
    band: "#EDE2D1",
    bink: "#33271C",
  }),
  disp: "'Allura',cursive",
  body: "'Mulish',sans-serif",
  google: ["Allura", "Mulish:wght@400;500;600;700"],
  R: 2,
  vars: "--h2:50px;--fbs:62px;--scrs:40px;--digf:'Mulish',sans-serif;",
  css: "§ .k-ev time,§ .k-cddate,§ .d-age{font-family:var(--body);font-weight:500}",
  caption: "Son baptême",
  hero: (h) => (
    <Scene top={0} bottom={40} side={0} min={844} bg="#2A1E15" color="#FFF8EC">
      <Photo
        h={h}
        at={h.photo ? undefined : [0, 0, 390, 470]}
        style={{ zIndex: -1 }}
        focus="50% 24%"
        tone="#4A382A"
        ink="#FFF8EC"
        size={24}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(rgba(33,23,15,0) 42%,rgba(33,23,15,.78) 66%,rgba(33,23,15,.95))",
          }}
        />
      </Photo>
      <Doux
        h={h}
        fit={{ w: 340, max: 116, r: 0.36 }}
        ink="#FFF8EC"
        cap="#F3DDBB"
        btn="#FFF8EC"
        btnInk="#33271C"
        age={19}
        gap={4}
        style={{ ...SIDE, marginTop: "auto", paddingTop: 380 }}
      />
    </Scene>
  ),
});
