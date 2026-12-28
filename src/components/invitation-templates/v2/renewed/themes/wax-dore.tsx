import { mix } from "@/lib/link-card/color";
import { f, Mark, petal, polar, range, seeded, Tile } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Wax Doré : un pagne à très grandes fleurs, ses craquelures, et une étiquette d'étoffe. */
export const Rosette = ({
  x,
  y,
  k = 1,
  c,
}: {
  x: number;
  y: number;
  k?: number;
  c: [string, string, string, string];
}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path
      d={range(12)
        .map((i) => petal(0, 0, 118, 56, i * 30))
        .join("")}
      fill={c[0]}
    />
    <path
      d={range(12)
        .map((i) => petal(0, 0, 104, 42, i * 30))
        .join("")}
      fill={c[1]}
    />
    <path
      d={range(12)
        .map((i) => petal(0, 0, 80, 20, i * 30))
        .join("")}
      fill={c[0]}
    />
    <circle r="46" fill={c[0]} />
    <circle r="40" fill={c[2]} />
    {range(14).map((i) => {
      const [px, py] = polar(0, 0, 29, (i * 360) / 14);
      return <circle key={i} cx={px} cy={py} r="5" fill={c[0]} />;
    })}
    <circle r="18" fill={c[0]} />
    <circle r="11" fill={c[3]} />
    {range(24).map((i) => {
      const [px, py] = polar(0, 0, 132, i * 15);
      return <circle key={i} cx={px} cy={py} r="4.6" fill={c[3]} />;
    })}
  </g>
);

const rnd = seeded(15);
const CRACKS = range(26)
  .map(() => {
    let [x, y] = [rnd() * 390, rnd() * 480];
    let d = `M${f(x)} ${f(y)}`;
    for (let j = 0; j < 4; j++) {
      x += (rnd() - 0.4) * 30;
      y += (rnd() - 0.4) * 30;
      d += `L${f(x)} ${f(y)}`;
    }
    return d;
  })
  .join("");

export default defineTheme({
  slug: "wax-dore",
  accent: "#B45309",
  colors: (acc) => ({ bg: "#FFF5E2", ink: mix(acc, "#1C0A02", 0.7), acc, card: "#FFFFFF" }),
  disp: "'Rozha One',serif",
  body: "'Figtree',sans-serif",
  google: ["Rozha+One", "Figtree:wght@400;500;600;700"],
  R: 10,
  Rb: "10px",
  vars: "--h2:38px;--fbs:42px;--scrs:32px;",
  caption: "Nous vous invitons à célébrer",
  rsvp: "net",
  ornaments: {
    mark: (
      <Mark w={44}>
        <path
          d={range(12)
            .map((i) => petal(22, 20, 19, 8, i * 30))
            .join("")}
        />
        <circle cx="22" cy="20" r="6.5" fill="var(--bg)" />
        <circle cx="22" cy="20" r="3" />
      </Mark>
    ),
    band: (p) => {
      const c: [string, string, string, string] = [
        mix(p.band, "#000000", 0.16),
        mix(p.band, "#FFFFFF", 0.06),
        p.band,
        mix(p.band, "#FFFFFF", 0.12),
      ];
      return (
        <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice">
          <Rosette x={20} y={60} k={1.2} c={c} />
          <Rosette x={390} y={430} k={1.3} c={c} />
        </svg>
      );
    },
    strip: (p) => (
      <Tile id="mi-wd-s" w={92} h={92}>
        <path
          d={range(12)
            .map((i) => petal(46, 46, 42, 18, i * 30))
            .join("")}
          fill={mix(p.acc, "#F9C04A", 0.75)}
        />
        <circle cx="46" cy="46" r="15" fill={p.ink} />
        <circle cx="46" cy="46" r="7" fill={p.bg} />
      </Tile>
    ),
  },
  hero: (h) => {
    const { acc, bg, ink } = h.p;
    const dark = mix(acc, "#1C0A02", 0.74);
    const gold = mix(acc, "#FBC24B", 0.82);
    const cream = "#FFF1D4";
    return (
      <Scene top={0} bg={bg} color={ink}>
        <Stage h={492}>
          <Art h={492}>
            <rect width="390" height="478" fill={acc} />
            <Rosette x={52} y={86} k={1.16} c={[dark, gold, cream, acc]} />
            <Rosette x={378} y={210} k={1.24} c={[dark, cream, gold, gold]} />
            <Rosette x={24} y={404} k={1.18} c={[dark, gold, cream, cream]} />
            <Rosette x={330} y={500} k={0.92} c={[dark, gold, cream, acc]} />
            <path d={CRACKS} fill="none" stroke={cream} strokeWidth="1.1" opacity=".5" />
            <path d="M0 478H390V492H0Z" fill={dark} />
            {range(20).map((i) => (
              <path key={i} d={`M${i * 20} 492l10-13 10 13Z`} fill={gold} />
            ))}
            <path d="M66 50H324V430H66Z" fill={dark} />
            <path d="M72 56H318V424H72Z" fill={cream} />
          </Art>
          <Photo h={h} at={[82, 66, 226, 348]} tone={dark} ink={gold} />
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 24 }} />
        <Names
          h={h}
          fit={{ w: 342, max: 70, r: 0.58, inlineMin: 42 }}
          ampColor={h.p.sig}
          style={{ margin: "8px 0 10px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
