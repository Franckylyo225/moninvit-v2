import { isDark, legible, mix } from "@/lib/link-card/color";
import { alongArch, arch, Mark, RoseSymbol, Tile, Use } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Rose Élégance : une arche de broderie anglaise sur un velours rose profond. */
const IVORY = "#FBF3EA";
const LACE = alongArch(49, 26, 292, 420, 23.6);

const Rosebud = () => (
  <Mark w={64}>
    <path d="M32 6c7 3 11 9 11 16s-5 12-11 12-11-5-11-12S25 9 32 6Z" />
    <path
      d="M32 12c4 3 6 6 6 10s-3 8-6 8-6-4-6-8 2-7 6-10Z"
      fill="none"
      stroke="var(--bg)"
      strokeWidth="1.8"
    />
    <path d="M18 30C12 24 7 23 2 24c3 6 9 9 16 6ZM46 30c6-6 11-7 16-6-3 6-9 9-16 6Z" />
  </Mark>
);

export default defineTheme({
  slug: "rose-elegance",
  accent: "#993556",
  colors: (acc) => ({
    bg: IVORY,
    ink: mix(acc, "#1C0A12", 0.72),
    acc,
    card: "#FFFCF8",
    bmu: "#F6D9DF",
  }),
  disp: "'Playfair Display',serif",
  body: "'Figtree',sans-serif",
  scr: "'Playfair Display',serif",
  google: ["Playfair+Display:ital,wght@0,500;1,500", "Figtree:wght@400;500;600;700"],
  dw: 500,
  vars: "--fbs:38px;--scrs:30px;",
  css: "§ .r-names,§ .k-sig,§ .k-fbig,§ .k-h2{font-style:italic}",
  caption: "Nous vous invitons à célébrer",
  rsvp: "arche",
  ornaments: {
    mark: <Rosebud />,
    band: (p) => (
      <Tile id="mi-re-b" w={54} h={54} opacity={0.16}>
        <circle cx="27" cy="27" r="16" fill="none" stroke={p.bink} strokeWidth="1.6" />
        <circle cx="27" cy="27" r="5" fill={p.bink} />
        <circle cx="0" cy="0" r="7" fill={p.bink} />
        <circle cx="54" cy="0" r="7" fill={p.bink} />
        <circle cx="0" cy="54" r="7" fill={p.bink} />
        <circle cx="54" cy="54" r="7" fill={p.bink} />
      </Tile>
    ),
    strip: (p) => (
      <Tile id="mi-re-s" w={46} h={92}>
        <circle cx="23" cy="92" r="23" fill={p.card} />
        <circle cx="23" cy="86" r="6" fill={p.band} />
        <circle cx="0" cy="40" r="5" fill={p.bink} opacity=".5" />
        <circle cx="46" cy="40" r="5" fill={p.bink} opacity=".5" />
        <circle cx="23" cy="24" r="8" fill="none" stroke={p.bink} strokeWidth="2" opacity=".5" />
      </Tile>
    ),
  },
  hero: (h) => {
    const { acc } = h.p;
    // Le velours reste profond, même avec un or ou une teinte pâle.
    const deep = mix(legible(acc, "#FFFFFF", 5.4), "#1A0410", isDark(acc) ? 0.24 : 0.12);
    const ink = IVORY;
    const rose = `${h.id}-rose`;
    return (
      <Scene top={52} bottom={0} min={844} bg={deep} color={ink}>
        <Tile id={`${h.id}-t`} w={92} h={92} opacity={0.08}>
          <path
            d="M46 14c12 10 12 24 0 34-12-10-12-24 0-34ZM12 50c14-4 26 2 32 16-16 4-28-2-32-16ZM80 50c-14-4-26 2-32 16 16 4 28-2 32-16Z"
            fill={ink}
          />
        </Tile>
        <Caption h={h} style={{ position: "relative" }} />
        <Names
          h={h}
          fit={{ w: 330, max: 74, r: 0.5 }}
          style={{ position: "relative", margin: "14px 0 16px" }}
        />
        <When h={h} style={{ position: "relative" }} />
        <Cta
          h={h}
          bg={IVORY}
          ink={legible(mix(acc, "#1C0A12", 0.45), IVORY, 5)}
          style={{ position: "relative", margin: "20px 0 26px" }}
        />
        <Stage h={446} style={{ marginTop: "auto" }}>
          <Art h={446}>
            <defs>
              <RoseSymbol
                id={rose}
                c={[
                  mix(acc, "#FFFFFF", 0.42),
                  mix(acc, "#FFFFFF", 0.56),
                  mix(acc, "#FFFFFF", 0.7),
                  acc,
                ]}
              />
            </defs>
            {LACE.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="17" fill={IVORY} />
            ))}
            <path d={arch(49, 26, 292, 420)} fill={IVORY} />
            {LACE.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="5" fill={deep} />
            ))}
          </Art>
          <Photo h={h} at={[66, 43, 258, 403]} style={{ borderRadius: "999px 999px 0 0" }} />
          <Art h={446} z={1}>
            <Use id={rose} x={62} y={392} s={104} />
            <Use id={rose} x={20} y={336} s={76} r={40} />
            <Use id={rose} x={6} y={424} s={92} r={100} />
            <Use id={rose} x={330} y={398} s={96} r={70} />
            <Use id={rose} x={374} y={342} s={70} r={20} />
            <Use id={rose} x={388} y={424} s={84} r={140} />
          </Art>
        </Stage>
      </Scene>
    );
  },
});
