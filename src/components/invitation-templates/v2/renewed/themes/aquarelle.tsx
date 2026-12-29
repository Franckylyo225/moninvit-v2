import { isDark, legible, mix } from "@/lib/link-card/color";
import { blob, Mark, seeded, range, f } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, u, When } from "../kit";

/** Aquarelle : la photo se fond dans le papier, les lavis courent sur tout le haut de page. */
const rnd = seeded(41);
/** Éclaboussures : sur les bords, jamais sous le texte. */
const DROPS = range(34).map((i) => {
  const y = 20 + rnd() * 850;
  const side = rnd() * (y > 530 ? 22 : 74);
  return [f(i % 2 ? 390 - side : side), f(y), f(1.2 + rnd() * rnd() * 8)];
});

/** Le rose d'origine, foncé pour les textes : ses lavis repartent d'un ton plus frais. */
const ROSE = mix("#C97B93", "#4A1530", 0.4);

/** Le contour de la photo : une tache d'eau, dont le bord se dilue dans le papier. */
const PHOTO: [number, number] = [390, 548];
const MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PHOTO.join(" ")}"><filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><g filter="url(#f)">${[
    [206, 268, 0.4],
    [194, 252, 0.55],
    [180, 234, 1],
  ]
    .map(
      ([rx, ry, o], i) =>
        `<path d="${blob(195, 262, rx, ry, 9 + i, 15, 0.07)}" fill-opacity="${o}"/>`,
    )
    .join("")}</g></svg>`,
)}")`;

/**
 * Un lavis : des couches d'eau superposées, plus denses au cœur, puis le liseré de
 * pigment que l'eau pousse au bord en séchant. Des tracés seuls, sans filtre : les
 * téléphones modestes les affichent sans ralentir.
 */
const Pool = ({
  at: [x, y, rx, ry],
  seed,
  c,
  o = 1,
  edge = true,
}: {
  at: [number, number, number, number];
  seed: number;
  c: string;
  o?: number;
  /** Le liseré ; à retirer sous un texte. */
  edge?: boolean;
}) => (
  <g fill={c} opacity={o}>
    {[1.08, 1, 0.9, 0.74].map((k, i) => (
      <path key={k} d={blob(x, y, rx * k, ry * k, seed + (i % 2), 15, 0.15)} opacity=".17" />
    ))}
    {edge ? (
      <path
        d={blob(x, y, rx, ry, seed + 1, 15, 0.15)}
        fill="none"
        stroke={c}
        strokeWidth="1.6"
        opacity=".5"
      />
    ) : null}
  </g>
);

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
    acc: acc === "#C97B93" ? ROSE : acc,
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
    // Des couleurs d'eau : claires et franches, jamais grises.
    const { acc } = h.p;
    const rose =
      acc === ROSE
        ? mix(acc, "#FF9DB8", 0.62)
        : mix(mix(acc, "#FF9DB8", 0.12), "#FFFFFF", isDark(acc) ? 0.38 : 0);
    const peach = mix(rose, "#FFB777", 0.72);
    const mauve = mix(rose, "#A78BE0", 0.6);
    // Le papier une fois teinté : le texte se lit sur lui, pas sur le blanc.
    const wash = mix(bg, rose, 0.4);
    return (
      <Scene top={0} bottom={56} bg={bg} color={ink}>
        <svg
          className="r-art"
          viewBox="0 0 390 900"
          preserveAspectRatio="xMidYMin slice"
          aria-hidden="true"
          style={{ height: "100%", zIndex: -1 }}
        >
          <Pool at={[60, 90, 230, 210]} seed={11} c={rose} />
          <Pool at={[340, 170, 190, 250]} seed={31} c={peach} />
          <Pool at={[60, 450, 220, 200]} seed={53} c={mauve} edge={false} />
          <Pool at={[310, 480, 230, 180]} seed={67} c={rose} edge={false} />
          <Pool at={[14, 768, 150, 122]} seed={83} c={peach} o={0.85} />
          <Pool at={[380, 784, 160, 128]} seed={97} c={mauve} o={0.85} />
          {/* Une goutte d'eau claire a repoussé le pigment : le texte s'y pose. */}
          <Pool at={[195, 668, 168, 104]} seed={19} c={bg} o={0.95} edge={false} />
          {DROPS.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={[rose, peach, mauve][i % 3]} opacity=".7" />
          ))}
        </svg>
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            zIndex: -1,
            insetInline: 0,
            bottom: -3,
            height: u(123),
            background: `linear-gradient(${bg}00,${bg} 94%)`,
          }}
        />
        <Stage h={PHOTO[1]}>
          <Photo
            h={h}
            at={[0, 0, ...PHOTO]}
            style={{
              maskImage: MASK,
              WebkitMaskImage: MASK,
              maskSize: "100% 100%",
              WebkitMaskSize: "100% 100%",
            }}
            tone={mix(rose, "#FFFFFF", 0.35)}
            ink={ink}
          />
          <Art h={PHOTO[1]} z={1}>
            <Pool at={[18, 474, 84, 62]} seed={23} c={mauve} o={0.8} />
            <Pool at={[372, 456, 74, 78]} seed={37} c={peach} o={0.8} />
            <Pool at={[384, 30, 78, 56]} seed={43} c={peach} />
            <Pool at={[4, 26, 72, 66]} seed={59} c={rose} />
          </Art>
        </Stage>
        <Caption h={h} color={legible(h.p.eb, wash, 4.8)} style={{ marginTop: 6 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 76, r: 0.46, inlineMin: 44 }}
          ampColor={legible(h.p.sig, wash, 3.2)}
          style={{ margin: "10px 0 14px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 22 }} />
      </Scene>
    );
  },
});
