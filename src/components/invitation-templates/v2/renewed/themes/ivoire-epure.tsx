import { mix } from "@/lib/link-card/color";
import { Mark } from "../art";
import { Caption, Cta, defineTheme, Names, Photo, Scene, Stage, u, When } from "../kit";

/** Ivoire Épuré : la page de titre d'un livre. De très grands noms, une photo décalée, du silence. */
export default defineTheme({
  slug: "ivoire-epure",
  accent: "#1A1A1A",
  colors: (acc) => ({
    bg: "#F7F3EA",
    ink: "#1A1A1A",
    acc,
    card: "#FFFDF8",
    band: "#EBE4D4",
    bink: "#1A1A1A",
  }),
  disp: "'Instrument Serif',serif",
  body: "'Figtree',sans-serif",
  google: ["Instrument+Serif:ital@0;1", "Figtree:wght@400;500;600;700"],
  R: 0,
  Rb: "0px",
  vars: "--h2:46px;--fbs:52px;--scrs:38px;",
  caption: "Nous vous invitons à célébrer",
  rsvp: "net",
  ornaments: {
    mark: (
      <Mark w={60}>
        <path d="M0 19h60v2H0z" />
      </Mark>
    ),
  },
  hero: (h) => (
    <Scene top={36} bottom={44} align="left" bg={h.p.bg} color={h.p.ink}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 24,
          width: "100%",
          paddingBottom: 14,
          borderBottom: `1.5px solid ${h.p.ink}`,
        }}
      >
        <Caption
          h={h}
          style={{
            letterSpacing: 0,
            textTransform: "none",
            fontSize: 15.5,
            maxWidth: 170,
            textWrap: "wrap",
          }}
        />
        {h.dd ? (
          <span
            aria-hidden="true"
            style={{ fontWeight: 600, fontSize: 15.5, whiteSpace: "nowrap" }}
          >
            {h.dd}.{h.mm}.{h.yyyy}
          </span>
        ) : null}
      </div>
      <Names
        h={h}
        fit={{ w: 338, max: 116, r: 0.4 }}
        amp="et"
        ampColor={h.p.sig}
        ampStyle={{ fontStyle: "italic", fontSize: ".5em", lineHeight: 0.9, paddingLeft: u(4) }}
        style={{ margin: "16px 0 0", "--nl": 0.86, "--nt": "-.035em" } as React.CSSProperties}
      />
      <Stage h={272} style={{ marginTop: u(22), marginLeft: -24 }}>
        <Photo
          h={h}
          at={[104, 0, 286, 272]}
          tone={mix(h.p.bg, h.p.ink, 0.1)}
          ink={h.p.ink}
          focus="50% 26%"
        />
      </Stage>
      <When h={h} style={{ marginTop: 24 }} dateStyle={{ fontSize: 19 }} />
      <Cta h={h} style={{ marginTop: 20 }} />
    </Scene>
  ),
});
