import { legible, mix } from "@/lib/link-card/color";
import { f, leaf, Mark, polar, range } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Arabesque Bordeaux : deux rinceaux d'or s'enroulent autour d'une arche polylobée. */
/** Une volute : spirale qui part de (cx + r) et se resserre, avec ses feuilles. */
const spiral = (cx: number, cy: number, r: number, from: number, turns: number, dir: 1 | -1) => {
  const pts = range(28).map((i) => {
    const t = i / 27;
    return [
      ...polar(cx, cy, r * (1 - t * 0.82), from + dir * t * turns * 360),
      from + dir * t * turns * 360,
    ] as [number, number, number];
  });
  return {
    line: `M${pts.map((p) => `${p[0]} ${p[1]}`).join("L")}`,
    leaves: [2, 6, 10, 14, 18]
      .map((k) =>
        leaf(
          pts[k][0],
          pts[k][1],
          f(r * (0.62 - k * 0.018)),
          f(r * 0.27),
          pts[k][2] + (k % 4 ? 38 : -34) + (dir > 0 ? 0 : 180),
          0.4,
        ),
      )
      .join(""),
    bud: pts[27],
  };
};
const CURLS = [
  spiral(54, 70, 52, 180, 1.35, 1),
  spiral(34, 182, 42, 0, 1.3, -1),
  spiral(26, 286, 40, 180, 1.3, 1),
  spiral(22, 384, 38, 0, 1.3, -1),
];
export const Side = ({ c }: { c: string }) => (
  <g>
    <g fill="none" stroke={c} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M54 122C50 134 38 130 34 140M26 326C28 336 20 338 22 346" />
      {CURLS.map((s, i) => (
        <path key={i} d={s.line} />
      ))}
    </g>
    <path d={CURLS.map((s) => s.leaves).join("")} fill={c} />
    {CURLS.map((s, i) => (
      <circle key={i} cx={s.bud[0]} cy={s.bud[1]} r="6.5" fill={c} />
    ))}
  </g>
);

/** Arche à lobes : trois arcs de chaque côté d'une pointe. */
export const LOBES =
  "M14 400V176C-10 160 -4 116 32 114C22 74 62 44 94 60C98 34 118 14 130 0C142 14 162 34 166 60C198 44 238 74 228 114C264 116 270 160 246 176V400Z";
export const PLUM = "#4A1220";

export default defineTheme({
  slug: "arabesque-bordeaux",
  accent: "#B98A3E",
  colors: (acc) => ({
    bg: "#F6ECDF",
    ink: "#3E1220",
    acc: acc === "#B98A3E" ? "#7C1F36" : acc,
    card: "#FFFAF3",
    band: PLUM,
    bink: "#F8E9D3",
    bmu: "#E2B872",
  }),
  disp: "'Elsie',serif",
  body: "'Figtree',sans-serif",
  google: ["Elsie:wght@400", "Figtree:wght@400;500;600;700"],
  R: 22,
  vars: "--h2:37px;--fbs:42px;--scrs:32px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={96}>
        <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
          <path d="M48 34C36 36 24 30 24 20S34 8 38 15 32 25 29 20M24 22C18 32 8 32 4 24" />
          <path d="M48 34C60 36 72 30 72 20S62 8 58 15 64 25 67 20M72 22C78 32 88 32 92 24" />
        </g>
        <path d={leaf(48, 34, 32, 12, 0)} />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 440" preserveAspectRatio="xMidYMid slice" opacity=".2">
        <Side c={p.bmu} />
        <g transform="translate(390 0) scale(-1 1)">
          <Side c={p.bmu} />
        </g>
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice">
        {range(4).map((i) => (
          <g
            key={i}
            transform={`translate(${i * 104 - 4} ${i % 2 ? 92 : 0}) scale(1 ${i % 2 ? -1 : 1})`}
          >
            <path
              d={spiral(48, 46, 38, 180, 1.35, 1).line}
              fill="none"
              stroke={p.bmu}
              strokeWidth="3.6"
            />
            <path d={spiral(48, 46, 38, 180, 1.35, 1).leaves} fill={p.bmu} />
          </g>
        ))}
      </svg>
    ),
  },
  hero: (h) => {
    const gold = legible(h.p.acc === "#7C1F36" ? "#D3A24F" : h.p.acc, PLUM, 4.6);
    const id = `${h.id}-c`;
    return (
      <Scene top={0} bg={PLUM} color="#F8E9D3">
        <Stage h={500}>
          <Art h={500}>
            <Side c={gold} />
            <g transform="translate(390 0) scale(-1 1)">
              <Side c={gold} />
            </g>
            <defs>
              <clipPath id={id} clipPathUnits="objectBoundingBox">
                <path d={LOBES} transform="scale(.003846 .0025)" />
              </clipPath>
            </defs>
            <path d={LOBES} transform="translate(49 44) scale(1.123 1.09)" fill={PLUM} />
            <path d={LOBES} transform="translate(56 56) scale(1.069 1.05)" fill={gold} />
          </Art>
          <Photo
            h={h}
            at={[62, 66, 266, 410]}
            style={{ clipPath: `url(#${id})` }}
            tone="#6A2234"
            ink={gold}
            focus="50% 26%"
          />
        </Stage>
        <Caption h={h} color={gold} style={{ marginTop: 12 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 70, r: 0.52, inlineMin: 42 }}
          ampColor={gold}
          style={{ margin: "10px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} bg={gold} ink={mix(PLUM, "#000000", 0.4)} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
