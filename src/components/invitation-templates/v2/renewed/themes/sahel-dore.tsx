import * as React from "react";
import { mix } from "@/lib/link-card/color";
import { f, Mark, range, seeded } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Sahel Doré : la porte d'une maison de banco, vue de près, au soleil couchant. */
const Wall = () => (
  <Mark w={72}>
    <path d="M6 40V20C6 12 12 12 12 20V24H20V12C20 3 27 3 27 12V20H45V12C45 3 52 3 52 12V24H60V20C60 12 66 12 66 20V40H44V32A8 8 0 0 0 28 32V40Z" />
  </Mark>
);

const dune = (y: number, k: number) =>
  `M0 ${y}C70 ${y - 34 * k} 130 ${y + 26 * k} 206 ${y - 4}S330 ${y - 40 * k} 390 ${y - 10}V520H0Z`;

/** Un pilier de banco : large au pied, il monte en s'effilant jusqu'à une pointe arrondie. */
const pillar = (x: number, y: number, w: number, foot: number, top = 0.3) =>
  `M${f(x - w / 2)} ${foot}C${f(x - w / 2 + 2)} ${f(y + (foot - y) * 0.5)} ${f(x - w * 0.42)} ${f(y + 78)} ${f(x - w * top)} ${f(y + 30)}` +
  `C${f(x - w * 0.17)} ${f(y + 4)} ${f(x - 5)} ${y} ${x} ${y}S${f(x + w * 0.17)} ${f(y + 4)} ${f(x + w * top)} ${f(y + 30)}` +
  `C${f(x + w * 0.42)} ${f(y + 78)} ${f(x + w / 2 - 2)} ${f(y + (foot - y) * 0.5)} ${f(x + w / 2)} ${foot}Z`;
/** Sa moitié à l'ombre, du côté opposé au soleil. */
const shadeOf = (x: number, y: number, w: number, foot: number) =>
  `M${x} ${y}C${x - 5} ${y} ${f(x - w * 0.17)} ${f(y + 4)} ${f(x - w * 0.3)} ${f(y + 30)}C${f(x - w * 0.42)} ${f(y + 78)} ${f(x - w / 2 + 2)} ${f(y + (foot - y) * 0.5)} ${f(x - w / 2)} ${foot}H${f(x - w * 0.16)}C${f(x - w * 0.1)} ${f(y + 200)} ${f(x - 8)} ${f(y + 60)} ${x} ${y}Z`;

/** Les petits pinacles du linteau, puis les bouts de poutre (toron) et leur ombre. */
const PINNACLES: Array<[number, number, number]> = [
  [108, 84, 42],
  [151, 70, 44],
  [195, 48, 52],
  [239, 70, 44],
  [282, 84, 42],
];
const TORON: Array<[number, number]> = [
  ...[86, 129, 173, 217, 261, 304].map((x) => [x, 128] as [number, number]),
  ...[214, 330, 446].flatMap((y) => [
    [15, y] as [number, number],
    [37, y] as [number, number],
    [353, y] as [number, number],
    [375, y] as [number, number],
  ]),
];

/** L'enduit lissé à la main : quelques traits courts, à peine visibles. */
const rnd = seeded(23);
const HAND = range(54)
  .map(() => {
    const [x, y] = [f(rnd() * 384), f(110 + rnd() * 390)];
    return `M${x} ${y}q${f(5 + rnd() * 8)} ${f(-4 + rnd() * 3)} ${f(12 + rnd() * 12)} ${f(rnd() * 3)}`;
  })
  .join("");

export default defineTheme({
  slug: "sahel-dore",
  accent: "#A08234",
  colors: (acc) => {
    const a = acc === "#A08234" ? "#94601C" : acc;
    return {
      bg: "#FAF1DE",
      ink: mix(a, "#1C1004", 0.7),
      acc: a,
      card: "#FFFBF0",
      band: mix(a, "#1C1004", 0.55),
      bink: "#FBEBC8",
    };
  },
  disp: "'El Messiri',sans-serif",
  body: "'Figtree',sans-serif",
  google: ["El+Messiri:wght@600", "Figtree:wght@400;500;600;700"],
  dw: 600,
  R: 16,
  vars: "--h2:36px;--fbs:40px;--scrs:30px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: <Wall />,
    band: (p) => (
      <svg viewBox="0 0 390 520" preserveAspectRatio="xMidYMax slice">
        <circle cx="300" cy="120" r="90" fill={mix(p.band, "#F2B04C", 0.2)} />
        <path d={dune(360, 1)} fill={mix(p.band, "#FFFFFF", 0.05)} />
        <path d={dune(430, 0.7)} fill={mix(p.band, "#000000", 0.16)} />
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMax slice">
        <rect width="390" height="92" fill="#F6CF86" />
        <circle cx="290" cy="50" r="28" fill="#FFF1CF" />
        <path d="M0 60C80 26 140 78 220 56S340 30 390 48V92H0Z" fill={mix(p.acc, "#F2C67E", 0.5)} />
        <path d="M0 78C90 56 180 92 390 66V92H0Z" fill={p.acc} />
      </svg>
    ),
  },
  hero: (h) => {
    const { acc, ink, bg } = h.p;
    const wall = mix(acc, "#EDB878", 0.62);
    const lit = mix(wall, "#FFE9BE", 0.42);
    const shade = mix(acc, "#4A2408", 0.34);
    return (
      <Scene top={0} bg={bg} color={ink} min={844}>
        <Stage h={580}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg,#FBE2AC,#F7C57C 26%,#EFA65A 48%)",
            }}
          />
          <Art h={580}>
            <circle cx="296" cy="74" r="58" fill="#FFF3D2" />
            <path
              d="M0 116C46 92 84 116 130 112S300 128 390 92V260H0Z"
              fill={mix(acc, "#F6BF78", 0.72)}
            />
            {/* La façade : linteau et pinacles, puis les deux piliers du portail. */}
            {PINNACLES.map(([x, y, w]) => (
              <React.Fragment key={x}>
                <path d={pillar(x, y, w, 170)} fill={wall} />
                <path d={shadeOf(x, y, w, 170)} fill={shade} opacity=".22" />
              </React.Fragment>
            ))}
            <path d="M0 112H390V572H0Z" fill={wall} />
            {[24, 366].map((x) => (
              <React.Fragment key={x}>
                <path d={pillar(x, 34, 84, 572)} fill={lit} />
                <path d={shadeOf(x, 34, 84, 572)} fill={shade} opacity=".3" />
                <ellipse cx={x} cy="29" rx="5.4" ry="7" fill="#FFF8E6" />
              </React.Fragment>
            ))}
            <path d={HAND} fill="none" stroke={shade} strokeWidth="1.5" opacity=".2" />
            {/* L'embrasure, plus étroite en haut, et son épaisseur. */}
            <path
              d="M50 572 56 176C56 160 64 152 80 152H310C326 152 334 160 334 176L340 572Z"
              fill={lit}
            />
            <path
              d="M56 572 62 178C62 164 68 158 82 158H308C322 158 328 164 328 178L334 572Z"
              fill={shade}
            />
            {TORON.map(([x, y]) => (
              <g key={`${x}-${y}`}>
                <rect
                  x={x - 8}
                  y={y + 3}
                  width="9"
                  height="17"
                  rx="3.5"
                  fill={shade}
                  opacity=".28"
                />
                <rect x={x - 4.5} y={y - 3} width="9" height="13" rx="3" fill={shade} />
                <circle cx={x} cy={y + 6} r="3" fill={mix(shade, "#F2C68A", 0.4)} />
              </g>
            ))}
          </Art>
          <Photo
            h={h}
            at={[63, 164, 264, 408]}
            style={{ clipPath: "polygon(1.6% 0,98.4% 0,100% 100%,0 100%)" }}
            tone={mix(acc, "#1C1004", 0.5)}
            ink="#F8D28C"
            focus="50% 26%"
          />
          <Art h={580} z={1}>
            <path
              d="M0 534C70 520 128 552 200 546S330 520 390 538V580H0Z"
              fill={mix(acc, "#F0B468", 0.62)}
            />
            <path d="M0 560C110 542 230 574 390 550V580H0Z" fill={bg} />
          </Art>
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 12 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 70, r: 0.5, inlineMin: 42 }}
          ampColor={h.p.sig}
          style={{ margin: "10px 0 10px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
