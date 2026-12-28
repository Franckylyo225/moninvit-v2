import { legible, mix } from "@/lib/link-card/color";
import { clipOf, f, Mark, ragged, range, seeded } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Bogolan Bordeaux : des registres peints à la main, en réserve claire sur la terre bordeaux. */
const rnd = seeded(61);
const j = (n: number, k = 2.4) => f(n + (rnd() - 0.5) * k);
/** Un registre de 390 px de large : zigzag, croix, losanges pointés ou peigne. */
export const zig = (y: number, a: number) =>
  `M-4 ${y}${range(17)
    .map((i) => `L${j(i * 25)} ${j(y + (i % 2 ? a : -a))}`)
    .join("")}`;
export const cross = (y: number) =>
  range(11)
    .map(
      (i) =>
        `M${j(i * 38 + 6)} ${j(y - 10)}L${j(i * 38 + 26)} ${j(y + 10)}M${j(i * 38 + 26)} ${j(y - 10)}L${j(i * 38 + 6)} ${j(y + 10)}`,
    )
    .join("");
export const diamond = (y: number) =>
  range(7)
    .map(
      (i) =>
        `M${j(i * 60 + 15)} ${j(y - 20)}L${j(i * 60 + 40)} ${j(y)}L${j(i * 60 + 15)} ${j(y + 20)}L${j(i * 60 - 10)} ${j(y)}Z`,
    )
    .join("");
export const comb = (y: number) =>
  `M-4 ${y}H394${range(27)
    .map((i) => `M${j(i * 15 + 3)} ${y}V${j(y + 17)}`)
    .join("")}`;
export const line = (y: number) => `M-4 ${j(y)}Q100 ${j(y, 6)} 200 ${j(y)}T394 ${j(y)}`;

const TOP = [line(14), zig(36, 11), line(58), diamond(90), line(122)].join("");
const DOTS_TOP = range(7).map((i) => [j(i * 60 + 15), j(90)]);
const LOW = [line(10), cross(32), line(54), comb(66)].join("");
const EDGE = clipOf(ragged(29, 60, 0.03, 0));

export default defineTheme({
  slug: "bogolan-bordeaux",
  accent: "#D08C34",
  colors: (acc) => {
    const a = acc === "#D08C34" ? "#8A2B38" : acc;
    return {
      bg: "#F7EFE3",
      ink: "#3B1720",
      acc: a,
      card: "#FFFAF1",
      band: "#551523",
      bink: "#F7E9D2",
      bmu: "#E9B56A",
    };
  },
  disp: "'Young Serif',serif",
  body: "'Figtree',sans-serif",
  google: ["Young+Serif", "Figtree:wght@400;500;600;700"],
  R: 6,
  Rb: "6px",
  vars: "--h2:34px;--fbs:38px;--scrs:28px;",
  caption: "Nous vous invitons à célébrer",
  rsvp: "net",
  ornaments: {
    mark: (
      <Mark w={84}>
        <path
          d="M2 30 14 10 26 30 38 10 50 30 62 10 74 30 82 17"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx="14" cy="32" r="3.4" />
        <circle cx="38" cy="32" r="3.4" />
        <circle cx="62" cy="32" r="3.4" />
      </Mark>
    ),
    band: () => (
      <svg
        viewBox="0 0 390 500"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="#F7E9D2"
        strokeWidth="5"
        opacity=".13"
        strokeLinecap="round"
      >
        <path d={TOP} />
        <path d={TOP} transform="translate(0 366)" />
      </svg>
    ),
    strip: () => (
      <svg
        viewBox="0 0 390 92"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="#F7E9D2"
        strokeWidth="4.6"
        strokeLinecap="round"
      >
        <path d={LOW} />
      </svg>
    ),
  },
  hero: (h) => {
    const earth = "#551523";
    const reserve = "#F3DFC0";
    const ochre = legible(h.p.acc === "#8A2B38" ? "#E0A04A" : h.p.acc, earth, 4.6);
    return (
      <Scene top={0} bg={earth} color="#FBF0DD">
        <Stage h={552}>
          <Art h={552}>
            <path d="M0 0H390V136H0Z" fill={mix(earth, "#000000", 0.2)} />
            <path d="M0 462H390V552H0Z" fill={mix(earth, "#000000", 0.2)} />
          </Art>
          <Photo
            h={h}
            at={[0, 124, 390, 342]}
            style={{ clipPath: EDGE }}
            focus="50% 34%"
            tone={ochre}
            ink={earth}
            size={26}
          />
          <Art h={552} z={1}>
            <g
              fill="none"
              stroke={reserve}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={TOP} />
              <path d={LOW} transform="translate(0 464)" />
            </g>
            {DOTS_TOP.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="6" fill={ochre} />
            ))}
          </Art>
        </Stage>
        <Caption h={h} color={ochre} style={{ marginTop: 16 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 62, r: 0.6, inlineMin: 38 }}
          ampColor={ochre}
          style={{ margin: "8px 0 10px" }}
        />
        <When h={h} />
        <Cta h={h} bg={ochre} ink="#2C0911" style={{ marginTop: 18 }} />
      </Scene>
    );
  },
});
