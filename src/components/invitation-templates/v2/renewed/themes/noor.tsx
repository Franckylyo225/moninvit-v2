import { legible, mix } from "@/lib/link-card/color";
import { f, Mark, range, star } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Noor : « la lumière ». Une fenêtre allumée dans un mur prune, dont le jour tombe jusqu'aux prénoms. */
const NIGHT = "#2B1029";
const AMBER = "#F0C27A";

/**
 * La lumière qui tombe de la fenêtre : un faisceau qui s'élargit, et dedans les
 * étoiles d'un claustra, de plus en plus grandes en s'approchant.
 */
export const khatam = (x: number, y: number, r: number) => star(x, y, 8, r, r * 0.765);
const FALL = range(6).map((i) => {
  const k = 1 + i * 0.2;
  const y = 34 + 44 * (i + 0.1 * i * (i - 1));
  return range(9)
    .map((c) => khatam(f(195 + (c - 4) * 43 * k), f(y), f(15 * k)))
    .join("");
});
const Beam = ({ id, c }: { id: string; c: string }) => (
  <>
    <defs>
      <linearGradient id={`${id}-l`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c} stopOpacity=".17" />
        <stop offset=".45" stopColor={c} stopOpacity=".07" />
        <stop offset="1" stopColor={c} stopOpacity="0" />
      </linearGradient>
      <clipPath id={`${id}-k`}>
        <path d="M66 0H324L448 390H-58Z" />
      </clipPath>
    </defs>
    {/* Trois faisceaux l'un dans l'autre : le bord s'adoucit sans flou. */}
    {["M66 0H324L462 390H-72Z", "M74 0H316L430 390H-40Z", "M84 0H306L396 390H-6Z"].map((d) => (
      <path key={d} d={d} fill={`url(#${id}-l)`} />
    ))}
    <g clipPath={`url(#${id}-k)`} fill={c}>
      {FALL.map((d, i) => (
        <path key={i} d={d} opacity={f((0.13 - i * 0.015) * 100) / 100} />
      ))}
    </g>
  </>
);

/** Fenêtre à pans coupés. */
const pane = (x: number, y: number, w: number, h: number, c: number) =>
  `M${x + c} ${y}H${x + w - c}L${x + w} ${y + c}V${y + h - c}L${x + w - c} ${y + h}H${x + c}L${x} ${y + h - c}V${y + c}Z`;
const [PX, PY, PW, PH, CUT] = [38, 42, 314, 420, 38];
/** Pas des étoiles sur la frise de l'adresse. */
const CELL = 46;
const CLIP = `polygon(${f((CUT / PW) * 100)}% 0,${f(100 - (CUT / PW) * 100)}% 0,100% ${f((CUT / PH) * 100)}%,100% ${f(100 - (CUT / PH) * 100)}%,${f(100 - (CUT / PW) * 100)}% 100%,${f((CUT / PW) * 100)}% 100%,0 ${f(100 - (CUT / PH) * 100)}%,0 ${f((CUT / PH) * 100)}%)`;

export default defineTheme({
  slug: "noor",
  accent: "#8A6D24",
  colors: (acc) => ({
    bg: "#F9F1EC",
    ink: "#34132F",
    acc: acc === "#8A6D24" ? "#6D2A5C" : acc,
    card: "#FFFBF8",
    band: NIGHT,
    bink: "#FBEFE2",
    bmu: AMBER,
    rsb: "#3E1A3A",
    rsi: "#FBEFE2",
  }),
  disp: "'Forum',serif",
  body: "'Figtree',sans-serif",
  google: ["Forum", "Figtree:wght@400;500;600;700"],
  R: 10,
  vars: "--h2:40px;--fbs:44px;--scrs:34px;",
  caption: "Ils se disent oui",
  ornaments: {
    mark: (
      <Mark w={40}>
        <path d={khatam(20, 20, 20)} />
        <path d={khatam(20, 20, 9)} fill="var(--bg)" />
      </Mark>
    ),
    band: () => (
      <svg viewBox="0 0 390 520" preserveAspectRatio="xMidYMin slice">
        <Beam id="mi-noor-b" c={AMBER} />
      </svg>
    ),
    strip: () => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice">
        <rect width="390" height="92" fill="#4A2145" />
        <g fill={AMBER}>
          <path
            d={range(10)
              .map((i) => khatam(i * CELL - 12, 46, 18))
              .join("")}
            opacity=".9"
          />
          <path
            d={range(10)
              .flatMap((i) => [
                star((i + 0.5) * CELL - 12, 23, 4, 13, 5.4),
                star((i + 0.5) * CELL - 12, 69, 4, 13, 5.4),
              ])
              .join("")}
            opacity=".55"
          />
        </g>
      </svg>
    ),
  },
  hero: (h) => {
    const light = h.p.acc === "#6D2A5C" ? AMBER : legible(h.p.acc, NIGHT, 6);
    const pale = mix(light, "#FFFFFF", 0.62);
    return (
      <Scene
        top={0}
        min={844}
        bg={`linear-gradient(180deg,#4A2045 0%,#34143A 40%,${NIGHT} 100%)`}
        color="#FBEFE2"
      >
        <Stage h={490}>
          <Art h={880} style={{ overflow: "visible" }}>
            <g transform="translate(0 440)">
              <Beam id={`${h.id}-r`} c={light} />
            </g>
            {/* La lumière de la pièce sur le bord du mur, puis le cadre. */}
            <path d={pane(PX - 17, PY - 17, PW + 34, PH + 34, CUT + 7)} fill={light} opacity=".2" />
            <path d={pane(PX - 7, PY - 7, PW + 14, PH + 14, CUT + 3)} fill={light} />
            <path d={pane(PX - 3, PY - 3, PW + 6, PH + 6, CUT + 1)} fill={pale} />
          </Art>
          <Photo
            h={h}
            at={[PX, PY, PW, PH]}
            style={{ clipPath: CLIP }}
            tone="#6A3560"
            ink={pale}
            focus="50% 26%"
          />
        </Stage>
        <Caption h={h} color={pale} style={{ position: "relative", marginTop: 24 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 74, r: 0.48, inlineMin: 46 }}
          color={pale}
          ampColor={light}
          style={{ position: "relative", margin: "8px 0 12px" }}
        />
        <When h={h} style={{ position: "relative" }} />
        <Cta h={h} bg={light} ink={NIGHT} style={{ position: "relative", marginTop: 22 }} />
      </Scene>
    );
  },
});
