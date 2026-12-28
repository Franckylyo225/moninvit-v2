import { isDark, legible, mix } from "@/lib/link-card/color";
import { leaf, Mark, polar, range } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Carnaval Doré : une parure de plumes d'or et de violet, déployée derrière la photo. */
const plumes = (n: number, r: number, len: number, w: number, from: number, to: number) =>
  range(n).map((i) => {
    const a = from + (i * (to - from)) / (n - 1);
    const [x, y] = polar(195, 280, r, a);
    return {
      a,
      x,
      y,
      d: leaf(x, y, len, w, a, 0.6),
      rib: `M${x} ${y}L${polar(x, y, len * 0.82, a).join(" ")}`,
      eye: polar(x, y, len * 0.72, a),
    };
  });
const BACK = plumes(17, 96, 236, 58, -118, 118);
const FRONT = plumes(16, 96, 168, 46, -112, 112);

export default defineTheme({
  slug: "carnaval-dore",
  accent: "#7B4B94",
  colors: (acc) => ({
    bg: "#FBF5FB",
    ink: mix(acc, "#14041F", 0.66),
    acc,
    card: "#FFFFFF",
    band: isDark(acc) ? mix(acc, "#14041F", 0.5) : acc,
    bmu: "#F1C765",
  }),
  disp: "'Berkshire Swash',serif",
  body: "'Figtree',sans-serif",
  google: ["Berkshire+Swash", "Figtree:wght@400;500;600;700"],
  R: 24,
  vars: "--h2:37px;--fbs:42px;--scrs:32px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={64}>
        <path
          d={range(7)
            .map((i) => leaf(32, 38, 36, 11, -72 + i * 24, 0.6))
            .join("")}
        />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMax slice" opacity=".16">
        <path
          d={range(15)
            .map((i) => leaf(195, 520, 430, 88, -84 + i * 12, 0.6))
            .join("")}
          fill={p.bmu}
        />
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMax slice">
        {range(5).map((k) => (
          <path
            key={k}
            d={range(7)
              .map((i) => leaf(k * 98, 94, 78, 22, -78 + i * 26, 0.6))
              .join("")}
            fill={k % 2 ? p.bmu : mix(p.acc, "#FFFFFF", 0.4)}
          />
        ))}
      </svg>
    ),
  },
  hero: (h) => {
    const { acc } = h.p;
    const night = isDark(acc) ? mix(acc, "#14041F", 0.62) : mix(acc, "#14041F", 0.78);
    const gold = "#E8B84A";
    const lilac = mix(acc, "#FFFFFF", 0.26);
    return (
      <Scene top={0} bg={night} color="#FFF6E6">
        <Stage h={506}>
          <Art h={506}>
            <g className="r-sway">
              {BACK.map((p, i) => (
                <g key={i}>
                  <path d={p.d} fill={i % 2 ? lilac : gold} />
                  <path
                    d={p.rib}
                    stroke={i % 2 ? mix(lilac, night, 0.5) : mix(gold, "#7A4A08", 0.5)}
                    strokeWidth="2"
                  />
                </g>
              ))}
              {FRONT.map((p, i) => (
                <g key={i}>
                  <path d={p.d} fill={i % 2 ? mix(gold, "#FFFFFF", 0.3) : acc} />
                  <circle cx={p.eye[0]} cy={p.eye[1]} r="8" fill={i % 2 ? acc : gold} />
                  <circle cx={p.eye[0]} cy={p.eye[1]} r="3.6" fill={night} />
                </g>
              ))}
            </g>
            <ellipse cx="195" cy="318" rx="136" ry="172" fill={night} />
            <ellipse cx="195" cy="318" rx="130" ry="166" fill={gold} />
          </Art>
          <Photo
            h={h}
            at={[73, 160, 244, 316]}
            style={{ borderRadius: "50%" }}
            focus="50% 22%"
            tone={acc}
            ink="#FFF6E6"
          />
        </Stage>
        <Caption h={h} color={legible(gold, night, 5)} style={{ marginTop: 14 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 70, r: 0.52, inlineMin: 42 }}
          ampColor={gold}
          style={{ margin: "8px 0 10px" }}
        />
        <When h={h} />
        <Cta h={h} bg={gold} ink={night} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
