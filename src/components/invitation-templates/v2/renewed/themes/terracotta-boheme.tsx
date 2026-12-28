import { legible, mix } from "@/lib/link-card/color";
import { arch, leaf, Mark, polar, range } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Terracotta Bohème : des arches de terre cuite emboîtées, et trois grandes pampas. */
export const Pampas = ({
  x,
  y,
  len,
  deg,
  c,
  c2,
}: {
  x: number;
  y: number;
  len: number;
  deg: number;
  c: string;
  c2: string;
}) => {
  const [tx, ty] = polar(x, y, len, deg);
  const plume = range(16);
  return (
    <g>
      <path d={`M${x} ${y}L${tx} ${ty}`} stroke={c2} strokeWidth="3" strokeLinecap="round" />
      <path
        d={plume
          .map((i) => {
            const [px, py] = polar(x, y, len + 16 - i * 9, deg);
            const l = 24 + Math.sin(((i + 1) / 17) * Math.PI) * 34;
            const a = 16 + i * 1.6;
            return leaf(px, py, l, 11, deg + a) + leaf(px, py, l, 11, deg - a);
          })
          .join("")}
        fill={c}
      />
      <path
        d={plume
          .map((i) => leaf(...polar(x, y, len - i * 9, deg), 30, 6, deg + (i % 2 ? 9 : -9)))
          .join("")}
        fill={c2}
        opacity=".55"
      />
    </g>
  );
};

const Rainbow = ({ c = "currentColor" }: { c?: string }) => (
  <>
    {[17, 11, 5].map((r) => (
      <path
        key={r}
        d={`M${32 - r} 36V20A${r} ${r} 0 0 1 ${32 + r} 20V36`}
        fill="none"
        stroke={c}
        strokeWidth="3.6"
      />
    ))}
  </>
);

export default defineTheme({
  slug: "terracotta-boheme",
  accent: "#B45309",
  colors: (acc) => ({ bg: "#FBF0E2", ink: mix(acc, "#1F0C03", 0.66), acc, card: "#FFFAF2" }),
  disp: "'Caprasimo',serif",
  body: "'Figtree',sans-serif",
  google: ["Caprasimo", "Figtree:wght@400;500;600;700"],
  R: 24,
  vars: "--h2:33px;--fbs:36px;--scrs:27px;",
  caption: "Nous vous invitons à célébrer",
  rsvp: "arche",
  ornaments: {
    mark: (
      <Mark w={64}>
        <Rainbow />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMax slice">
        {[250, 200, 150].map((r, i) => (
          <circle
            key={r}
            cx="195"
            cy="520"
            r={r + 60}
            fill={mix(p.band, i % 2 ? p.band : "#FFFFFF", 0.1 + i * 0.03)}
          />
        ))}
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMax slice">
        <rect width="390" height="92" fill={mix(p.acc, "#FFFFFF", 0.78)} />
        {[0, 1, 2, 3].map((k) =>
          [46, 32, 18].map((r, i) => (
            <circle
              key={`${k}${r}`}
              cx={k * 104 + 39}
              cy="92"
              r={r}
              fill={[p.acc, "#EFC79A", mix(p.acc, "#5A1D05", 0.4)][i]}
            />
          )),
        )}
      </svg>
    ),
  },
  hero: (h) => {
    const { acc, bg, ink } = h.p;
    const clay = mix(acc, "#FFFFFF", 0.36);
    const sand = mix(acc, "#FFF1DC", 0.72);
    const earth = mix(acc, "#4A1204", 0.42);
    return (
      <Scene top={0} side={26} align="left" bg={bg} color={ink}>
        <Stage h={492} style={{ marginLeft: -26 }}>
          <Art h={492}>
            <circle cx="70" cy="118" r="46" fill={mix(acc, "#F7B54A", 0.7)} />
            {[
              [40, 22, earth],
              [66, 48, clay],
              [92, 74, sand],
              [118, 100, acc],
            ].map(([x, y, c]) => (
              <path
                key={String(x)}
                d={arch(
                  x as number,
                  y as number,
                  440 - ((x as number) - 40) * 2,
                  492 - (y as number),
                )}
                fill={c as string}
              />
            ))}
          </Art>
          <Photo
            h={h}
            at={[144, 126, 246, 366]}
            style={{ borderRadius: `${"calc(var(--u) * 116)"} 0 0 0` }}
            tone={earth}
            focus="50% 24%"
          />
          <Art h={492} z={1}>
            <g className="r-sway">
              <Pampas
                x={66}
                y={520}
                len={250}
                deg={-9}
                c={mix(sand, "#FFFFFF", 0.4)}
                c2={mix(acc, "#C99A62", 0.6)}
              />
              <Pampas
                x={52}
                y={520}
                len={170}
                deg={-24}
                c={mix(sand, "#FFFFFF", 0.15)}
                c2={mix(acc, "#C99A62", 0.5)}
              />
              <Pampas x={84} y={520} len={190} deg={14} c={mix(clay, "#FFF1DC", 0.55)} c2={acc} />
            </g>
            <path d="M0 484H390V492H0Z" fill={bg} />
          </Art>
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 20 }} />
        <Names
          h={h}
          fit={{ w: 336, max: 62, r: 0.56, inlineMin: 38 }}
          color={h.p.sig}
          ampColor={legible(clay, bg, 3.1)}
          style={{ margin: "8px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
