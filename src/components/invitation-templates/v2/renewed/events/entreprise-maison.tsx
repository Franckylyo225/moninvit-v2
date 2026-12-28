import { legible, mix } from "@/lib/link-card/color";
import { readableOn } from "@/lib/v2-style";
import { Photo, Scene, Stage, box } from "../kit";
import { Bouton, Entete, LARGE, SIDE, Titre, definePro } from "./pro";

// Maison : l'aplat prend la couleur de l'entreprise, la photo passe sur le papier.
export default definePro({
  slug: "entreprise-maison",
  accent: "#17463A",
  colors: (acc) => ({
    bg: "#F9F7F1",
    ink: "#1C2B26",
    acc,
    alt: "#EBE8DD",
    band: "#EBE8DD",
    bink: "#1C2B26",
  }),
  disp: "'Cormorant Garamond',serif",
  dw: 600,
  body: "'Figtree',sans-serif",
  google: ["Cormorant Garamond:wght@600", "Figtree:wght@400;500;600;700"],
  R: 2,
  Rb: "2px",
  vars: "--h2:39px;--nl:1;--nt:-.015em;",
  caption: "Vous êtes invité(e)",
  hero: (h) => {
    const fond = h.p.acc;
    const ink = readableOn(fond);
    const or = legible("#DCC38F", fond, 4.6);
    return (
      <Scene top={0} bottom={0} side={0} bg="#F9F7F1" color={ink} align="center">
        <div style={{ width: "100%", background: fond }}>
          <Entete h={h} />
          <div style={{ ...SIDE, paddingTop: 26 }}>
            <Titre h={h} cap={or} color={ink} fit={{ w: 336, max: 62, r: 0.42 }} gap={14} />
            {h.date ? (
              <p className="r-date" style={{ marginTop: 20 }}>
                {[h.date, h.time].filter(Boolean).join(", ")}
              </p>
            ) : null}
            {h.place ? (
              <p className="r-place" style={{ color: mix(ink, fond, 0.12) }}>
                {h.place}
              </p>
            ) : null}
            <Bouton h={h} bg={or} style={{ marginBottom: 34 }} />
          </div>
        </div>
        <Stage h={338} style={{ width: LARGE }}>
          <div style={{ ...box(0, 0, 390, 150), background: fond }} />
          <Photo
            h={h}
            at={[24, 0, 342, 320]}
            focus="50% 34%"
            tone="#DED8C6"
            ink="#1C2B26"
            size={26}
          />
        </Stage>
      </Scene>
    );
  },
});
