import { Names, Photo, Scene, Stage, box } from "../kit";
import { Bloc, FORT, GAUCHE, LARGE, PLEIN, SIDE, defineMode } from "./mode";

// À la Verticale : le prénom grimpe le long de la photo.
export default defineMode({
  slug: "anniv-verticale",
  accent: "#6B3FA0",
  colors: (acc) => ({
    bg: "#EDE6F7",
    ink: "#2B1B45",
    acc,
    card: "#FBF9FE",
    band: "#DCD0EE",
    bink: "#2B1B45",
  }),
  disp: "'Bricolage Grotesque',sans-serif",
  dw: 800,
  body: "'Figtree',sans-serif",
  google: ["Bricolage Grotesque:opsz,wght@12..96,800", "Figtree:wght@400;500;600;700"],
  vars: "--h2:38px;--fbs:46px;--scrs:28px;--nl:.9;--nt:-.05em;",
  css: GAUCHE + PLEIN + FORT,
  caption: "On fête ça ensemble",
  hero: (h) => (
    <Scene top={0} side={0} min={844} bg="#EDE6F7" align="left">
      <Stage h={548} style={{ width: LARGE }}>
        <div
          style={{
            ...box(0, 0, 104, 530),
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
          }}
        >
          <Names h={h} fit={{ w: 500, max: 112, r: 0.52, lines: 1 }} color={h.p.eb} />
        </div>
        <Photo
          h={h}
          at={[104, 0, 286, 530]}
          focus="50% 22%"
          tone="#CDBBE6"
          ink="#2B1B45"
          size={34}
        />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 340, max: 40 }}
        name={false}
        lead={34}
        style={{ ...SIDE, paddingTop: 8 }}
      />
    </Scene>
  ),
});
