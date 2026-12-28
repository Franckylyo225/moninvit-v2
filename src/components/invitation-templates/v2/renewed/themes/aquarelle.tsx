import { mix } from "@/lib/link-card/color";
import { blob, Mark, seeded, range, f } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Aquarelle : trois lavis de rose qui se rejoignent, et la photo peinte dedans. */
const rnd = seeded(41);
const DROPS = range(16).map(() => [
  f(rnd() * 390),
  f(30 + rnd() * 430),
  f(1.6 + rnd() * rnd() * 9),
]);

export const Wash = ({ d, c, o }: { d: string; c: string; o: number }) => (
  <>
    <path d={d} fill={c} opacity={o} />
    <path d={d} fill="none" stroke={c} strokeWidth="2.2" opacity={Math.min(0.8, o + 0.16)} />
  </>
);

export default defineTheme({
  slug: "aquarelle",
  accent: "#C97B93",
  colors: (acc) => ({
    bg: "#FDF7F4",
    ink: mix(acc, "#1E0E1C", 0.76),
    acc: mix(acc, "#4A1530", acc === "#C97B93" ? 0.4 : 0),
    card: "#FFFFFF",
    band: mix(acc, "#FFFFFF", 0.66),
    bink: mix(acc, "#1E0E1C", 0.76),
  }),
  disp: "'Newsreader',serif",
  body: "'Figtree',sans-serif",
  google: ["Newsreader:ital,wght@0,400;1,400", "Figtree:wght@400;500;600;700"],
  R: 26,
  vars: "--h2:40px;--fbs:42px;--scrs:32px;",
  css: "§ .r-names,§ .k-sig,§ .k-fbig,§ .k-h2{font-style:italic}",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={56}>
        <path d={blob(20, 22, 15, 13, 5)} opacity=".45" />
        <path d={blob(35, 18, 14, 14, 12)} opacity=".45" />
        <path d={blob(29, 27, 9, 8, 19)} opacity=".6" />
        <circle cx="52" cy="30" r="2.6" opacity=".7" />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice">
        <Wash d={blob(40, 80, 170, 130, 7)} c={p.acc} o={0.2} />
        <Wash d={blob(360, 420, 190, 150, 23)} c={mix(p.acc, "#F2A65A", 0.55)} o={0.22} />
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice">
        <Wash d={blob(70, 50, 120, 60, 3)} c={p.acc} o={0.35} />
        <Wash d={blob(230, 30, 130, 60, 17)} c={mix(p.acc, "#F2A65A", 0.5)} o={0.35} />
        <Wash d={blob(350, 70, 90, 50, 29)} c={p.acc} o={0.3} />
      </svg>
    ),
  },
  hero: (h) => {
    const { bg, ink } = h.p;
    const rose = mix(h.p.acc, "#FFFFFF", 0.3);
    const peach = mix(rose, "#F6AE6B", 0.6);
    const mauve = mix(rose, "#9A7BC0", 0.42);
    return (
      <Scene top={0} bg={bg} color={ink}>
        <Stage h={470}>
          <Art h={470}>
            <Wash d={blob(110, 130, 190, 170, 11, 10, 0.2)} c={rose} o={0.42} />
            <Wash d={blob(310, 180, 170, 190, 31, 10, 0.2)} c={peach} o={0.44} />
            <Wash d={blob(190, 340, 200, 130, 53, 11, 0.18)} c={mauve} o={0.38} />
            <Wash d={blob(330, 350, 90, 80, 67, 9, 0.2)} c={rose} o={0.4} />
            {DROPS.map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? rose : peach} opacity=".7" />
            ))}
          </Art>
          <Photo
            h={h}
            at={[42, 48, 306, 372]}
            style={{ borderRadius: "58% 42% 46% 54% / 44% 52% 48% 56%" }}
            tone={mix(rose, "#FFFFFF", 0.35)}
            ink={ink}
          />
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 2 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 76, r: 0.46, inlineMin: 44 }}
          ampColor={h.p.sig}
          style={{ margin: "10px 0 14px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 22 }} />
      </Scene>
    );
  },
});
