import { legible, mix } from "@/lib/link-card/color";
import { Mark, star, Tile } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/**
 * Indigo Adinkra : une toile teinte à l'indigo, tamponnée d'un seul signe,
 * Adinkrahene (trois cercles concentriques), et le croissant et l'étoile
 * d'Osram ne Nsoromma, signe d'affection et de fidélité, autour de la photo.
 */
const CRESCENT = "M4 14A18 18 0 0 0 40 14 22 20 0 0 1 4 14Z";
const Osram = () => (
  <Mark w={44}>
    <path d={CRESCENT} transform="translate(0 6)" />
    <path d={star(22, 11, 6, 9, 4.2)} />
  </Mark>
);

export const Stamp = ({ c, w = 5 }: { c: string; w?: number }) => (
  <g fill="none" stroke={c} strokeWidth={w}>
    <circle cx="36" cy="36" r="25" />
    <circle cx="36" cy="36" r="15" />
    <circle cx="36" cy="36" r="4" fill={c} />
  </g>
);

export const INDIGO = "#1B2A4A";

export default defineTheme({
  slug: "indigo-adinkra",
  accent: "#C9A227",
  colors: (acc) => ({
    bg: "#F4EFE6",
    ink: INDIGO,
    acc: acc === "#C9A227" ? INDIGO : acc,
    card: "#FFFFFF",
    band: INDIGO,
    bink: "#F4EFE6",
    bmu: acc === "#C9A227" ? "#E3BF4E" : acc,
  }),
  disp: "'Gloock',serif",
  body: "'Figtree',sans-serif",
  google: ["Gloock", "Figtree:wght@400;500;600;700"],
  R: 12,
  vars: "--h2:36px;--fbs:40px;--scrs:30px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: <Osram />,
    band: () => (
      <Tile id="mi-ia-b" w={72} h={72} opacity={0.1}>
        <Stamp c="#FFFFFF" />
      </Tile>
    ),
    strip: (p) => (
      <Tile id="mi-ia-s" w={72} h={72} scale={0.64}>
        <Stamp c={p.bmu} />
      </Tile>
    ),
  },
  hero: (h) => {
    const gold = h.p.acc === INDIGO ? "#E0B93F" : legible(h.p.acc, INDIGO, 4);
    return (
      <Scene top={0} bg={INDIGO} color="#F6F1E4">
        <Tile id={`${h.id}-t`} w={72} h={72} opacity={0.11}>
          <Stamp c="#FFFFFF" />
        </Tile>
        <Stage h={500}>
          <Art h={500}>
            <circle cx="195" cy="262" r="216" fill={INDIGO} />
            <circle cx="195" cy="262" r="216" fill="#FFFFFF" opacity=".05" />
            {/* Le croissant, ouvert vers le haut, porte la photo. */}
            <path
              d="M8 222A187 187 0 0 0 382 222 192 158 0 0 1 8 222Z"
              fill={gold}
              transform="translate(0 28)"
            />
            <path className="r-twk" d={star(195, 58, 8, 40, 17)} fill={gold} />
          </Art>
          <Photo
            h={h}
            at={[62, 112, 266, 266]}
            style={{ borderRadius: "50%" }}
            focus="50% 20%"
            tone="#2C3F68"
            ink={gold}
          />
          <Art h={500} z={1}>
            <circle cx="195" cy="245" r="136" fill="none" stroke={INDIGO} strokeWidth="8" />
            <circle cx="195" cy="245" r="142" fill="none" stroke={gold} strokeWidth="3" />
          </Art>
        </Stage>
        <Caption h={h} color={gold} style={{ position: "relative" }} />
        <Names
          h={h}
          fit={{ w: 340, max: 66, r: 0.53, inlineMin: 40 }}
          ampColor={gold}
          style={{ position: "relative", margin: "10px 0 12px" }}
        />
        <When h={h} style={{ position: "relative" }} />
        <Cta
          h={h}
          bg={gold}
          ink={mix(INDIGO, "#000000", 0.3)}
          style={{ position: "relative", marginTop: 20 }}
        />
      </Scene>
    );
  },
});
