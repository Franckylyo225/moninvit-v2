import { Photo, Scene } from "../kit";
import { Bouton, Entete, Reperes, SIDE, Titre, definePro } from "./pro";

// Grand Format : la photo remplit la première page, le titre se pose en bas.
export default definePro({
  slug: "entreprise-grand-format",
  accent: "#1B2532",
  colors: (acc) => ({
    bg: "#FFFFFF",
    ink: "#161D27",
    acc,
    alt: "#F0F1F3",
    band: "#F0F1F3",
    bink: "#161D27",
  }),
  disp: "'Manrope',sans-serif",
  dw: 500,
  body: "'Manrope',sans-serif",
  google: ["Manrope:wght@400;500;600;700"],
  vars: "--h2:31px;--nl:1.06;--nt:-.035em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={0} bottom={34} side={0} min={800} bg="#161D27" color="#FFFFFF" align="left">
      <Photo
        h={h}
        at={h.photo ? undefined : [0, 0, 390, 430]}
        style={{ zIndex: -1 }}
        focus="50% 30%"
        tone="#2B3747"
        ink="#FFFFFF"
        size={22}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(rgba(14,18,25,.74),rgba(14,18,25,.1) 20%,rgba(14,18,25,.06) 36%,rgba(14,18,25,.8) 62%,rgba(14,18,25,.95))",
          }}
        />
      </Photo>
      <Entete h={h} />
      <div style={{ ...SIDE, width: "100%", marginTop: "auto", paddingTop: 300 }}>
        <Titre h={h} cap="#FFFFFF" fit={{ w: 336, max: 50, r: 0.54 }} />
        <Reperes h={h} line="rgba(255,255,255,.34)" muted="#D3D8DF" style={{ marginTop: 22 }} />
        <Bouton h={h} bg="#FFFFFF" ink="#161D27" />
      </div>
    </Scene>
  ),
});
