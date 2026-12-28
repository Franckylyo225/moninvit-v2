import { Photo, Scene, Stage } from "../kit";
import { Bloc, PLEIN, Voile, defineMode } from "./mode";

// Velours : la photo nette posée sur elle-même, floue et assombrie.
export default defineMode({
  slug: "gala-velours",
  accent: "#E9BFA8",
  colors: (acc) => ({
    bg: "#2A1320",
    ink: "#FBF0EA",
    acc,
    tx: "#E6D6D3",
    card: "#3A1D2D",
    band: "#3A1D2D",
    bink: "#FBF0EA",
  }),
  disp: "'Cormorant Garamond',serif",
  dw: 500,
  body: "'Mulish',sans-serif",
  google: ["Cormorant Garamond:ital,wght@1,500", "Mulish:wght@400;500;600;700"],
  vars: "--h2:46px;--fbs:52px;--scrs:34px;--nl:.94;--nt:-.03em;",
  css: PLEIN + "§ .r-names,§ .k-h2,§ .k-sig,§ .k-fbig{font-style:italic}",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={44} min={844} bg="#2A1320" color="#FBF0EA">
      {h.photo ? (
        <div
          className="m-flou"
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, zIndex: -1 }}
        >
          <Photo h={h} focus="50% 30%" tone="#2A1320" />
          <Voile bg="linear-gradient(rgba(42,19,32,.58),rgba(42,19,32,.84) 56%,#2A1320)" />
        </div>
      ) : null}
      <Stage h={392} w={300} style={{ boxShadow: "0 30px 60px -24px rgba(0,0,0,.7)" }}>
        <Photo h={h} focus="50% 24%" tone="#4B2A3D" ink="#FBF0EA" size={30} />
      </Stage>
      <Bloc h={h} fit={{ w: 338, max: 78, r: 0.41 }} style={{ marginTop: 26 }} />
    </Scene>
  ),
});
