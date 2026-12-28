import { isDark, mix } from "@/lib/link-card/color";
import { BractSymbol, bract, f, leaf, Mark, polar, range, seeded, Use } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Bougainvillier : une cascade de bractées magenta sur une façade blanchie à la chaux. */
// La cascade : dense en haut à gauche, elle s'éclaircit en descendant.
const rnd = seeded(97);
const VINE = range(44).map((i) => {
  const t = i / 43;
  const width = 250 * Math.pow(1 - t, 1.5) + 62;
  return {
    x: f(rnd() * width - 14),
    y: f(-6 + t * 486 + (rnd() - 0.5) * 34),
    s: f(58 + rnd() * 34 - t * 12),
    r: f(rnd() * 120),
  };
});
const LEAVES = range(20)
  .map((i) => {
    const t = i / 19;
    return leaf(f(rnd() * (230 * (1 - t) + 80)), f(t * 480), 40, 19, f(60 + rnd() * 170));
  })
  .join("");

export default defineTheme({
  slug: "bougainvillier",
  accent: "#B8336A",
  colors: (acc) => ({ bg: "#FFF7F2", ink: mix(acc, "#1D0412", 0.68), acc, card: "#FFFFFF" }),
  disp: "'Abril Fatface',serif",
  body: "'Figtree',sans-serif",
  google: ["Abril+Fatface", "Figtree:wght@400;500;600;700"],
  R: 20,
  vars: "--h2:36px;--fbs:40px;--scrs:30px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={44}>
        <path d={[0, 120, 240].map((a) => bract(22, 22, 20, a)).join("")} />
        {[60, 180, 300].map((a) => (
          <circle
            key={a}
            cx={polar(22, 22, 4, a)[0]}
            cy={polar(22, 22, 4, a)[1]}
            r="2"
            fill="var(--bg)"
          />
        ))}
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice">
        <path
          d={VINE.filter((_, i) => i % 2)
            .map((v) => [0, 120, 240].map((a) => bract(v.x, v.y, v.s * 0.7, v.r + a)).join(""))
            .join("")}
          fill="#FFFFFF"
          opacity=".12"
        />
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice">
        <rect width="390" height="92" fill={mix(p.acc, "#FFFFFF", 0.82)} />
        <path
          d={range(13)
            .map((i) =>
              [0, 120, 240].map((a) => bract(i * 33, 26 + (i % 3) * 18, 30, a + i * 40)).join(""),
            )
            .join("")}
          fill={p.acc}
        />
      </svg>
    ),
  },
  hero: (h) => {
    const { acc, bg, ink } = h.p;
    const id = `${h.id}-b`;
    const light = mix(acc, "#FFFFFF", isDark(acc) ? 0.26 : 0.4);
    return (
      <Scene top={0} side={26} align="left" bg={bg} color={ink}>
        <Stage h={506} style={{ marginLeft: -26 }}>
          <Art h={506}>
            <rect width="390" height="506" fill={mix(acc, "#FFF3EA", 0.88)} />
            <path d="M80 40H390V486H80Z" fill="#FFFFFF" />
            <path d="M80 486H390V496H80Z" fill={mix(acc, "#EBD3C6", 0.8)} />
          </Art>
          <Photo h={h} at={[94, 54, 296, 432]} focus="56% 30%" />
          <Art h={506} z={1}>
            <defs>
              <BractSymbol
                id={id}
                c={[acc, light, mix(acc, "#FF9AC4", 0.35)]}
                d={mix(acc, "#2A0418", 0.4)}
              />
            </defs>
            <path
              d="M-10 6C90 40 40 170 60 260S20 420 44 500"
              fill="none"
              stroke="#6A4A35"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path d={LEAVES} fill="#3F7048" />
            {VINE.map((v, i) => (
              <Use key={i} id={id} {...v} />
            ))}
          </Art>
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 20 }} />
        <Names
          h={h}
          fit={{ w: 336, max: 66, r: 0.54, inlineMin: 40 }}
          color={h.p.sig}
          ampColor={ink}
          style={{ margin: "8px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
