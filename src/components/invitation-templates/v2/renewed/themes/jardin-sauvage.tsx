import { legible, mix } from "@/lib/link-card/color";
import { f, leaf, Mark, petal, polar, range, seeded } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Jardin Sauvage : la photo vue depuis l'herbe haute, derrière les marguerites et les coquelicots. */
type Pt = { x: number; y: number; s: number; r: number };
const rnd = seeded(23);
const FIELD: Pt[] = range(15).map((i) => ({
  x: f(6 + i * 27 + rnd() * 14),
  y: f(66 + Math.abs(i - 7) * -5 + rnd() * 96),
  s: f(0.62 + rnd() * 0.62),
  r: f(rnd() * 60),
}));
const BLADES = range(46)
  .map((i) =>
    leaf(f(i * 8.8 - 6), 262, f(90 + rnd() * 110), f(5 + rnd() * 5), f(-16 + rnd() * 32), 0.3),
  )
  .join("");

export const Daisy = ({ x, y, s, r, c, heart }: Pt & { c: string; heart: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d={range(10)
        .map((i) => petal(0, 0, 25, 10, r + i * 36))
        .join("")}
      fill={c}
    />
    <circle r="8" fill={heart} />
  </g>
);
export const Poppy = ({ x, y, s, c, d }: Pt & { c: string; d: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-26-8C-28-30-6-34 0-24 6-34 28-30 26-8 24 14 10 20 0 20S-24 14-26-8Z" fill={c} />
    <path d="M-20-2C-10 8 10 8 20-2 18 12 8 18 0 18S-18 12-20-2Z" fill={d} />
    <circle cy="4" r="5.5" fill="#241019" />
  </g>
);

export default defineTheme({
  slug: "jardin-sauvage",
  accent: "#2D5F3F",
  colors: (acc) => ({ bg: "#F7F4E8", ink: mix(acc, "#07140C", 0.6), acc, card: "#FFFFFF" }),
  disp: "'Fraunces',serif",
  body: "'Figtree',sans-serif",
  google: ["Fraunces:opsz,wght,SOFT@9..144,500,100", "Figtree:wght@400;500;600;700"],
  dw: 500,
  R: 22,
  vars: "--h2:37px;--fbs:40px;--scrs:30px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={64}>
        <path
          d={range(10)
            .map((i) => petal(32, 17, 15, 6.4, i * 36))
            .join("")}
        />
        <circle cx="32" cy="17" r="4.4" fill="var(--bg)" />
        <path d={leaf(32, 38, 24, 8, -62) + leaf(32, 38, 24, 8, 62)} />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMax slice">
        <g transform="translate(0 246)">
          <path d={BLADES} fill={mix(p.band, "#FFFFFF", 0.13)} />
        </g>
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMax slice">
        <rect width="390" height="92" fill={mix(p.acc, "#FFFFFF", 0.82)} />
        <g transform="translate(0 -168)">
          <path d={BLADES} fill={p.acc} />
        </g>
        <Daisy x={70} y={44} s={0.9} r={0} c="#FFFFFF" heart="#E9B23C" />
        <Daisy x={300} y={52} s={0.8} r={12} c="#FFFFFF" heart="#E9B23C" />
      </svg>
    ),
  },
  hero: (h) => {
    // Le feuillage reste foncé, même avec une couleur claire.
    const acc = legible(h.p.acc, "#FFFFFF", 5);
    const back = mix(acc, "#FFFFFF", 0.2);
    const cream = "#FBF8EC";
    return (
      <Scene top={0} bg={acc} color="#FFFFFF">
        <Stage h={540}>
          <Photo
            h={h}
            at={[0, 0, 390, 500]}
            tone={mix(acc, "#FFFFFF", 0.7)}
            ink={acc}
            focus="50% 40%"
          />
          <Art h={540} z={1}>
            <g transform="translate(0 280)">
              <path d={BLADES} fill={back} />
              <path d="M0 240H390V262H0Z" fill={back} />
            </g>
            <g className="r-sway">
              {FIELD.map((p, i) => (
                <path
                  key={i}
                  d={`M${f(p.x + (i % 2 ? 6 : -6))} 540Q${p.x} ${f(p.y + 420)} ${p.x} ${f(p.y + 330)}`}
                  fill="none"
                  stroke={mix(acc, "#07140C", 0.25)}
                  strokeWidth="2.6"
                />
              ))}
              {FIELD.map((p, i) => {
                const q = { ...p, y: p.y + 330 };
                return i % 5 === 2 ? (
                  <Poppy key={i} {...q} c="#D9482F" d="#B5331F" />
                ) : i % 5 === 4 ? (
                  <Daisy key={i} {...q} c="#F0B53A" heart="#7A3F16" />
                ) : (
                  <Daisy key={i} {...q} c={cream} heart="#E9B23C" />
                );
              })}
            </g>
            <path d={`${BLADES}`} transform="translate(-4 322) scale(1.03 .84)" fill={acc} />
            <path d="M0 500H390V542H0Z" fill={acc} />
          </Art>
        </Stage>
        <Caption h={h} style={{ marginTop: 6 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 68, r: 0.52, inlineMin: 42 }}
          style={{ margin: "8px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} bg={cream} ink={h.p.ink} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
