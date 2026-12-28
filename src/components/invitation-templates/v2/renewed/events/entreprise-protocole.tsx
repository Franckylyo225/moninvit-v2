import { Caption, Names, Photo, Scene, Stage, u } from "../kit";
import { Bouton, definePro } from "./pro";

// Protocole : le carton officiel, centré, dans un double filet.
export default definePro({
  slug: "entreprise-protocole",
  accent: "#7F5F2C",
  colors: (acc) => ({
    bg: "#FCFAF4",
    ink: "#2A2620",
    acc,
    alt: "#F0EADC",
    band: "#F0EADC",
    bink: "#2A2620",
  }),
  disp: "'EB Garamond',serif",
  dw: 500,
  body: "'EB Garamond',serif",
  google: ["EB Garamond:wght@400;500;600;700"],
  R: 0,
  Rb: "0px",
  vars: "--h2:36px;--nl:1.06;--nt:-.01em;",
  css: "§ .k-body,§ .r-date,§ .r-place,§ .r-cta,§ .k-btn,§ .k-btn2{font-size:18px}§ .k-p{font-size:18.5px}",
  caption: "Vous êtes invité(e)",
  hero: (h) => (
    <Scene top={16} bottom={16} side={16} bg="#F3EDE0">
      <div
        style={{
          flex: 1,
          display: "flex",
          width: "100%",
          padding: 5,
          background: "#FCFAF4",
          border: `1px solid ${h.p.eb}`,
        }}
      >
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: `${u(26)} 18px ${u(30)}`,
            border: `1px solid ${h.p.eb}`,
          }}
        >
          {h.sub ? (
            <p
              style={{
                margin: "0 0 20px",
                fontWeight: 600,
                fontSize: 20,
                lineHeight: 1.25,
                textWrap: "balance",
              }}
            >
              {h.sub}
            </p>
          ) : null}
          <Stage h={216} w={304}>
            <Photo h={h} focus="50% 34%" tone="#EAE1CD" ink="#2A2620" size={26} />
          </Stage>
          <Caption h={h} color={h.p.eb} style={{ marginTop: 28, fontSize: 18, fontWeight: 500 }} />
          <Names h={h} fit={{ w: 298, max: 48, r: 0.44 }} style={{ margin: "10px 0 0" }} />
          <span
            aria-hidden="true"
            style={{ width: 56, height: 1, margin: "22px 0 20px", background: h.p.eb }}
          />
          {h.date ? (
            <p className="r-date" style={{ fontSize: 19 }}>
              {[h.date, h.time].filter(Boolean).join(", ")}
            </p>
          ) : null}
          {h.place ? <p className="r-place">{h.place}</p> : null}
          <Bouton h={h} style={{ marginTop: 26 }} />
        </div>
      </div>
    </Scene>
  ),
});
