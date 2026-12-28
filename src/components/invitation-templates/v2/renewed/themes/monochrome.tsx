import { mix } from "@/lib/link-card/color";
import { Mark } from "../art";
import { Caption, Cta, defineTheme, Names, Photo, Scene, Stage } from "../kit";

/** Monochrome : une affiche. La photo en noir et blanc sur toute la largeur, les noms en bloc. */
export default defineTheme({
  slug: "monochrome",
  accent: "#1A1A1A",
  colors: (acc) => ({
    bg: "#FFFFFF",
    ink: "#111111",
    acc,
    card: "#F4F4F2",
    band: "#111111",
    bink: "#FFFFFF",
    bmu: "#D5D5D2",
  }),
  disp: "'Archivo Black',sans-serif",
  body: "'Archivo',sans-serif",
  google: ["Archivo+Black", "Archivo:wght@400;500;600;700"],
  R: 0,
  Rb: "0px",
  vars: "--h2:33px;--fbs:34px;--scrs:25px;--dotr:0deg;",
  css: "§ .k-h2,§ .k-fbig{letter-spacing:-.035em;text-transform:uppercase}§ .k-card{border:2px solid var(--ink)}",
  caption: "Nous vous invitons à célébrer",
  rsvp: "net",
  ornaments: {
    mark: (
      <Mark w={40}>
        <path d="M0 8h18v24H0zM22 8h18v10H22zM22 22h18v10H22z" />
      </Mark>
    ),
    strip: () => (
      <svg viewBox="0 0 390 92" preserveAspectRatio="xMidYMid slice" fill="#FFFFFF">
        <path d="M0 0h46v46H0zM92 46h92v46H92zM230 0h46v92h-46zM322 46h68v46h-68z" />
      </svg>
    ),
  },
  hero: (h) => {
    return (
      <Scene top={0} side={22} align="left" bg="#FFFFFF" color="#111111">
        <Stage h={468} style={{ marginLeft: -22 }}>
          <Photo
            h={h}
            imgStyle={{ filter: "grayscale(1) contrast(1.08)" }}
            tone={mix("#111111", "#FFFFFF", 0.12)}
            ink="#FFFFFF"
            focus="50% 30%"
          />
        </Stage>
        <Caption
          h={h}
          style={{ marginTop: 22, letterSpacing: 0, textTransform: "none", fontSize: 15.5 }}
        />
        <Names
          h={h}
          fit={{ w: 340, max: 78, r: 0.62, caps: true }}
          amp={null}
          ampStyle={{ display: "none" }}
          style={{ margin: "8px 0 14px", "--nl": 1.04, "--nt": "-.05em" } as React.CSSProperties}
        />
        <div style={{ width: "100%", borderTop: "3px solid #111111", paddingTop: 12 }}>
          {h.sub ? (
            <p className="r-sub" style={{ margin: "0 0 6px" }}>
              {h.sub}
            </p>
          ) : null}
          {h.date ? <p className="r-date">{h.date}</p> : null}
          {h.place ? <p className="r-place">{h.place}</p> : null}
        </div>
        <Cta h={h} style={{ marginTop: 18 }} />
      </Scene>
    );
  },
});
