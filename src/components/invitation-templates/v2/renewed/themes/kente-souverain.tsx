import { legible, mix } from "@/lib/link-card/color";
import { f, Mark, polar, range, wedge } from "../art";
import { KentePattern, type Threads } from "../kente";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Kente Souverain : le grand parasol des cérémonies, ouvert au-dessus des mariés. */
const GREEN = "#0F5132";
export const threads = (acc: string): Threads => ["#14261B", acc, GREEN, "#A83C25", "#FFF7E3"];

const Parasol = () => (
  <Mark w={64}>
    <path d="M4 24A28 21 0 0 1 60 24C56 20 50 20 46 24 42 20 36 20 32 24 28 20 22 20 18 24 14 20 8 20 4 24Z" />
    <path d="M32 24V39M32 3V0" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
  </Mark>
);

const RIBS = [-66, -44, -22, 0, 22, 44, 66];

export default defineTheme({
  slug: "kente-souverain",
  accent: "#D4A017",
  colors: (acc) => ({
    bg: "#F9F4E6",
    ink: "#14261B",
    acc: acc === "#D4A017" ? GREEN : acc,
    card: "#FFFFFF",
    band: "#0A3D25",
    bink: "#FFF7E3",
    bmu: "#F0C24B",
  }),
  disp: "'Bevan',serif",
  body: "'Figtree',sans-serif",
  google: ["Bevan", "Figtree:wght@400;500;600;700"],
  R: 8,
  Rb: "8px",
  vars: "--h2:30px;--fbs:32px;--scrs:25px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: <Parasol />,
    band: () => (
      <svg width="100%" height="100%">
        <defs>
          <KentePattern id="mi-ks-b" c={threads("#D4A017")} scale={0.6} />
        </defs>
        <rect width="19" height="100%" fill="url(#mi-ks-b)" />
        <rect x="100%" width="19" height="100%" transform="translate(-19 0)" fill="url(#mi-ks-b)" />
      </svg>
    ),
    strip: () => (
      <svg width="100%" height="100%">
        <defs>
          <KentePattern id="mi-ks-s" c={threads("#D4A017")} scale={0.72} />
        </defs>
        <rect width="100%" height="100%" fill="url(#mi-ks-s)" />
      </svg>
    ),
  },
  hero: (h) => {
    const gold = h.p.acc === GREEN ? "#D4A017" : h.p.acc;
    const c = threads(gold);
    const id = `${h.id}-k`;
    const [cx, cy, r] = [195, 176, 172];
    return (
      <Scene top={0} bg={h.p.bg} color={h.p.ink}>
        <Stage h={530}>
          <Photo h={h} at={[52, 196, 286, 334]} tone="#0A3D25" ink={gold} focus="50% 20%" />
          <Art h={530} z={1}>
            <defs>
              <KentePattern id={id} c={c} scale={0.86} />
            </defs>
            <path d="M52 196H338V236C296 222 94 222 52 236Z" fill="#000000" opacity=".3" />
            <g className="r-hang">
              {RIBS.slice(0, -1).map((a, i) => (
                <path
                  key={a}
                  d={wedge(cx, cy, 0, r, a * 1.36, RIBS[i + 1] * 1.36)}
                  fill={i % 2 ? gold : GREEN}
                />
              ))}
              <path d={wedge(cx, cy, 96, 138, -90, 90)} fill={`url(#${id})`} />
              <path
                d={RIBS.map((a) => `M${cx} ${cy}L${polar(cx, cy, r, a * 1.36).join(" ")}`).join("")}
                stroke="#14261B"
                strokeWidth="2"
              />
              <path d={wedge(cx, cy, 0, 46, -90, 90)} fill="#A83C25" />
              <path d={wedge(cx, cy, 0, 32, -90, 90)} fill={gold} />
              {/* Le volant : une bande d'étoffe festonnée, puis les franges. */}
              <path
                d={`M7 176H383V198${range(10)
                  .map((i) => `A18.8 15 0 0 1 ${f(383 - (i + 1) * 37.6)} 198`)
                  .join("")}Z`}
                fill={`url(#${id})`}
              />
              <path d="M5 172H385V180H5Z" fill={gold} />
              {range(10).map((i) => (
                <g key={i} transform={`translate(${f(25.8 + i * 37.6)} 213)`}>
                  <circle r="4" fill={gold} />
                  <path d="M-4.5 3H4.5L6 19H-6Z" fill="#A83C25" />
                </g>
              ))}
            </g>
            <circle cx={cx} cy="5" r="8" fill={gold} />
          </Art>
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 22 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 58, r: 0.62, inlineMin: 36 }}
          color="#0A3D25"
          ampColor={legible(mix(gold, "#7A4A00", 0.2), h.p.bg, 3.1)}
          style={{ margin: "10px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
