import { legible, mix } from "@/lib/link-card/color";
import { f, Mark, polar, range, seeded, star } from "../art";
import { Art, Caption, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Bleu Nuit : une carte du ciel dont la voûte s'ouvre sur la photo. */
const rnd = seeded(404);
const STARS = range(70).map(() => [f(rnd() * 390), f(rnd() * 470), f(0.7 + rnd() * rnd() * 2.2)]);
/** Deux constellations inventées, reliées : l'une à gauche, l'autre à droite. */
export const LINKS: Array<Array<[number, number]>> = [
  [
    [28, 92],
    [74, 62],
    [112, 96],
    [92, 146],
    [40, 156],
    [28, 92],
  ],
  [
    [362, 74],
    [318, 56],
    [286, 92],
    [304, 142],
    [352, 168],
  ],
];
export const NIGHT = "#0D1B33";
const GOLD = "#E6C982";

const Compass = () => (
  <Mark w={40}>
    <path d={star(20, 20, 4, 20, 5)} />
    <path d={star(20, 20, 4, 11, 4, 45)} opacity=".7" />
  </Mark>
);

const Sky = ({ c, n = 70, o = 1 }: { c: string; n?: number; o?: number }) => (
  <g fill={c} opacity={o}>
    {STARS.slice(0, n).map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} />
    ))}
  </g>
);

export default defineTheme({
  slug: "bleu-nuit",
  accent: "#1E3A5F",
  colors: (acc) => ({
    bg: NIGHT,
    ink: "#F1EEE3",
    acc: acc === "#1E3A5F" ? GOLD : acc,
    card: "#17294A",
    band: "#17294A",
    bink: "#F1EEE3",
    bmu: GOLD,
  }),
  disp: "'Prata',serif",
  body: "'Figtree',sans-serif",
  google: ["Prata", "Figtree:wght@400;500;600;700"],
  R: 18,
  vars: "--h2:33px;--fbs:36px;--scrs:27px;",
  caption: "Nous vous invitons à célébrer",
  rsvp: "arche",
  ornaments: {
    mark: <Compass />,
    band: (p) => (
      <svg viewBox="0 0 390 470" preserveAspectRatio="xMidYMid slice">
        <Sky c={p.bink} o={0.5} />
        <g fill="none" stroke={GOLD} strokeWidth="1" opacity=".3">
          {[150, 210, 270].map((r) => (
            <circle key={r} cx="195" cy="470" r={r} />
          ))}
        </g>
      </svg>
    ),
    strip: () => (
      <svg viewBox="0 40 390 92" preserveAspectRatio="xMidYMid slice">
        <rect y="40" width="390" height="92" fill="#0A1528" />
        <Sky c="#F1EEE3" />
        {LINKS.map((l, i) => (
          <path
            key={i}
            d={`M${l.map((q) => q.join(" ")).join("L")}`}
            fill="none"
            stroke={GOLD}
            strokeWidth="1.4"
          />
        ))}
      </svg>
    ),
  },
  hero: (h) => {
    const gold = h.p.acc === GOLD ? GOLD : legible(h.p.acc, NIGHT, 4.6);
    return (
      <Scene
        top={56}
        bottom={0}
        min={844}
        bg={`linear-gradient(180deg,#0A1528,${NIGHT} 40%,#1B3560)`}
        color="#F1EEE3"
      >
        <Art h={500}>
          <Sky c="#F1EEE3" />
          {LINKS.map((l, i) => (
            <g key={i}>
              <path
                d={`M${l.map((q) => q.join(" ")).join("L")}`}
                fill="none"
                stroke={gold}
                strokeWidth="1"
                opacity=".55"
              />
              {l.map(([x, y], k) => (
                <path
                  key={k}
                  d={star(x, y, 4, k % 2 ? 7 : 10, 2.2)}
                  fill={gold}
                  className={k % 2 ? "r-twk" : undefined}
                />
              ))}
            </g>
          ))}
        </Art>
        <Caption h={h} color={gold} style={{ position: "relative", maxWidth: 200 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 68, r: 0.55 }}
          ampColor={gold}
          style={
            { position: "relative", margin: "18px 0 16px", "--nl": 1.08 } as React.CSSProperties
          }
        />
        <When h={h} style={{ position: "relative" }} />
        <Stage h={492} style={{ marginTop: "auto" }}>
          <Art h={492}>
            {/* La voûte graduée. */}
            <g fill="none" stroke={gold}>
              <path d={`M-20 492A215 380 0 0 1 410 492`} strokeWidth="1" opacity=".5" />
              <path
                d={range(49)
                  .map((i) => {
                    const [x1, y1] = polar(195, 238, 210, -90 + i * 3.75);
                    const [x2, y2] = polar(195, 238, i % 4 ? 217 : 226, -90 + i * 3.75);
                    return `M${x1} ${y1}L${x2} ${y2}`;
                  })
                  .join("")}
                strokeWidth="1.6"
              />
              <path d="M-15 238A210 210 0 0 1 405 238" strokeWidth="1.6" />
            </g>
          </Art>
          <Photo
            h={h}
            at={[-3, 40, 396, 452]}
            style={{ borderRadius: "50% 50% 0 0 / 43.8% 43.8% 0 0" }}
            focus="50% 30%"
            tone="#22406E"
            ink={gold}
            size={26}
          />
        </Stage>
      </Scene>
    );
  },
});
