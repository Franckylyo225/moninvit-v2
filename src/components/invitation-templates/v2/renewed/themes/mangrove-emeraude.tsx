import { legible, mix } from "@/lib/link-card/color";
import { f, leaf, Mark, polar, range, Tile } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Mangrove Émeraude : la pleine lune se lève sur l'eau, entre les palétuviers. */
export const Roots = ({ flip, c }: { flip?: boolean; c: string }) => (
  <g transform={flip ? "translate(390 0) scale(-1 1)" : undefined}>
    <path d="M-20 0C18 60 30 150 18 262 12 330 6 380 -20 470Z" fill={c} />
    <g fill="none" stroke={c} strokeLinecap="round">
      <path d="M8 250C52 280 74 340 78 470" strokeWidth="11" />
      <path d="M6 290C34 320 46 380 46 470" strokeWidth="9" />
      <path d="M14 220C78 240 112 330 118 470" strokeWidth="9" />
      <path d="M16 196C100 200 150 330 156 470" strokeWidth="6.5" />
      <path d="M20 120C60 96 92 90 126 96" strokeWidth="7" />
      <path d="M18 170C54 150 84 148 110 158" strokeWidth="5" />
    </g>
    <path
      d={[
        [126, 96, 60],
        [118, 95, 110],
        [104, 92, 20],
        [90, 92, 130],
        [74, 94, 10],
        [110, 158, 70],
        [98, 154, 120],
        [80, 150, 30],
        [44, 108, -10],
        [60, 100, 150],
      ]
        .map(([x, y, a]) => leaf(x, y, 46, 21, a))
        .join("")}
      fill={c}
    />
  </g>
);

const RIPPLES = range(11).map((i) => {
  const w = 150 - i * 9 + (i % 3) * 22;
  return `M${f(195 - w / 2 + (i % 2 ? 9 : -9))} ${f(410 + i * 7.4)}h${f(w)}`;
});

export default defineTheme({
  slug: "mangrove-emeraude",
  accent: "#1F5C4A",
  colors: (acc) => ({
    bg: "#F3F4EA",
    ink: mix(acc, "#04120D", 0.55),
    acc,
    card: "#FFFFFF",
    band: mix(acc, "#04120D", 0.42),
  }),
  disp: "'Philosopher',sans-serif",
  body: "'Figtree',sans-serif",
  google: ["Philosopher:wght@700", "Figtree:wght@400;500;600;700"],
  dw: 700,
  R: 14,
  vars: "--h2:36px;--fbs:40px;--scrs:30px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={70}>
        <circle cx="35" cy="15" r="12" />
        <path
          d="M12 31h46M20 37h30"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice">
        <g transform="translate(0 40)">
          <Roots c={mix(p.band, "#FFFFFF", 0.07)} />
          <Roots flip c={mix(p.band, "#FFFFFF", 0.07)} />
        </g>
      </svg>
    ),
    strip: (p) => (
      <Tile id="mi-me-s" w={120} h={31}>
        <path
          d="M0 10Q15 2 30 10T60 10 90 10 120 10M-30 25Q-15 17 0 25T30 25 60 25 90 25 120 25"
          fill="none"
          stroke={mix(p.band, "#FFFFFF", 0.42)}
          strokeWidth="2.4"
        />
      </Tile>
    ),
  },
  hero: (h) => {
    // La nuit reste foncée, même avec une couleur claire.
    const acc = legible(h.p.acc, "#FFFFFF", 4.8);
    const night = mix(acc, "#04120D", 0.42);
    const water = mix(acc, "#04120D", 0.12);
    const moon = "#F6EDCF";
    const dark = mix(acc, "#020A07", 0.74);
    return (
      <Scene top={0} bg={water} color="#F6F3E3">
        <Stage h={496}>
          <Art h={496}>
            <rect width="390" height="402" fill={night} />
            <circle cx="195" cy="222" r="188" fill={moon} opacity=".1" />
            <circle cx="195" cy="222" r="170" fill={moon} opacity=".16" />
            <circle cx="195" cy="222" r="154" fill={moon} />
          </Art>
          <Photo
            h={h}
            at={[50, 77, 290, 290]}
            style={{ borderRadius: "50%" }}
            focus="50% 18%"
            tone={mix(moon, acc, 0.16)}
            ink={night}
          />
          <Art h={496} z={1}>
            <rect y="402" width="390" height="95" fill={water} />
            <path
              d={RIPPLES.join("")}
              stroke={moon}
              strokeWidth="3.4"
              strokeLinecap="round"
              opacity=".62"
              className="r-drift"
            />
            <Roots c={dark} />
            <Roots flip c={dark} />
            <path d="M0 470Q60 456 130 470T260 470 390 466V497H0Z" fill={water} />
          </Art>
        </Stage>
        <Caption h={h} style={{ marginTop: 6 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 68, r: 0.52, inlineMin: 42 }}
          color="#FFFFFF"
          ampColor={mix(moon, acc, 0.2)}
          style={{ margin: "8px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} bg={moon} ink={night} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
