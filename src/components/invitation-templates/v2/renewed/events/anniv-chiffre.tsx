import { Cta, Photo, Scene, u } from "../kit";
import { Bloc, FORT, GAUCHE, PLEIN, SIDE, defineMode } from "./mode";

// Dans le Chiffre : la photo remplit l'âge, écrit sur toute la largeur.
export default defineMode({
  slug: "anniv-chiffre",
  accent: "#A8371C",
  colors: (acc) => ({
    bg: "#F7EDE2",
    ink: "#2C1610",
    acc,
    card: "#FFFFFF",
    band: "#2C1610",
    bink: "#F7EDE2",
  }),
  disp: "'Anton',sans-serif",
  body: "'Figtree',sans-serif",
  google: ["Anton", "Figtree:wght@400;500;600;700"],
  vars: "--h2:42px;--fbs:54px;--scrs:30px;--nl:1.14;--nt:0em;",
  css: GAUCHE + PLEIN + FORT + "§ .k-h2,§ .k-fbig{text-transform:uppercase;line-height:1.22}",
  caption: "On fête ça ensemble",
  hero: (h) => {
    const n = h.age || h.dd || h.initials;
    const size = n.length > 2 ? 262 : n.length > 1 ? 398 : 440;
    return (
      <Scene top={14} side={0} min={844} bg="#F7EDE2" align="left">
        <div
          aria-hidden="true"
          style={{
            width: "100%",
            height: u(size * 1.05),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            className="m-num"
            style={{
              fontSize: u(size),
              lineHeight: 1.2,
              letterSpacing: "-.01em",
              color: h.photo ? "transparent" : h.p.acc,
              backgroundColor: h.photo ? h.p.acc : undefined,
              backgroundImage: h.photo ? `url(${JSON.stringify(h.photo)})` : undefined,
              backgroundSize: "cover",
              backgroundPosition: "50% 26%",
              WebkitBackgroundClip: h.photo ? "text" : undefined,
              backgroundClip: h.photo ? "text" : undefined,
            }}
          >
            {n}
          </span>
        </div>
        <Bloc
          h={h}
          fit={{ w: 338, max: 84, r: 0.45, caps: true, lines: 2 }}
          caption={false}
          gap={0}
          lead={26}
          style={{ ...SIDE, paddingRight: u(h.photo ? 126 : 24), paddingTop: u(12) }}
          nameStyle={{ marginRight: u(h.photo ? -102 : 0), maxWidth: "none" }}
          cta={false}
        >
          {h.photo ? (
            <div
              style={{ position: "absolute", right: 24, bottom: 0, width: u(88), height: u(100) }}
            >
              <Photo h={h} focus="50% 24%" />
            </div>
          ) : null}
        </Bloc>
        <div style={SIDE}>
          <Cta h={h} style={{ marginTop: 28 }} />
        </div>
      </Scene>
    );
  },
});
