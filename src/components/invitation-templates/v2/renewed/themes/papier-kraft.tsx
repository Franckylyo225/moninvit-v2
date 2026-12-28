import { mix } from "@/lib/link-card/color";
import { f, Mark, range, Tile } from "../art";
import {
  Art,
  Caption,
  Cta,
  defineTheme,
  Names,
  Photo,
  Scene,
  Stage,
  u,
  When,
  type Hero,
} from "../kit";

/** Papier Kraft : un colis ficelé, la photo en grand timbre dentelé, le cachet de la poste. */
/** Contour d'un timbre : dents rondes régulières sur les quatre côtés. */
export const stamp = (x: number, y: number, nx: number, ny: number, s: number) => {
  const r = s * 0.3;
  const edge = (n: number, dx: number, dy: number) =>
    range(n)
      .map(
        () =>
          `l${f(dx * (s / 2 - r))} ${f(dy * (s / 2 - r))}a${r} ${r} 0 0 0 ${f(dx * r * 2)} ${f(dy * r * 2)}l${f(dx * (s / 2 - r))} ${f(dy * (s / 2 - r))}`,
      )
      .join("");
  return `M${x} ${y}${edge(nx, 1, 0)}${edge(ny, 0, 1)}${edge(nx, -1, 0)}${edge(ny, 0, -1)}Z`;
};

const Postmark = ({ h, c }: { h: Hero; c: string }) => (
  <g transform="translate(300 86) rotate(-13)" fill="none" stroke={c} strokeWidth="2.6">
    <circle r="50" fill="#FFFAF0" fillOpacity=".86" />
    <circle r="32" />
    {[-15, -5, 5, 15].map((y) => (
      <path key={y} d={`M52 ${y}q14-8 28 0t28 0 28 0`} />
    ))}
    <defs>
      <path id={`${h.id}-o`} d="M-37 0A37 37 0 1 1 37 0A37 37 0 1 1-37 0" />
    </defs>
    <g
      fill={c}
      stroke="none"
      style={{ fontFamily: "var(--body)", fontWeight: 700 }}
      textAnchor="middle"
    >
      <text fontSize="13" letterSpacing="1">
        <textPath href={`#${h.id}-o`} startOffset="25%">
          {h.city.length <= 14 ? h.city.toLocaleUpperCase("fr-FR") : ""}
        </textPath>
      </text>
      {h.dd ? (
        <>
          <text y="1" fontSize="17">{`${h.dd}.${h.mm}`}</text>
          <text y="17" fontSize="14">
            {h.yyyy}
          </text>
        </>
      ) : null}
    </g>
  </g>
);

export default defineTheme({
  slug: "papier-kraft",
  accent: "#993556",
  colors: (acc) => {
    const a = acc === "#993556" ? "#8E2F3C" : acc;
    return {
      bg: "#F3E6CF",
      ink: "#3B2A1C",
      acc: a,
      card: "#FFFAF0",
      band: "#C89F6C",
      bink: "#2C1D11",
      bmu: "#4A3320",
    };
  },
  disp: "'Special Elite',monospace",
  body: "'Courier Prime',monospace",
  google: ["Special+Elite", "Courier+Prime:wght@400;700"],
  R: 3,
  Rb: "3px",
  vars: "--h2:32px;--fbs:34px;--scrs:26px;",
  css: "§ .r-cap{letter-spacing:0;text-transform:none;font-size:16px}§ .k-eb{letter-spacing:.02em;text-transform:none;font-size:15px}",
  caption: "Nous vous invitons à célébrer",
  rsvp: "billet",
  ornaments: {
    mark: (
      <Mark w={60}>
        <path d="M3 4H57V36H3Z" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M3 5 30 24 57 5" fill="none" stroke="currentColor" strokeWidth="3" />
      </Mark>
    ),
    band: () => (
      <svg width="100%" height="100%">
        <rect x="18" width="5" height="100%" fill="#F8EBD2" opacity=".7" />
        <rect y="30" width="100%" height="5" fill="#F8EBD2" opacity=".7" />
      </svg>
    ),
    strip: (p) => (
      <Tile id="mi-pk-s" w={72} h={92}>
        <rect width="72" height="92" fill="#FFFAF0" />
        <path d="M0 58H72V92H0Z" fill="#FFFAF0" />
        <path d="M8 36H26L16 56H-2Z" fill={p.acc} />
        <path d="M44 36H62L52 56H34Z" fill="#2F4A6B" />
      </Tile>
    ),
  },
  hero: (h) => {
    const kraft = "#C89F6C";
    return (
      <Scene top={0} bottom={40} side={22} bg={kraft} color="#2C1D11">
        <Tile id={`${h.id}-t`} w={46} h={38} opacity={0.3}>
          <path
            d="M4 8h9M26 4h6M14 22h13M36 28h7M2 32h6"
            stroke="#8D6438"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </Tile>
        <Stage h={456}>
          <Art h={456}>
            <path
              d="M58 0C61 150 56 300 60 456M0 414C130 420 260 408 390 415"
              fill="none"
              stroke="#8D6438"
              strokeWidth="6"
            />
            <path
              d="M58 0C61 150 56 300 60 456M0 414C130 420 260 408 390 415"
              fill="none"
              stroke="#F8EBD2"
              strokeWidth="3.6"
              strokeDasharray="7 2.4"
            />
          </Art>
          <div style={{ position: "absolute", inset: 0, transform: "rotate(-3deg)" }}>
            <Art h={456}>
              <path
                d={stamp(48, 36, 14, 18, 21)}
                fill="#2C1D11"
                opacity=".22"
                transform="translate(4 7)"
              />
              <path d={stamp(48, 36, 14, 18, 21)} fill="#FFFAF0" />
            </Art>
            <Photo
              h={h}
              at={[66, 54, 258, 342]}
              tone={mix(h.p.acc, "#FFFFFF", 0.12)}
              focus="50% 28%"
            />
          </div>
          <Art h={456} z={1}>
            <Postmark h={h} c="#4A2A20" />
          </Art>
        </Stage>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            marginTop: u(-22),
            padding: "24px 18px 22px",
            background: "#FFFAF0",
            boxShadow: "0 10px 18px -8px rgba(44,29,17,.45)",
            transform: "rotate(.8deg)",
          }}
        >
          <Caption h={h} color={h.p.eb} />
          <Names
            h={h}
            fit={{ w: 300, max: 50, r: 0.62, inlineMin: 32 }}
            ampColor={h.p.sig}
            style={{ margin: "12px 0 10px", "--nl": 1.12, "--nt": "-.03em" } as React.CSSProperties}
          />
          <When h={h} />
        </div>
        <Cta h={h} style={{ marginTop: 22 }} />
      </Scene>
    );
  },
});
