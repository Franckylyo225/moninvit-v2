import { mix } from "@/lib/link-card/color";
import { Mark, ngon, Tile } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Mashrabiya Sable : la photo vue par l'ouverture d'un claustra de bois tourné. */
/** Fuseaux tournés : une boule à chaque croisement, des quenouilles entre elles. */
export const Lattice = ({ c, d }: { c: string; d: string }) => (
  <>
    <rect width="30" height="30" fill={d} />
    <path d="M15 0V30M0 15H30" stroke={c} strokeWidth="3.4" />
    <path
      d="M12 7.5C12 4 18 4 18 7.5S12 11 12 7.5ZM12 22.5C12 19 18 19 18 22.5S12 26 12 22.5ZM7.5 12C4 12 4 18 7.5 18S11 12 7.5 12ZM22.5 12C19 12 19 18 22.5 18S26 12 22.5 12Z"
      fill={c}
    />
    <circle cx="15" cy="15" r="5.4" fill={c} />
    <path
      d={ngon(0, 0, 4, 5) + ngon(30, 0, 4, 5) + ngon(0, 30, 4, 5) + ngon(30, 30, 4, 5)}
      fill={c}
    />
  </>
);

/** Arc outrepassé : le cercle se referme un peu sous son centre. */
export const horseshoe = (x: number, y: number, w: number, h: number) => {
  const r = w / 2;
  return `M${x + 20} ${y + h}V${y + r + r * 0.6}A${r} ${r} 0 1 1 ${x + w - 20} ${y + r + r * 0.6}V${y + h}Z`;
};

export default defineTheme({
  slug: "mashrabiya-sable",
  accent: "#B98B6E",
  colors: (acc) => {
    const a = acc === "#B98B6E" ? "#8A5836" : acc;
    return {
      bg: "#F3E9D8",
      ink: "#3E2C1D",
      acc: a,
      card: "#FFFAF0",
      band: "#4A3020",
      bink: "#F8ECD8",
      bmu: "#E2BE96",
    };
  },
  disp: "'Gilda Display',serif",
  body: "'Figtree',sans-serif",
  google: ["Gilda+Display", "Figtree:wght@400;500;600;700"],
  R: 12,
  vars: "--h2:36px;--fbs:40px;--scrs:30px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={84}>
        <path d="M0 20h84" stroke="currentColor" strokeWidth="3" />
        <circle cx="42" cy="20" r="9" />
        <path d="M14 20c0-7 14-7 14 0s-14 7-14 0ZM56 20c0-7 14-7 14 0s-14 7-14 0Z" />
        <circle cx="42" cy="20" r="3.6" fill="var(--bg)" />
      </Mark>
    ),
    band: () => (
      <Tile id="mi-ms-b" w={30} h={30} scale={1.3} opacity={0.1}>
        <Lattice c="#FFFFFF" d="#4A3020" />
      </Tile>
    ),
    strip: (p) => (
      <Tile id="mi-ms-s" w={30} h={30} scale={0.77}>
        <Lattice c={mix(p.acc, "#D9A878", 0.35)} d="#3A2416" />
      </Tile>
    ),
  },
  hero: (h) => {
    const wood = h.p.acc;
    const light = mix(wood, "#F0CFA4", 0.42);
    const dark = mix(wood, "#1E0F06", 0.62);
    const id = `${h.id}-c`;
    return (
      <Scene top={0} bg={h.p.bg} color={h.p.ink}>
        <Stage h={506}>
          <div style={{ position: "absolute", inset: 0 }}>
            <Tile id={`${h.id}-t`} w={30} h={30} scale={0.867}>
              <Lattice c={light} d={dark} />
            </Tile>
          </div>
          <Art h={506}>
            <defs>
              <clipPath id={id} clipPathUnits="objectBoundingBox">
                <path d={horseshoe(0, 0, 290, 420)} transform="scale(.003448 .002381)" />
              </clipPath>
            </defs>
            <path d="M0 0H390V16H0ZM0 0H14V506H0ZM376 0H390V506H376Z" fill={wood} />
            <path d={horseshoe(32, 42, 326, 452)} fill={wood} />
            <path d={horseshoe(40, 50, 310, 444)} fill={light} />
            <path d={horseshoe(45, 55, 300, 440)} fill={dark} />
          </Art>
          <Photo
            h={h}
            at={[50, 60, 290, 430]}
            style={{ clipPath: `url(#${id})` }}
            tone={h.p.bg}
            ink={wood}
            focus="50% 26%"
          />
          <Art h={506} z={1}>
            <path d="M0 482H390V506H0Z" fill={wood} />
            <path d="M0 482H390V488H0Z" fill={light} />
          </Art>
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 24 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 66, r: 0.52, inlineMin: 40 }}
          ampColor={h.p.sig}
          style={{ margin: "10px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
