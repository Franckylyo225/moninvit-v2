import { isDark, legible, mix } from "@/lib/link-card/color";
import { Mark, range } from "../art";
import { fringe, KentePattern, type Threads } from "../kente";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Kente Royal : l'étole de cérémonie, drapée sur le côté, ses bandes et ses franges d'or. */
const GOLD = "#E2AE3A";
export const threads = (acc: string): Threads => ["#1A0D14", GOLD, acc, "#1E6B45", "#FFF1D7"];

const Woven = () => (
  <Mark w={72}>
    {range(9).map((i) => {
      const n = 4 - Math.abs(4 - i);
      return <rect key={i} x={i * 8} y={20 - n * 4 - 3} width="6.4" height={n * 8 + 6} />;
    })}
  </Mark>
);

export default defineTheme({
  slug: "kente-royal",
  accent: "#993556",
  colors: (acc) => ({
    bg: "#1A0D14",
    ink: "#F8EEDC",
    acc: acc === "#993556" ? GOLD : acc,
    card: "#2A1721",
    band: "#2A1721",
    bink: "#F8EEDC",
    bmu: GOLD,
  }),
  disp: "'Cinzel',serif",
  body: "'Figtree',sans-serif",
  google: ["Cinzel:wght@600", "Figtree:wght@400;500;600;700"],
  dw: 600,
  R: 4,
  Rb: "4px",
  vars: "--h2:31px;--fbs:32px;--scrs:25px;",
  caption: "Nous vous invitons à célébrer",
  rsvp: "net",
  ornaments: {
    mark: <Woven />,
    band: (p) => (
      <svg width="100%" height="100%">
        <defs>
          <KentePattern id="mi-kr-b" c={threads(p.acc === GOLD ? "#993556" : p.acc)} scale={0.62} />
        </defs>
        <rect width="100%" height="26" fill="url(#mi-kr-b)" />
        <rect y="100%" width="100%" height="26" transform="translate(0 -26)" fill="url(#mi-kr-b)" />
      </svg>
    ),
    strip: (p) => (
      <svg width="100%" height="100%">
        <defs>
          <KentePattern
            id="mi-kr-s"
            c={threads(p.acc === GOLD ? "#993556" : p.acc)}
            scale={0.72}
            rot={90}
          />
        </defs>
        <rect width="100%" height="100%" fill="url(#mi-kr-s)" />
      </svg>
    ),
  },
  hero: (h) => {
    const red = h.p.acc === GOLD ? "#A32B45" : h.p.acc;
    const gold = legible(isDark(h.p.acc) ? GOLD : h.p.acc, h.p.bg, 6);
    const id = `${h.id}-k`;
    return (
      <Scene top={0} side={26} align="left" bg={h.p.bg} color={h.p.ink}>
        <Stage h={530} style={{ marginLeft: -26 }}>
          <Photo h={h} at={[137, 44, 253, 442]} tone="#2F1A25" ink={gold} focus="50% 30%" />
          <Art h={530} z={1}>
            <defs>
              <KentePattern id={id} c={threads(red)} scale={1.02} />
            </defs>
            <path d="M136 0H150V488H136Z" fill="#000000" opacity=".28" />
            <path d="M0 0H137V486H0Z" fill={`url(#${id})`} />
            <path d="M33 0V486M66 0V486M99 0V486" stroke="#1A0D14" strokeWidth="2.4" />
            <path
              d={fringe(0, 486, 137, 38)}
              stroke={GOLD}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path d="M0 482H137V490H0Z" fill={GOLD} />
          </Art>
        </Stage>
        <Caption h={h} color={gold} style={{ marginTop: 14 }} />
        <Names
          h={h}
          fit={{ w: 338, max: 58, r: 0.6, caps: true, inlineMin: 38 }}
          ampColor={gold}
          style={{ margin: "10px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} bg={gold} ink="#1A0D14" style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
