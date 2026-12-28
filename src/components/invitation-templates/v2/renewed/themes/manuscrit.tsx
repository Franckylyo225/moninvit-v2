import { legible, mix } from "@/lib/link-card/color";
import { f, Mark, range, seeded } from "../art";
import { Art, Caption, Cta, defineTheme, Photo, Scene, Stage, type Hero, u, words } from "../kit";

/** Billet d'Envol : une affiche de voyage, et la carte d'embarquement glissée dessous. */
const NAVY = "#182238";
export const PLANE = "M0-13 3-4 14 4V8L3 5 2 12 6 15V17L0 15.4-6 17V15L-2 12-3 5-14 8V4L-3-4Z";

/** Les trois premières lettres, comme un code d'aéroport. */
export const code = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 3)
    .toUpperCase();

const rnd = seeded(8);
export const BARS = range(38).map((i) => ({ x: i * 7.4, w: f(1.4 + rnd() * 3.8) }));

const Cell = ({ k, v, grow }: { k: string; v: string; grow?: boolean }) =>
  v ? (
    <div style={{ flex: grow ? "1 1 100%" : "1 1 auto", minWidth: 0 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#5D6577" }}>{k}</div>
      <div style={{ marginTop: 2, fontSize: 17, fontWeight: 700, lineHeight: 1.25 }}>{v}</div>
    </div>
  ) : null;

const Codes = ({ h, acc }: { h: Hero; acc: string }) => {
  const [a, b] = [code(h.a), code(h.b)];
  if (!h.couple || !a || !b) return null;
  const s: React.CSSProperties = {
    fontFamily: "var(--disp)",
    fontWeight: 700,
    fontSize: u(58),
    lineHeight: 0.9,
    letterSpacing: "-.01em",
  };
  return (
    <div
      aria-hidden="true"
      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
    >
      <span style={s}>{a}</span>
      <svg viewBox="0 0 90 40" style={{ flex: "1 1 0", minWidth: 40, height: 40 }}>
        <path
          d="M2 30Q45-6 88 30"
          fill="none"
          stroke={acc}
          strokeWidth="2.4"
          strokeDasharray="5 5"
        />
        <path d={PLANE} fill={acc} transform="translate(45 12) rotate(90) scale(.82)" />
      </svg>
      <span style={s}>{b}</span>
    </div>
  );
};

export default defineTheme({
  slug: "manuscrit",
  accent: "#B8874A",
  colors: (acc) => {
    const a = acc === "#B8874A" ? "#8F5F22" : acc;
    return {
      bg: "#F4EEDF",
      ink: NAVY,
      acc: a,
      card: "#FFFDF7",
      band: NAVY,
      bink: "#F4EEDF",
      bmu: "#E4B873",
      rsb: NAVY,
      rsi: "#F4EEDF",
    };
  },
  disp: "'Barlow Condensed',sans-serif",
  body: "'Barlow',sans-serif",
  google: ["Barlow+Condensed:wght@700", "Barlow:wght@400;500;600;700"],
  dw: 700,
  R: 14,
  Rb: "10px",
  vars: "--h2:42px;--fbs:46px;--scrs:33px;",
  caption: "Embarquement pour le grand jour",
  rsvp: "billet",
  ornaments: {
    mark: (
      <Mark w={90}>
        <path d="M0 21h24M66 21h24" stroke="currentColor" strokeWidth="2.6" strokeDasharray="5 5" />
        <path d={PLANE} transform="translate(45 20) rotate(90) scale(1.1)" />
      </Mark>
    ),
    band: () => (
      <svg
        viewBox="0 0 390 500"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="#E4B873"
        opacity=".3"
      >
        <path d="M-20 420Q180 40 410 130" strokeWidth="2.4" strokeDasharray="7 8" />
        <path
          d={PLANE}
          transform="translate(300 126) rotate(82) scale(1.6)"
          fill="#E4B873"
          stroke="none"
        />
      </svg>
    ),
    strip: () => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice">
        <path
          d="M-10 74Q195 6 400 74"
          fill="none"
          stroke="#E4B873"
          strokeWidth="2.4"
          strokeDasharray="7 8"
        />
        <path d={PLANE} fill="#F4EEDF" transform="translate(195 40) rotate(90) scale(1.3)" />
      </svg>
    ),
  },
  hero: (h) => {
    const acc = legible(h.p.acc, "#FFFDF7", 4.6);
    const sun = mix(acc, "#F4B860", 0.62);
    return (
      <Scene top={0} bottom={40} side={18} bg={NAVY} color={NAVY}>
        <Stage h={384} style={{ marginBottom: u(-74) }}>
          <Photo h={h} tone={sun} ink={NAVY} focus="50% 30%" size={30} />
          <Art h={384} z={1}>
            <defs>
              <linearGradient id={`${h.id}-g`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={NAVY} stopOpacity=".62" />
                <stop offset=".3" stopColor={NAVY} stopOpacity="0" />
                <stop offset=".7" stopColor={NAVY} stopOpacity="0" />
                <stop offset="1" stopColor={NAVY} />
              </linearGradient>
            </defs>
            <path d="M0 0H390V385H0Z" fill={`url(#${h.id}-g)`} />
          </Art>
        </Stage>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            background: "#FFFDF7",
            borderRadius: 16,
            textAlign: "left",
            filter: "drop-shadow(0 14px 22px rgba(0,0,0,.28))",
            WebkitMask:
              "radial-gradient(circle 12px at 0 calc(100% - 92px),#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 12px at 100% calc(100% - 92px),#0000 98%,#000) right/51% 100% no-repeat",
            mask: "radial-gradient(circle 12px at 0 calc(100% - 92px),#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 12px at 100% calc(100% - 92px),#0000 98%,#000) right/51% 100% no-repeat",
          }}
        >
          <div style={{ background: acc, color: "#FFFFFF", padding: "12px 20px" }}>
            <Caption
              h={h}
              style={{ letterSpacing: ".02em", textTransform: "none", fontSize: 15.5 }}
            />
          </div>
          <div style={{ padding: "18px 20px 20px" }}>
            <Codes h={h} acc={acc} />
            {h.a ? (
              <h1
                className="r-names"
                style={
                  {
                    "--fs": Math.max(26, Math.min(42, 620 / Math.max(12, (h.a + h.b).length))),
                    marginTop: h.couple ? 8 : 0,
                    "--nl": 1.08,
                    textTransform: "uppercase",
                  } as React.CSSProperties
                }
              >
                {words(h.couple ? `${h.a} & ${h.b}` : h.a)}
              </h1>
            ) : null}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "14px 26px",
                marginTop: 16,
                paddingTop: 16,
                borderTop: "1.5px solid #DAD6CA",
              }}
            >
              <Cell k="Occasion" v={h.sub} grow />
              <Cell k="Date" v={h.date ? h.date[0].toUpperCase() + h.date.slice(1) : ""} grow />
              <Cell k="Heure" v={h.time} />
              <Cell k="Destination" v={h.place} />
            </div>
          </div>
          <div style={{ height: 92, borderTop: "2.5px dashed #B9B4A4", padding: "18px 24px" }}>
            <svg
              viewBox="0 0 280 56"
              preserveAspectRatio="none"
              width="100%"
              height="54"
              aria-hidden="true"
            >
              {BARS.map((b) => (
                <rect key={b.x} x={b.x} width={b.w} height="56" fill={NAVY} />
              ))}
            </svg>
          </div>
        </div>
        <Cta h={h} bg="#E4B873" ink={NAVY} style={{ marginTop: 22 }} />
      </Scene>
    );
  },
});
