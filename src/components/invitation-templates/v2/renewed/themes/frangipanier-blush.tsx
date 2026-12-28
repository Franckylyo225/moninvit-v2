import { legible, mix } from "@/lib/link-card/color";
import { leaf, Mark, polar, range, Tile, Use } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Frangipanier Blush : trois fleurs de porcelaine posées sur une photo aux coins ronds. */
const bloom = (cx: number, cy: number, len: number, w: number, deg: number) => {
  // Pétale en hélice : bombé d'un côté, presque droit de l'autre.
  const at = (r: number, a: number) => polar(cx, cy, r, deg + a).join(" ");
  return `M${cx} ${cy}C${at(len * 0.36, -w * 0.5)} ${at(len * 0.92, -w)} ${at(len, -w * 0.18)}C${at(len * 1.04, w * 0.42)} ${at(len * 0.74, w * 0.72)} ${cx} ${cy}Z`;
};

export const Flower = ({ id, tint, edge }: { id: string; tint: string; edge: string }) => (
  <>
    <radialGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" cx="50" cy="50" r="48">
      <stop offset="0" stopColor="#F2A93B" />
      <stop offset=".34" stopColor="#FBD98A" />
      <stop offset=".62" stopColor="#FFFDF8" />
      <stop offset="1" stopColor={tint} />
    </radialGradient>
    <symbol id={id} viewBox="0 0 100 100">
      {range(5).map((i) => (
        <path
          key={i}
          d={bloom(50, 50, 47, 54, i * 72)}
          fill={`url(#${id}-g)`}
          stroke={edge}
          strokeWidth="1.1"
        />
      ))}
      <path
        d={bloom(50, 50, 47, 54, 0)}
        fill={`url(#${id}-g)`}
        stroke={edge}
        strokeWidth="1.1"
        clipPath={`url(#${id}-c)`}
      />
      <clipPath id={`${id}-c`}>
        <path d="M50 50V0H100V50Z" />
      </clipPath>
    </symbol>
  </>
);

export default defineTheme({
  slug: "frangipanier-blush",
  accent: "#E0836B",
  colors: (acc) => ({
    bg: "#FFF6EF",
    ink: mix(acc, "#2A0C06", 0.72),
    acc: acc === "#E0836B" ? "#B4503A" : acc,
    card: "#FFFFFF",
    band: mix(acc, "#FFFFFF", 0.62),
    bink: mix(acc, "#2A0C06", 0.76),
  }),
  disp: "'DM Serif Display',serif",
  body: "'Figtree',sans-serif",
  google: ["DM+Serif+Display:ital@0;1", "Figtree:wght@400;500;600;700"],
  R: 30,
  vars: "--h2:39px;--fbs:42px;--scrs:32px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={44}>
        <path
          d={range(5)
            .map((i) => bloom(22, 20, 19, 50, i * 72))
            .join("")}
        />
        <circle cx="22" cy="20" r="3" fill="var(--bg)" />
      </Mark>
    ),
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice" opacity=".55">
        <path
          d={range(5)
            .map((i) => bloom(20, 90, 150, 52, i * 72))
            .join("")}
          fill="#FFFFFF"
        />
        <path
          d={range(5)
            .map((i) => bloom(380, 420, 170, 52, i * 72 + 20))
            .join("")}
          fill={mix(p.band, "#FFFFFF", 0.5)}
        />
      </svg>
    ),
    strip: (p) => (
      <Tile id="mi-fb-s" w={78} h={92}>
        <path
          d={range(5)
            .map((i) => bloom(39, 46, 34, 52, i * 72))
            .join("")}
          fill="#FFFFFF"
        />
        <circle cx="39" cy="46" r="5" fill={p.acc} />
      </Tile>
    ),
  },
  hero: (h) => {
    const { ink } = h.p;
    const base = mix(h.p.acc, "#FFFFFF", 0.24);
    const blush = mix(base, "#FFE9D8", 0.66);
    const id = `${h.id}-f`;
    const green = "#4F7A56";
    return (
      <Scene top={0} bg={blush} color={ink}>
        <Stage h={500}>
          <Art h={500}>
            <circle cx="330" cy="120" r="210" fill={mix(base, "#FFE9D8", 0.36)} />
            <path d={leaf(30, 150, 170, 62, 28) + leaf(20, 190, 150, 54, 74)} fill={green} />
            <path
              d={leaf(360, 380, 160, 58, 208) + leaf(372, 350, 130, 48, 150)}
              fill={mix(green, "#1B3324", 0.3)}
            />
          </Art>
          <Photo
            h={h}
            at={[46, 48, 298, 410]}
            style={{
              borderRadius: `${"calc(var(--u) * 16)"} calc(var(--u) * 149) calc(var(--u) * 16) calc(var(--u) * 149)`,
            }}
            tone="#FFFDF8"
            ink={h.p.acc}
          />
          <Art h={500} z={1}>
            <defs>
              <Flower id={id} tint={mix(base, "#FFFFFF", 0.45)} edge={mix(base, "#FFFFFF", 0.3)} />
            </defs>
            <Use id={id} x={66} y={74} s={176} r={-12} />
            <Use id={id} x={330} y={398} s={190} r={22} />
            <Use id={id} x={222} y={448} s={100} r={54} />
          </Art>
        </Stage>
        <Caption h={h} color={ink} style={{ marginTop: 20 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 68, r: 0.49, inlineMin: 42 }}
          ampColor={legible(h.p.acc, blush, 3.1)}
          ampStyle={{ fontStyle: "italic" }}
          style={{ margin: "6px 0 12px" }}
        />
        <When h={h} />
        <Cta h={h} style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
