import { legible, mix } from "@/lib/link-card/color";
import { Mark, ngon, polar, range, star, Tile } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Zellige Émeraude : un mur de carreaux étoilés, dont la plus grande étoile est la photo. */
/** Le khatim : deux carrés croisés, soit une étoile à huit branches. */
export const khatim = (x: number, y: number, r: number) => star(x, y, 8, r, r * 0.765, 0);

export const Tiles = ({ c }: { c: [string, string, string, string] }) => (
  <>
    <rect width="96" height="96" fill={c[3]} />
    {[
      [48, 48],
      [0, 0],
      [96, 0],
      [0, 96],
      [96, 96],
    ].map(([x, y], i) => (
      <g key={i}>
        <path d={khatim(x, y, 33)} fill={i ? c[0] : c[1]} />
        <path d={khatim(x, y, 19)} fill={i ? c[2] : c[0]} />
        <path d={khatim(x, y, 8)} fill={c[3]} />
      </g>
    ))}
    {[
      [48, 0],
      [48, 96],
      [0, 48],
      [96, 48],
    ].map(([x, y], i) => (
      <path key={i} d={ngon(x, y, 4, 13, 0)} fill={i > 1 ? c[2] : c[1]} />
    ))}
  </>
);

export const EMERALD = "#0B4A3F";
const clip = `polygon(${range(16)
  .map((i) =>
    polar(50, 50, i % 2 ? 50 * 0.765 : 50, i * 22.5)
      .map((v) => `${v}%`)
      .join(" "),
  )
  .join(",")})`;

export default defineTheme({
  slug: "zellige-emeraude",
  accent: "#D9B16B",
  colors: (acc) => ({
    bg: "#F5F0E4",
    ink: "#10332B",
    acc: acc === "#D9B16B" ? EMERALD : acc,
    card: "#FFFFFF",
    band: EMERALD,
    bink: "#F5F0E4",
    bmu: "#E9C98C",
  }),
  disp: "'Amiri',serif",
  body: "'Figtree',sans-serif",
  google: ["Amiri:wght@700", "Figtree:wght@400;500;600;700"],
  dw: 700,
  R: 4,
  Rb: "4px",
  vars: "--h2:40px;--fbs:44px;--scrs:32px;",
  caption: "Nous vous invitons à célébrer",
  rsvp: "net",
  ornaments: {
    mark: (
      <Mark w={40}>
        <path d={khatim(20, 20, 20)} />
        <path d={khatim(20, 20, 11)} fill="var(--bg)" />
        <path d={khatim(20, 20, 6)} />
      </Mark>
    ),
    band: () => (
      <Tile id="mi-ze-b" w={96} h={96} opacity={0.16}>
        <Tiles c={["#FFFFFF", "#D9B16B", "#FFFFFF", EMERALD]} />
      </Tile>
    ),
    strip: () => (
      <Tile id="mi-ze-s" w={96} h={96} scale={0.48}>
        <Tiles c={["#F5F0E4", "#D9B16B", "#3C8C78", EMERALD]} />
      </Tile>
    ),
  },
  hero: (h) => {
    const own = h.p.acc === EMERALD ? "#D9B16B" : h.p.acc;
    const wall: [string, string, string, string] = ["#F1E8D3", own, "#3C8C78", EMERALD];
    return (
      <Scene top={0} bg={h.p.bg} color={h.p.ink}>
        <Stage h={504}>
          <div style={{ position: "absolute", inset: 0 }}>
            <Tile id={`${h.id}-t`} w={96} h={96} scale={0.8125}>
              <Tiles c={wall} />
            </Tile>
          </div>
          <Art h={504}>
            <path d={khatim(195, 246, 226)} fill={EMERALD} />
            <path d={khatim(195, 246, 214)} fill={own} />
            <path d={khatim(195, 246, 206)} fill={EMERALD} />
            <path d="M0 484H390V504H0Z" fill={EMERALD} />
            <path d="M0 478H390V484H0Z" fill={own} />
          </Art>
          <Photo
            h={h}
            at={[-1, 50, 392, 392]}
            style={{ clipPath: clip }}
            focus="50% 22%"
            tone="#F1E8D3"
            ink={EMERALD}
            size={26}
          />
        </Stage>
        <Caption h={h} color={legible(h.p.acc, h.p.bg, 4.6)} style={{ marginTop: 24 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 70, r: 0.47, inlineMin: 42 }}
          ampColor={h.p.sig}
          style={{ margin: "8px 0 6px", "--nl": 1.12 } as React.CSSProperties}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
