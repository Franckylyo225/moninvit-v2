import { mix } from "@/lib/link-card/color";
import { blob, clipOf, Mark, poly, ragged, range, seeded, f } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Encre Aquarelle : un seul grand coup de pinceau bleu, et la photo prise dans le geste. */
const PHOTO = ragged(19, 60, 0.09, 0.03);
const stroke = (seed: number, x: number, y: number, w: number, h: number) =>
  poly(ragged(seed, 60, 0.13, 0.05).map(([a, b]) => [f(x + a * w), f(y + b * h)]));
const rnd = seeded(77);
const DROPS = range(18).map(() => [f(20 + rnd() * 350), f(rnd() * 70), f(1.2 + rnd() * rnd() * 8)]);

export default defineTheme({
  slug: "encre-aquarelle",
  accent: "#3B4C7A",
  colors: (acc) => ({ bg: "#F6F4EE", ink: mix(acc, "#070B1C", 0.55), acc, card: "#FFFFFF" }),
  disp: "'Libre Caslon Display',serif",
  body: "'Figtree',sans-serif",
  google: ["Libre+Caslon+Display", "Figtree:wght@400;500;600;700"],
  R: 4,
  Rb: "4px",
  vars: "--h2:42px;--fbs:46px;--scrs:34px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={96}>
        <path d={stroke(9, 2, 10, 92, 18)} />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="none">
        <path d={stroke(5, -30, 60, 450, 190)} fill="#FFFFFF" opacity=".07" />
        <path d={stroke(15, -30, 270, 450, 170)} fill="#000000" opacity=".12" />
        <path d={blob(330, 60, 40, 36, 8)} fill={p.bink} opacity=".08" />
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="none">
        <rect width="390" height="92" fill={mix(p.acc, "#FFFFFF", 0.78)} />
        <path d={stroke(27, -10, 14, 420, 62)} fill={p.acc} />
      </svg>
    ),
  },
  hero: (h) => {
    const { acc, bg, ink } = h.p;
    return (
      <Scene top={50} bottom={0} min={844} bg={bg} color={ink}>
        <Caption h={h} color={h.p.eb} />
        <Names
          h={h}
          fit={{ w: 342, max: 84, r: 0.46 }}
          ampColor={h.p.sig}
          style={{ margin: "12px 0 18px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
        <Stage h={404} style={{ marginTop: 4 }}>
          <div style={{ position: "absolute", inset: 0, transform: "rotate(-5deg)" }}>
            <Art h={404}>
              <path d={stroke(33, -34, 46, 470, 330)} fill={mix(acc, bg, 0.62)} />
              <path d={stroke(51, -40, 26, 440, 330)} fill={acc} />
            </Art>
            <Photo
              h={h}
              at={[-26, 58, 420, 276]}
              focus="50% 30%"
              style={{ clipPath: clipOf(PHOTO) }}
              tone={mix(acc, "#070B1C", 0.35)}
              size={26}
            />
          </div>
          <Art h={404}>
            {DROPS.map(([x, y, r], i) => (
              <circle
                key={i}
                cx={x}
                cy={i % 2 ? y - 8 : 404 - y / 2}
                r={r}
                fill={i % 3 ? acc : mix(acc, bg, 0.5)}
              />
            ))}
          </Art>
        </Stage>
      </Scene>
    );
  },
});
