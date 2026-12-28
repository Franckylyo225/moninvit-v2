import { isDark, mix } from "@/lib/link-card/color";
import { BractSymbol, bract, f, leaf, Mark, polar, range, seeded, star, Use } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Orientale : la porte d'un riad, son bougainvillier et sa lanterne. */
/** Le grand arc, tracé dans un cadre de 340 × 446. */
const ARCH =
  "M12 446V178C-6 166 -4 128 12 108C38 74 82 62 124 40C144 29 158 14 170 0C182 14 196 29 216 40C258 62 302 74 328 108C344 128 346 166 328 178V446Z";

/** Une seule branche : elle passe le mur en haut à droite et retombe le long du montant. */
const rnd = seeded(41);
const TRUNK = "M400 22C352 18 322 30 292 26M372 22C372 80 384 130 376 210";
const spot = (x: number, y: number, dx: number, dy: number, s: number) => ({
  x: f(x + (rnd() - 0.5) * dx),
  y: f(y + (rnd() - 0.5) * dy),
  s: f(s + rnd() * 18),
  r: f(rnd() * 120),
});
const FLOWERS = [
  ...range(9).map((i) => spot(276 + i * 14, 16 + i * 2, 16, 30, 32 + i * 2)),
  ...range(7).map((i) => spot(382 - (i % 2) * 14, 44 + i * 22, 22, 14, 46 - i * 2)),
  spot(384, 212, 8, 8, 28),
];
const LEAVES = [
  ...range(9).map((i) => leaf(f(268 + i * 15), f(24 + (i % 3) * 10), 34, 16, 130 + i * 21)),
  ...range(6).map((i) => leaf(f(378 - (i % 2) * 8), f(52 + i * 28), 34, 16, i % 2 ? 230 : 160)),
  leaf(256, 24, 26, 12, 262),
].join("");

/** Zellige du seuil : une étoile, quatre losanges. */
const Tiles = ({ y, n, s, c, d }: { y: number; n: number; s: number; c: string; d: string }) => (
  <>
    <path
      d={range(n)
        .map((i) => star(f((i + 0.5) * s), y + s / 2, 8, s * 0.42, s * 0.3, 22.5))
        .join("")}
      fill={c}
    />
    <path
      d={range(n + 1)
        .map(
          (i) => star(i * s, y, 4, s * 0.26, s * 0.14) + star(i * s, y + s, 4, s * 0.26, s * 0.14),
        )
        .join("")}
      fill={d}
    />
  </>
);

const Lantern = ({ bronze }: { bronze: string }) => (
  <g className="r-hang">
    <path d="M46 -4V34" stroke={bronze} strokeWidth="1.8" />
    <circle cx="46" cy="37" r="3.4" fill="none" stroke={bronze} strokeWidth="2" />
    <path d="M46 40C48 47 58 50 60 58H32C34 50 44 47 46 40Z" fill={bronze} />
    <path d="M33 60H59L62 92H30Z" fill="#FBD88A" />
    <path d="M42 60H50L51 92H41Z" fill="#FFF3CE" />
    <path
      d="M33 60H59L62 92H30ZM42 60 41 92M50 60 51 92M31.5 76H60.5"
      fill="none"
      stroke={bronze}
      strokeWidth="2.2"
    />
    <path d="M28 92H64L56 102H36ZM43 102H49L46 110Z" fill={bronze} />
  </g>
);

export default defineTheme({
  slug: "orientale",
  accent: "#8E2A55",
  colors: (acc) => ({
    bg: "#F8EFE0",
    ink: "#3A2620",
    acc: acc === "#8E2A55" ? "#A02A60" : acc,
    card: "#FFFBF3",
    band: mix(acc === "#8E2A55" ? "#8E2A55" : acc, "#1C0510", 0.42),
    bink: "#FBEBD6",
    bmu: "#EFC987",
  }),
  disp: "'Petrona',serif",
  body: "'Figtree',sans-serif",
  google: ["Petrona:ital,wght@0,500;1,500", "Figtree:wght@400;500;600;700"],
  dw: 500,
  R: 16,
  vars: "--h2:36px;--fbs:42px;--scrs:32px;",
  css: "§ .k-sig,§ .k-fbig{font-style:italic}",
  caption: "Deux âmes, un chemin",
  rsvp: "arche",
  ornaments: {
    mark: (
      <Mark w={64}>
        <path d={[0, 120, 240].map((a) => bract(32, 22, 19, a)).join("")} />
        <path d={leaf(16, 26, 16, 9, 262) + leaf(48, 26, 16, 9, 98)} opacity=".6" />
        {[60, 180, 300].map((a) => (
          <circle
            key={a}
            cx={polar(32, 22, 4, a)[0]}
            cy={polar(32, 22, 4, a)[1]}
            r="2"
            fill="var(--bg)"
          />
        ))}
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 520" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke={p.bmu} opacity=".32">
          <path d={ARCH} transform="translate(-19 14) scale(1.26 1.4)" strokeWidth="1.4" />
          <path d={ARCH} transform="translate(-30 2) scale(1.324 1.44)" strokeWidth="0.8" />
        </g>
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice">
        <rect width="390" height="92" fill="#1F5A55" />
        <Tiles y={0} n={9} s={46} c="#F8EFE0" d={p.acc} />
        <Tiles y={46} n={9} s={46} c="#F8EFE0" d={p.acc} />
      </svg>
    ),
  },
  hero: (h) => {
    const { acc } = h.p;
    const id = h.id;
    const wall = "#F3E4CB";
    return (
      <Scene top={0} bg={h.p.bg} color={h.p.ink} min={844}>
        <Stage h={564}>
          <Art h={564}>
            <defs>
              <clipPath id={`${id}-c`} clipPathUnits="objectBoundingBox">
                <path d={ARCH} transform="translate(.0029 0) scale(.002924 .002242)" />
              </clipPath>
              <linearGradient id={`${id}-w`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FBF1DF" />
                <stop offset="1" stopColor="#EAD5B4" />
              </linearGradient>
            </defs>
            <rect width="390" height="528" fill={`url(#${id}-w)`} />
            {/* L'encadrement en creux, puis l'épaisseur du mur : à l'ombre à droite, au soleil à gauche. */}
            <path d="M10 528V10H380V528" fill="none" stroke="#D9BF95" strokeWidth="1.8" />
            <path d={ARCH} transform="translate(13 22) scale(1.071 1.136)" fill="#C9A978" />
            <path d={ARCH} transform="translate(16 27) scale(1.053 1.125)" fill={wall} />
            <path d={ARCH} transform="translate(22 33) scale(1.018 1.111)" fill="#A98455" />
          </Art>
          <Photo
            h={h}
            at={[29, 42, 336, 486]}
            style={{ clipPath: `url(#${id}-c)` }}
            tone={mix(acc, "#FFF3E4", 0.2)}
            ink="#FBEBD6"
            focus="50% 26%"
          />
          <Art h={564} z={1}>
            <defs>
              <BractSymbol
                id={`${id}-b`}
                c={[acc, mix(acc, "#FFFFFF", isDark(acc) ? 0.24 : 0.4), mix(acc, "#FF8FBE", 0.36)]}
                d={mix(acc, "#2A0418", 0.4)}
              />
            </defs>
            <path d="M0 526H390V564H0Z" fill="#1F5A55" />
            <Tiles y={530} n={13} s={30} c="#F8EFE0" d={mix(acc, "#FFFFFF", 0.12)} />
            <path d="M0 522H390V529H0Z" fill="#E3CBA2" />
            <path d="M0 561H390V564H0Z" fill="#C9A978" />
            <Lantern bronze="#7A5426" />
            <path d={TRUNK} fill="none" stroke="#7A5A3E" strokeWidth="4.6" strokeLinecap="round" />
            <path d={LEAVES} fill="#4E7048" />
            {FLOWERS.map((v, i) => (
              <Use key={i} id={`${id}-b`} {...v} />
            ))}
          </Art>
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 22 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 68, r: 0.47, inlineMin: 42 }}
          ampColor={h.p.sig}
          style={{ margin: "8px 0 12px", fontStyle: "italic" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
