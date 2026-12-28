import { legible, mix } from "@/lib/link-card/color";
import { Mark } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, u, When } from "../kit";

/** Grâce : un écrin de laque noire ouvert ; les prénoms sous le couvercle, la photo dans son lit. */
const LACQUER = "#12100E";
const GOLD = "#DDBE7C";

/** Le satin du couvercle : quelques plis larges, jamais deux de la même largeur. */
const satin = (a: string, b: string, c: string) =>
  `linear-gradient(112deg,${a} 0%,${b} 13%,${a} 27%,${c} 41%,${b} 47%,${a} 61%,${b} 78%,${c} 85%,${a} 100%)`;

export default defineTheme({
  slug: "grace",
  accent: "#8A6D24",
  colors: (acc) => ({
    bg: "#F8F4EC",
    ink: "#1B1815",
    acc,
    card: "#FFFDF8",
    band: LACQUER,
    bink: "#F6EFE1",
    bmu: acc === "#8A6D24" ? GOLD : legible(acc, LACQUER, 4.6),
    rsb: LACQUER,
    rsi: "#F6EFE1",
  }),
  disp: "'Bodoni Moda',serif",
  body: "'Figtree',sans-serif",
  google: ["Bodoni+Moda:ital,opsz,wght@0,6..96,500;1,6..96,500", "Figtree:wght@400;500;600;700"],
  dw: 500,
  R: 6,
  Rb: "4px",
  vars: "--h2:35px;--fbs:40px;--scrs:31px;",
  css: "§ .k-sig,§ .k-fbig{font-style:italic}\n§ .k-h2,§ .k-sig,§ .k-fbig,§ .k-h3{font-variation-settings:'opsz' 20}\n§ .k-cdd b,§ .k-cdr b,§ .k-cddate,§ .k-ev time{font-variation-settings:'opsz' 11}",
  caption: "Ils se disent oui",
  ornaments: {
    mark: (
      <Mark w={84}>
        <path d="M0 20H26M58 20H84" stroke="currentColor" strokeWidth="1.6" />
        <path d="M30 11h11v18H30ZM43 11h11v18H43Z" />
        <path d="M42 6V34" stroke="currentColor" strokeWidth="2.4" />
      </Mark>
    ),
    band: (p) => (
      <div
        style={{
          position: "absolute",
          inset: 14,
          borderRadius: 10,
          background: satin("#191613", "#26221D", "#312B24"),
          boxShadow: `inset 0 0 0 1.5px ${mix(p.bmu, LACQUER, 0.35)}`,
        }}
      />
    ),
    strip: (p) => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice">
        <rect width="390" height="92" fill="#1B1815" />
        <path d="M0 0H130L90 92H0ZM210 0H250L204 92H168Z" fill="#2A2520" />
        <path d="M0 46H390" stroke={p.bmu} strokeWidth="1.6" />
        <rect x="150" y="37" width="90" height="18" rx="3" fill={p.bmu} />
        <path d="M195 33V59" stroke={LACQUER} strokeWidth="3" />
      </svg>
    ),
  },
  hero: (h) => {
    const gold = h.p.bmu;
    const pale = mix(gold, "#FFFFFF", 0.5);
    const deep = mix(gold, "#2A1C04", 0.34);
    const metal = `linear-gradient(180deg,${pale},${gold} 45%,${deep})`;
    const rim = mix(gold, LACQUER, 0.25);
    return (
      <Scene
        top={14}
        side={14}
        bottom={18}
        min={844}
        bg="linear-gradient(180deg,#090807,#050404)"
        color="#F6EFE1"
      >
        {/* Le couvercle, doublé de satin. */}
        <div
          style={{
            position: "relative",
            width: "100%",
            flex: "1 0 auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "36px 16px 30px",
            borderRadius: "26px 26px 3px 3px",
            background: satin("#1C1815", "#2A2520", "#3A332B"),
            boxShadow: `inset 0 0 0 1.5px ${rim},inset 0 0 0 9px #0F0D0B,inset 0 0 0 10px ${mix(gold, LACQUER, 0.55)},inset 0 -26px 34px rgba(0,0,0,.5)`,
          }}
        >
          <Caption h={h} color={gold} />
          <Names
            h={h}
            fit={{ w: 304, max: 72, r: 0.48 }}
            color={gold}
            tie
            ampStyle={{ WebkitTextFillColor: "#F6EFE1", fontSize: ".8em" }}
            style={
              {
                margin: "14px 0 16px",
                padding: "0 .12em .06em",
                fontStyle: "italic",
                // Le dessin prévu pour les petits corps : des déliés qui se voient sur un téléphone.
                fontVariationSettings: '"opsz" 14',
                "--nl": 1.02,
                background: `linear-gradient(100deg,${gold},${pale} 38%,${gold} 62%,${deep} 100%)`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
              } as React.CSSProperties
            }
          />
          <When h={h} muted="#DCD3C2" />
        </div>
        {/* La charnière. */}
        <Stage h={16} w={362}>
          <Art h={16} w={362}>
            <defs>
              <linearGradient id={`${h.id}-m`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={pale} />
                <stop offset=".45" stopColor={gold} />
                <stop offset="1" stopColor={deep} />
              </linearGradient>
            </defs>
            <path d="M0 6H362V10H0Z" fill="#26211C" />
            <g fill={`url(#${h.id}-m)`}>
              <path d="M52 2H78V14H52ZM80 2H106V14H80ZM256 2H282V14H256ZM284 2H310V14H284Z" />
            </g>
          </Art>
        </Stage>
        {/* Le lit de l'écrin : un tirage bordé d'or. */}
        <div
          style={{
            width: "100%",
            flex: "none",
            padding: `${u(13)} ${u(13)} 14px`,
            borderRadius: "3px 3px 26px 26px",
            background: "linear-gradient(180deg,#1E1A17,#12100E 40%,#0C0A09)",
            boxShadow: `inset 0 0 0 1.5px ${rim}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Stage h={404} w={336}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 5,
                background: metal,
              }}
            />
            <Photo
              h={h}
              style={{ inset: 2, borderRadius: 4 }}
              tone="#231E1A"
              ink={gold}
              focus="50% 26%"
            />
          </Stage>
          <Cta
            h={h}
            bg={gold}
            ink={LACQUER}
            style={{ marginTop: 14, width: "100%", borderRadius: "4px 4px 16px 16px" }}
          />
        </div>
      </Scene>
    );
  },
});
