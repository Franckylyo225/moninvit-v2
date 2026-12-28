import { legible, mix } from "@/lib/link-card/color";
import { Mark } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, u, When } from "../kit";

/** Cadre Verre : une plaque de verre vissée devant la photo, fumée là où l'on écrit. */
const SMOKE = "#14181B";
const smoke = (a: number) => `rgba(20,24,27,${a})`;

/** L'entretoise de laiton qui tient la plaque. */
const Screw = ({ at, brass }: { at: React.CSSProperties; brass: string }) => (
  <span
    aria-hidden="true"
    style={{
      position: "absolute",
      width: 16,
      height: 16,
      borderRadius: "50%",
      background: `radial-gradient(circle at 34% 30%,${mix(brass, "#FFFFFF", 0.75)},${brass} 45%,${mix(brass, "#20140A", 0.6)})`,
      boxShadow: `0 2px 5px rgba(0,0,0,.45),inset 0 0 0 1px ${mix(brass, "#FFFFFF", 0.35)}`,
      ...at,
    }}
  />
);

export default defineTheme({
  slug: "cadre-verre",
  accent: "#993556",
  colors: (acc) => ({
    bg: "#F2F2F0",
    ink: "#171B1E",
    acc: acc === "#993556" ? "#7A5A2C" : acc,
    card: "#FFFFFF",
    band: SMOKE,
    bink: "#FAF9F6",
    bmu: "#DCC7A0",
    rsb: SMOKE,
    rsi: "#FAF9F6",
  }),
  disp: "'Cormorant Garamond',serif",
  body: "'Figtree',sans-serif",
  google: ["Cormorant+Garamond:ital,wght@0,500;0,600;1,500", "Figtree:wght@400;500;600;700"],
  dw: 600,
  R: 24,
  vars: "--h2:41px;--fbs:46px;--scrs:36px;",
  css: "§ .k-cddate,§ .k-ev time,§ .k-h2{font-variant-numeric:lining-nums}",
  caption: "Ils se disent oui",
  ornaments: {
    mark: (
      <Mark w={56}>
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <rect x="4" y="4" width="48" height="32" rx="8" />
          <path d="M17 28 29 12M27 28 34 19" />
        </g>
      </Mark>
    ),
    band: () => (
      <>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(160deg,#39424A,${SMOKE} 55%,#2A3137)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 14,
            borderRadius: 24,
            background: smoke(0.86),
            boxShadow:
              "inset 0 0 0 1px rgba(255,255,255,.34),inset 0 1.5px 0 rgba(255,255,255,.55)",
          }}
        />
      </>
    ),
    strip: () => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice">
        <rect width="390" height="92" fill="#2B3238" />
        <path d="M40 92 110 0H168L98 92ZM190 92 260 0H276L206 92Z" fill="#FFFFFF" opacity=".12" />
        <path d="M0 91H390" stroke="#FFFFFF" strokeWidth="2" opacity=".5" />
      </svg>
    ),
  },
  hero: (h) => {
    const brass = h.p.acc === "#7A5A2C" ? "#D2B27A" : legible(h.p.acc, SMOKE, 4.6);
    return (
      <Scene top={22} side={18} bottom={24} min={844} bg={SMOKE} color="#FAF9F6">
        <Photo
          h={h}
          at={[0, 0, 390, 572]}
          focus="50% 24%"
          tone="#39434A"
          ink={brass}
          size={26}
          imgStyle={{ zIndex: 0 }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background: `linear-gradient(180deg,${smoke(0)} 62%,${SMOKE})`,
            }}
          />
        </Photo>
        {/* Une seule plaque : claire sur les visages, fumée sous les textes. Autour, la photo s'assombrit. */}
        <div
          style={{
            position: "relative",
            width: "100%",
            flex: "1 0 auto",
            // Toucher le verre, c'est toucher la photo (l'éditeur ouvre le bon réglage).
            pointerEvents: "none",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            textAlign: "left",
            padding: `${u(424)} 24px 26px`,
            borderRadius: 28,
            background: `linear-gradient(180deg,${smoke(0)} ${u(280)},${smoke(0.84)} ${u(404)},${smoke(0.94)} ${u(560)})`,
            boxShadow:
              "0 0 0 1px rgba(255,255,255,.62),0 0 0 3px rgba(255,255,255,.16),0 0 0 200vmax rgba(10,13,15,.42),inset 0 1.5px 0 rgba(255,255,255,.85),inset 0 0 26px rgba(255,255,255,.16)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              overflow: "hidden",
              borderRadius: 28,
              pointerEvents: "none",
            }}
          >
            <Art h={400} w={354}>
              <path d="M-40 150 92 0H140L-40 206Z" fill="#FFFFFF" opacity=".13" />
              <path d="M-40 230 158 0H168L-40 243Z" fill="#FFFFFF" opacity=".16" />
            </Art>
          </div>
          <Screw brass={brass} at={{ left: 13, top: 13 }} />
          <Screw brass={brass} at={{ right: 13, top: 13 }} />
          <div style={{ width: "100%", pointerEvents: "auto" }}>
            <Caption h={h} color={mix(brass, "#FFFFFF", 0.25)} />
            <Names
              h={h}
              fit={{ w: 304, max: 76, r: 0.47 }}
              tie
              ampStyle={{ fontStyle: "italic", fontWeight: 500, color: brass }}
              style={{ margin: "8px 0 18px", "--nl": 0.92 } as React.CSSProperties}
            />
            <When
              h={h}
              muted="#D9DBDA"
              style={{
                width: "100%",
                paddingTop: 16,
                borderTop: "1px solid rgba(255,255,255,.3)",
              }}
            />
            <Cta h={h} bg="#FAF9F6" ink={SMOKE} style={{ marginTop: 20, width: "100%" }} />
          </div>
        </div>
      </Scene>
    );
  },
});
