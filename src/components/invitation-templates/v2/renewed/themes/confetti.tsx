import { legible, mix } from "@/lib/link-card/color";
import { f, Mark, polar, range, seeded } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Confetti : une pluie de papier découpé autour d'une photo en cocarde. */
const rnd = seeded(2027);
const BITS = range(54).map((i) => {
  const [x, y] = [rnd() * 390, rnd() * 500];
  return {
    x: f(x),
    y: f(y),
    r: Math.round(rnd() * 180),
    k: i % 6,
    c: Math.floor(rnd() * 5),
    s: f(0.8 + rnd() * 0.9),
  };
});

export const Bit = ({ x, y, r, k, c, s, tones }: (typeof BITS)[number] & { tones: string[] }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={tones[c]}>
    {k === 0 ? <circle r="8" /> : null}
    {k === 1 ? <rect x="-9" y="-4" width="18" height="8" rx="1" /> : null}
    {k === 2 ? <path d="M-10 0A10 10 0 0 1 10 0Z" /> : null}
    {k === 3 ? <path d="M0-9 9 7H-9Z" /> : null}
    {k === 4 ? (
      <path
        d="M-18 0Q-12-10-6 0T6 0 18 0"
        fill="none"
        stroke={tones[c]}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
    ) : null}
    {k === 5 ? <rect x="-6" y="-6" width="12" height="12" /> : null}
  </g>
);

export const scallop = (cx: number, cy: number, r: number, n: number) =>
  `M${polar(cx, cy, r, 0).join(" ")}${range(n)
    .map(
      (i) =>
        `A${f(((Math.PI * r) / n) * 1.02)} ${f(((Math.PI * r) / n) * 1.02)} 0 0 1 ${polar(cx, cy, r, ((i + 1) * 360) / n).join(" ")}`,
    )
    .join("")}Z`;

export default defineTheme({
  slug: "confetti",
  accent: "#E67E5C",
  colors: (acc) => {
    const a = acc === "#E67E5C" ? "#C4482A" : acc;
    return {
      bg: "#FFF9F0",
      ink: "#33213F",
      acc: a,
      card: "#FFFFFF",
      band: "#33213F",
      bink: "#FFF9F0",
      bmu: "#FFC94D",
    };
  },
  disp: "'Shrikhand',serif",
  body: "'Figtree',sans-serif",
  google: ["Shrikhand", "Figtree:wght@400;500;600;700"],
  R: 26,
  vars: "--h2:33px;--fbs:36px;--scrs:27px;--dotb:50%;",
  caption: "On se marie, et ça se fête",
  ornaments: {
    mark: (
      <Mark w={84}>
        <circle cx="12" cy="24" r="7" />
        <rect x="26" y="6" width="16" height="7" rx="1" transform="rotate(28 34 10)" />
        <path d="M34 34a9 9 0 0 1 18 0Z" transform="rotate(-18 43 34)" />
        <path
          d="M54 14q5-8 10 0t10 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M70 24 80 36H62Z" />
      </Mark>
    ),
    band: () => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice" opacity=".3">
        {BITS.slice(0, 40).map((b, i) => (
          <Bit key={i} {...b} tones={["#E67E5C", "#FFC94D", "#4DB6AC", "#F29AB2", "#7C8CF8"]} />
        ))}
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice">
        <rect width="390" height="92" fill="#FFC94D" />
        {BITS.map((b, i) => (
          <Bit
            key={i}
            {...b}
            y={f(b.y * 0.184)}
            tones={[p.acc, "#FFF9F0", "#1F8A80", "#33213F", "#F29AB2"]}
          />
        ))}
      </svg>
    ),
  },
  hero: (h) => {
    const coral = h.p.acc === "#C4482A" ? "#F0805C" : h.p.acc;
    const tones = [coral, "#1F9C90", "#33213F", "#F48FB1", "#5B6BE8"];
    return (
      <Scene top={0} bg="#FFC94D" color="#33213F">
        <Stage h={500}>
          <Art h={500}>
            {BITS.map((b, i) => (
              <Bit key={i} {...b} tones={tones} />
            ))}
            <path d={scallop(195, 254, 176, 18)} fill={coral} />
            <circle cx="195" cy="254" r="166" fill="#FFF9F0" />
          </Art>
          <Photo
            h={h}
            at={[41, 100, 308, 308]}
            style={{ borderRadius: "50%" }}
            focus="50% 20%"
            tone="#33213F"
            ink="#FFC94D"
          />
          <Art h={500} z={1}>
            {BITS.slice(0, 7).map((b, i) => {
              const [x, y] = polar(195, 254, 172, 200 + i * 47);
              return <Bit key={i} {...b} x={x} y={y} s={1.5} tones={tones} />;
            })}
          </Art>
        </Stage>
        <Caption
          h={h}
          color={legible(mix(coral, "#33213F", 0.6), "#FFC94D", 4.6)}
          style={{ marginTop: -4 }}
        />
        <Names
          h={h}
          fit={{ w: 340, max: 66, r: 0.56, inlineMin: 40 }}
          ampColor={legible(mix(coral, "#B02A10", 0.55), "#FFC94D", 3.1)}
          style={{ margin: "8px 0 10px" }}
        />
        <When h={h} />
        <Cta h={h} bg="#33213F" ink="#FFF9F0" style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
