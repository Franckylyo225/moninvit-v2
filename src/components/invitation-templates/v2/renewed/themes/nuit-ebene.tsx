import { mix } from "@/lib/link-card/color";
import { f, Mark, range } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Nuit d'Ébène : une planche d'ébène dont le fil doré contourne la photo, comme un nœud du bois. */
const [CX, CY, RX, RY] = [195, 268, 124, 196];
/** Une veine verticale, écartée par le nœud quand elle passe à sa hauteur. */
const vein = (x0: number, h: number) => {
  const side = x0 < CX ? -1 : 1;
  const d0 = Math.abs(x0 - CX);
  return range(34)
    .map((i) => {
      const y = -10 + (i * (h + 20)) / 33;
      const t = (y - CY) / (RY + 46);
      const swell = Math.exp(-(t * t) * 1.9);
      const push = (RX + 16) * swell * Math.exp(-d0 / 190) + 4 * Math.sin(y / 61 + x0 / 37);
      return `${i ? "L" : "M"}${f(x0 + side * push)} ${f(y)}`;
    })
    .join("");
};
const VEINS = [
  ...range(15).map((i) => CX - 3 - i * 13 - i * i * 0.35),
  ...range(15).map((i) => CX + 3 + i * 13 + i * i * 0.35),
];

export default defineTheme({
  slug: "nuit-ebene",
  accent: "#C9A227",
  colors: (acc) => ({
    bg: "#14100E",
    ink: "#F3EFE6",
    acc,
    card: "#221C18",
    band: "#221C18",
    bink: "#F3EFE6",
    bmu: acc,
  }),
  disp: "'Tenor Sans',sans-serif",
  body: "'Figtree',sans-serif",
  google: ["Tenor+Sans", "Figtree:wght@400;500;600;700"],
  R: 28,
  vars: "--h2:35px;--fbs:36px;--scrs:28px;",
  caption: "Nous vous invitons à célébrer",
  rsvp: "arche",
  ornaments: {
    mark: (
      <Mark w={40}>
        <g fill="none" stroke="currentColor" strokeWidth="2.6">
          <rect x="14" y="8" width="12" height="24" rx="6" />
          <path d="M20 0C9 6 8 12 8 20S9 34 20 40M20 0C31 6 32 12 32 20S31 34 20 40" />
        </g>
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 540" preserveAspectRatio="xMidYMid slice" opacity=".2">
        <path
          d={VEINS.map((x) => vein(x, 540)).join("")}
          fill="none"
          stroke={p.acc}
          strokeWidth="1.6"
        />
      </svg>
    ),
    strip: (p) => (
      <svg viewBox="0 220 390 92" preserveAspectRatio="xMidYMid slice">
        <path
          d={VEINS.map((x) => vein(x, 540)).join("")}
          fill="none"
          stroke={p.acc}
          strokeWidth="2"
          opacity=".8"
        />
        <rect x="75" y="180" width="240" height="172" rx="86" fill={mix(p.acc, "#14100E", 0.55)} />
      </svg>
    ),
  },
  hero: (h) => {
    const { acc, bg } = h.p;
    return (
      <Scene top={0} bg={bg} color={h.p.ink}>
        <Stage h={524}>
          <Art h={524}>
            <defs>
              <linearGradient id={`${h.id}-g`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={mix(acc, "#FFFFFF", 0.45)} />
                <stop offset=".5" stopColor={acc} />
                <stop offset="1" stopColor={mix(acc, "#3A2A08", 0.45)} />
              </linearGradient>
            </defs>
            <path
              d={VEINS.map((x) => vein(x, 524)).join("")}
              fill="none"
              stroke={`url(#${h.id}-g)`}
              strokeWidth="1.7"
            />
            <rect x="72" y="66" width="246" height="404" rx="123" fill={bg} />
            <rect
              x="78"
              y="72"
              width="234"
              height="392"
              rx="117"
              fill="none"
              stroke={`url(#${h.id}-g)`}
              strokeWidth="3"
            />
          </Art>
          <Photo
            h={h}
            at={[86, 80, 218, 376]}
            style={{ borderRadius: 999 }}
            tone="#2A221C"
            ink={acc}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: "14%",
              background: `linear-gradient(180deg,${bg}00,${bg})`,
            }}
          />
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 8 }} />
        <Names
          h={h}
          fit={{ w: 338, max: 62, r: 0.54, inlineMin: 38 }}
          ampColor={h.p.sig}
          style={{ margin: "10px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
