import { mix } from "@/lib/link-card/color";
import { Mark, range, Sprig, Tile } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Vert Sauge : une fenêtre du Sud, volets ouverts, sous un rameau d'olivier. */
export const Shutter = ({
  x,
  w,
  c,
  d,
  l,
}: {
  x: number;
  w: number;
  c: string;
  d: string;
  l: string;
}) => (
  <g>
    <rect x={x} y="96" width={w} height="352" fill={c} />
    <rect x={x + 10} y="108" width={w - 20} height="156" fill={d} />
    <rect x={x + 10} y="280" width={w - 20} height="156" fill={d} />
    {range(24).map((i) => (
      <rect
        key={i}
        x={x + 10}
        y={111 + (i % 12) * 13 + (i > 11 ? 172 : 0)}
        width={w - 20}
        height="8"
        fill={i % 12 ? c : l}
      />
    ))}
  </g>
);

export default defineTheme({
  slug: "vert-sauge",
  accent: "#7A8471",
  colors: (acc) => {
    const a = acc === "#7A8471" ? "#5B6850" : acc;
    return {
      bg: "#F6F3EA",
      ink: mix(a, "#10160C", 0.66),
      acc: a,
      card: "#FFFFFF",
      band: mix(a, "#FFFFFF", 0.72),
      bink: mix(a, "#10160C", 0.66),
    };
  },
  disp: "'Marcellus',serif",
  body: "'Figtree',sans-serif",
  google: ["Marcellus", "Figtree:wght@400;500;600;700"],
  R: 6,
  Rb: "6px",
  vars: "--h2:38px;--fbs:42px;--scrs:32px;",
  caption: "Nous vous invitons à célébrer",
  rsvp: "net",
  ornaments: {
    mark: (
      <Mark w={84}>
        <Sprig
          x={8}
          y={24}
          len={70}
          deg={86}
          n={6}
          leafLen={17}
          leafW={6}
          spread={36}
          fill="currentColor"
          sw={1.6}
          bend={-8}
        />
        <circle cx="34" cy="31" r="3.4" />
        <circle cx="56" cy="12" r="3.2" />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice" opacity=".34">
        <Sprig
          x={-20}
          y={420}
          len={330}
          deg={14}
          bend={34}
          n={11}
          leafLen={62}
          leafW={19}
          spread={38}
          fill={p.acc}
        />
        <Sprig
          x={410}
          y={90}
          len={300}
          deg={194}
          bend={34}
          n={10}
          leafLen={58}
          leafW={18}
          spread={38}
          fill={p.acc}
        />
      </svg>
    ),
    strip: (p) => (
      <Tile id="mi-vs-s" w={390} h={13}>
        <rect width="390" height="13" fill={mix(p.acc, "#000000", 0.2)} />
        <rect width="390" height="8" fill={p.acc} />
      </Tile>
    ),
  },
  hero: (h) => {
    const { acc, bg, ink } = h.p;
    const shade = mix(acc, "#10160C", 0.34);
    const wall = "#EFE6D2";
    return (
      <Scene top={0} bg={bg} color={ink}>
        <Stage h={500}>
          <Art h={500}>
            <rect width="390" height="500" fill={wall} />
            <path d="M0 0H390V60C300 84 90 40 0 74Z" fill="#F8F1E1" opacity=".7" />
            <rect x="60" y="82" width="270" height="380" fill="#FFFDF6" />
            <path d="M60 462H330V470H60Z" fill="#D9CBAE" />
          </Art>
          <Photo h={h} at={[74, 96, 242, 352]} tone={shade} />
          <Art h={500} z={1}>
            <path d="M74 96H316V108H86V448H74Z" fill="#1A1F12" opacity=".22" />
            <Shutter x={-18} w={86} c={acc} d={shade} l={mix(acc, "#FFFFFF", 0.3)} />
            <Shutter x={322} w={86} c={acc} d={shade} l={mix(acc, "#FFFFFF", 0.3)} />
            <path d="M40 452H350V474H40Z" fill="#FFFDF6" />
            <path d="M40 474H350V480H40Z" fill="#CDBD9B" />
            <g className="r-hang">
              <Sprig
                x={404}
                y={14}
                len={360}
                deg={276}
                bend={-38}
                n={13}
                leafLen={56}
                leafW={17}
                spread={40}
                fill={mix(acc, "#1E2A14", 0.42)}
                stem="#6B5B3C"
                sw={3}
              />
              {[
                [338, 26],
                [276, 34],
                [204, 62],
                [142, 104],
              ].map(([x, y], i) => (
                <ellipse
                  key={i}
                  cx={x}
                  cy={y}
                  rx="8"
                  ry="11"
                  fill={i % 2 ? "#4B3A4A" : "#6E7A2E"}
                />
              ))}
            </g>
          </Art>
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 22 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 66, r: 0.5, inlineMin: 42 }}
          ampColor={h.p.sig}
          style={{ margin: "8px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
