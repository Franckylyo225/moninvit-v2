import { mix } from "@/lib/link-card/color";
import { Mark, petal, polar, range } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Wax Ivoire : un seul immense médaillon de bronze, décentré, et beaucoup de papier. */
const Dots = ({ n, r, s, c }: { n: number; r: number; s: number; c: string }) => (
  <>
    {range(n).map((i) => {
      const [x, y] = polar(0, 0, r, (i * 360) / n);
      return <circle key={i} cx={x} cy={y} r={s} fill={c} />;
    })}
  </>
);

export const Medal = ({ c, bg }: { c: string; bg: string }) => (
  <>
    <circle r="286" fill={mix(c, bg, 0.8)} />
    <Dots n={40} r={268} s={6} c={c} />
    <circle r="250" fill={c} />
    <path
      d={range(20)
        .map((i) => petal(0, 0, 244, 62, i * 18))
        .join("")}
      fill={bg}
    />
    <path
      d={range(20)
        .map((i) => petal(0, 0, 230, 34, i * 18))
        .join("")}
      fill={mix(c, bg, 0.5)}
    />
    <circle r="178" fill={c} />
    <circle r="170" fill={bg} />
    <Dots n={30} r={159} s={5} c={c} />
  </>
);

export default defineTheme({
  slug: "wax-ivoire",
  accent: "#B08D57",
  colors: (acc) => {
    const a = acc === "#B08D57" ? "#7A5A2C" : acc;
    return {
      bg: "#F2ECE1",
      ink: "#33291E",
      acc: a,
      card: "#FFFCF6",
      band: "#3A2718",
      bink: "#F7EBD4",
    };
  },
  disp: "'Bodoni Moda',serif",
  body: "'Figtree',sans-serif",
  google: ["Bodoni+Moda:opsz,wght@6..96,500", "Figtree:wght@400;500;600;700"],
  dw: 500,
  R: 20,
  vars: "--h2:37px;--fbs:40px;--scrs:30px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={42}>
        <path
          d={range(16)
            .map((i) => petal(21, 20, 20, 7, i * 22.5))
            .join("")}
        />
        <circle cx="21" cy="20" r="9.5" fill="var(--bg)" />
        <circle cx="21" cy="20" r="6" />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice" opacity=".2">
        <g transform="translate(395 470)">
          <Medal c={p.bmu} bg={p.band} />
        </g>
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice">
        <g transform="translate(195 330)">
          <Medal c={p.bmu} bg={p.band} />
        </g>
      </svg>
    ),
  },
  hero: (h) => {
    const bronze = h.p.acc === "#7A5A2C" ? "#A9834A" : h.p.acc;
    return (
      <Scene top={0} side={26} align="left" bg={h.p.bg} color={h.p.ink}>
        <Stage h={500} style={{ marginLeft: -26 }}>
          <Art h={500}>
            <g transform="translate(250 208)">
              <Medal c={bronze} bg={h.p.bg} />
            </g>
          </Art>
          <Photo
            h={h}
            at={[102, 60, 296, 296]}
            style={{ borderRadius: "50%" }}
            focus="50% 20%"
            tone={bronze}
          />
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 12 }} />
        <Names
          h={h}
          fit={{ w: 336, max: 74, r: 0.5, inlineMin: 44 }}
          ampColor={h.p.sig}
          style={{ margin: "10px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
