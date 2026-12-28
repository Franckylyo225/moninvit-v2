import { legible, mix } from "@/lib/link-card/color";
import { f, Mark, range } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Bordeaux : le rideau vient de s'ouvrir, les mariés sont en scène. */
const GOLD = "#DDB36A";

/** Bords des plis, en fractions de la largeur du pan : aucun pli n'a la largeur du voisin. */
const FOLDS = [0, 0.16, 0.27, 0.46, 0.58, 0.79, 1];
/** Largeur du pan en haut, à l'embrasse et au sol. */
const [TOP, TIE, LOW] = [82, 26, 56];
const [Y_TIE, Y_LOW] = [306, 512];

/** Une bande verticale du pan, de la fraction a à la fraction b, qui suit le tombé. */
const drop = (a: number, b: number) => {
  const [t1, m1, l1, t2, m2, l2] = [a * TOP, a * TIE, a * LOW, b * TOP, b * TIE, b * LOW].map(f);
  return (
    `M${t1} 0C${t1} 96 ${m1} 150 ${m1} ${Y_TIE}C${m1} 380 ${l1} 420 ${l1} ${Y_LOW}` +
    `H${l2}C${l2} 420 ${m2} 380 ${m2} ${Y_TIE}C${m2} 150 ${t2} 96 ${t2} 0Z`
  );
};
const strips = (from: number, to: number) =>
  FOLDS.slice(1)
    .map((b, i) => drop(FOLDS[i] + (b - FOLDS[i]) * from, FOLDS[i] + (b - FOLDS[i]) * to))
    .join("");
const FOLD_MID = strips(0.14, 0.86);
const FOLD_LIT = strips(0.32, 0.6);

type Velvet = { dark: string; mid: string; lit: string; gold: string };
const velvet = (acc: string, gold: string): Velvet => ({
  dark: mix(acc, "#120006", 0.62),
  mid: mix(acc, "#120006", 0.16),
  lit: mix(acc, "#FF8F8F", 0.22),
  gold,
});

const Pan = ({ c }: { c: Velvet }) => (
  <g>
    <path d={drop(0, 1)} fill={c.dark} />
    <path d={FOLD_MID} fill={c.mid} />
    <path d={FOLD_LIT} fill={c.lit} />
    <path
      d={`M-4 ${Y_TIE - 12}Q14 ${Y_TIE + 8} ${TIE + 3} ${Y_TIE - 2}V${Y_TIE + 8}Q14 ${Y_TIE + 18} -4 ${Y_TIE - 2}Z`}
      fill={c.gold}
    />
  </g>
);

/** Le lambrequin : trois festons de velours et leur frange. */
const swag = (x: number, w: number, y: number, d: number) =>
  `M${f(x)} ${y}C${f(x + w * 0.16)} ${f(y + d * 1.3)} ${f(x + w * 0.84)} ${f(y + d * 1.3)} ${f(x + w)} ${y}`;
const Valance = ({ c, y = 0 }: { c: Velvet; y?: number }) => (
  <g transform={y ? `translate(0 ${y})` : undefined}>
    {[
      [-24, 156],
      [258, 156],
      [112, 166],
    ].map(([x, w]) => (
      <g key={x}>
        <path
          d={swag(x, w, 14, 66)}
          fill="none"
          stroke={c.gold}
          strokeWidth="13"
          strokeDasharray="2.2 1.6"
          transform="translate(0 5)"
        />
        <path d={`${swag(x, w, 12, 66)}V0H${x}Z`} fill={c.dark} />
        {[56, 41, 25].map((d, i) => (
          <path
            key={d}
            d={swag(x + 5 + i * 3, w - 10 - i * 6, 10, d)}
            fill="none"
            stroke={i === 1 ? c.lit : c.mid}
            strokeWidth={i === 1 ? 5 : 10}
          />
        ))}
        <path d={swag(x, w, 12, 66)} fill="none" stroke={c.gold} strokeWidth="2.6" />
      </g>
    ))}
    <path d="M0 -4H390V16H0Z" fill={c.mid} />
    <path d="M0 15H390V18H0Z" fill={c.gold} />
  </g>
);

export default defineTheme({
  slug: "bordeaux",
  accent: "#8A1C34",
  colors: (acc) => {
    const night = mix(acc, "#14020A", 0.74);
    return {
      bg: "#FBF3E8",
      ink: mix(acc, "#14020A", 0.66),
      acc,
      card: "#FFFCF6",
      band: night,
      bink: "#FFF1DC",
      bmu: GOLD,
    };
  },
  disp: "'Vidaloka',serif",
  body: "'Figtree',sans-serif",
  google: ["Vidaloka", "Figtree:wght@400;500;600;700"],
  R: 8,
  vars: "--h2:36px;--fbs:40px;--scrs:31px;",
  // Le lambrequin du compte à rebours garde sa place au-dessus du titre.
  css: "§ .k-band{padding-top:122px}",
  caption: "Le rideau se lève sur",
  ornaments: {
    mark: (
      <Mark w={60}>
        <path d="M0 2H60V6H0Z" />
        <path d="M2 8H28C27 20 16 24 9 25 10 30 13 34 16 38H2ZM58 8H32C33 20 44 24 51 25 50 30 47 34 44 38H58Z" />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 520" preserveAspectRatio="xMidYMin slice">
        <Valance c={velvet(p.acc, GOLD)} />
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMin slice">
        <rect width="390" height="92" fill={mix(p.acc, "#14020A", 0.8)} />
        <Valance c={velvet(p.acc, GOLD)} />
      </svg>
    ),
  },
  hero: (h) => {
    const night = h.p.band;
    const c = velvet(h.p.acc, GOLD);
    return (
      <Scene top={0} bg={night} color="#FFF1DC" min={844}>
        <Stage h={550}>
          <Photo
            h={h}
            at={[14, 0, 362, 512]}
            focus="50% 26%"
            tone={mix(night, "#FFD9A0", 0.12)}
            ink={GOLD}
            size={26}
          />
          <Art h={550} z={1}>
            {/* Le plateau, ses planches et le nez de scène. */}
            <path d="M0 508H390V538H0Z" fill={mix(night, "#C98A4B", 0.42)} />
            <path
              d={range(13)
                .map((i) => `M${f(195 + (i - 6) * 29)} 508L${f(195 + (i - 6) * 38)} 538`)
                .join("")}
              stroke={mix(night, "#000000", 0.2)}
              strokeWidth="1.4"
            />
            <path d="M0 538H390V550H0Z" fill={mix(night, "#000000", 0.35)} />
            <path d="M0 536H390V540H0Z" fill={GOLD} />
            {/* L'ombre des pans sur les planches. */}
            <path
              d="M0 510H66C70 520 40 526 0 526ZM390 510H324C320 520 350 526 390 526Z"
              fill={mix(night, "#000000", 0.5)}
              opacity=".55"
            />
            <Pan c={c} />
            <g transform="translate(390 0) scale(-1 1)">
              <Pan c={c} />
            </g>
            <Valance c={c} />
          </Art>
        </Stage>
        <Caption h={h} color={GOLD} style={{ marginTop: 26 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 66, r: 0.52, inlineMin: 40 }}
          ampColor={GOLD}
          style={{ margin: "10px 0 14px" }}
        />
        <When h={h} />
        <Cta
          h={h}
          bg={GOLD}
          ink={legible("#2A0710", GOLD, 7)}
          style={{ marginTop: 22, borderRadius: 6 }}
        />
      </Scene>
    );
  },
});
