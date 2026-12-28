import { Scene, Stage } from "../kit";
import { AILES_CSS, Ailes, Aureole, Cadre, Eclats, OR, orneAiles } from "./ailes";
import { Bloc, LARGE, SIDE, defineMode } from "./mode";

// Deux Dates : une vie entre deux dates, sous le portrait ailé.
export default defineMode({
  slug: "hommage-deux-dates",
  accent: "#5E4A66",
  colors: (acc) => ({
    bg: "#F1EDF3",
    ink: "#2E2434",
    acc,
    card: "#FFFFFF",
    band: "#DFD7E4",
    bink: "#2E2434",
  }),
  disp: "'Gilda Display',serif",
  body: "'Mulish',sans-serif",
  google: ["Gilda Display", "Mulish:wght@400;500;600;700"],
  vars: "--h2:35px;--fbs:40px;--scrs:27px;--nl:1.02;--nt:-.02em;",
  css: AILES_CSS,
  caption: "En sa mémoire",
  ornaments: orneAiles,
  hero: (h) => {
    // « 3 avril 1939 – 28 novembre 2026 » : une date de chaque côté du filet.
    const vie = h.sub.split(/\s+[–—-]\s+/).filter((x) => x.length < 22);
    const deux = vie.length === 2;
    return (
      <Scene top={18} side={0} min={844} bg="#F1EDF3">
        <Stage h={404} style={{ width: LARGE }}>
          <Eclats y={206} r={150} seed={11} n={12} />
          <Ailes h={h} y={300} x={72} w={190} tilt={8} souple bas={378} />
          <Cadre
            h={h}
            at={[84, 54, 222, 328]}
            arche
            bg="#F1EDF3"
            focus="50% 22%"
            tone="#CFC3D6"
            ink="#2E2434"
            size={34}
          />
          <Aureole y={8} w={112} />
        </Stage>
        <Bloc
          h={h}
          fit={{ w: 340, max: 60, r: 0.5 }}
          lead={20}
          sub={!deux}
          line={deux ? undefined : { color: OR[2], opacity: 1 }}
          style={{ ...SIDE, marginTop: 14 }}
        >
          {deux ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                marginTop: 14,
              }}
            >
              {vie.map((x, i) => {
                const [, jour, an] = x.match(/^(.*?)\s*(\d{4})$/) ?? ["", "", x];
                return (
                  <p
                    key={i}
                    style={{
                      order: i * 2,
                      flex: "1 1 0",
                      margin: 0,
                      textAlign: i ? "left" : "right",
                      color: h.p.eb,
                    }}
                  >
                    {jour ? (
                      <span style={{ display: "block", fontSize: 15, fontWeight: 600 }}>
                        {jour}
                      </span>
                    ) : null}{" "}
                    <span
                      style={{
                        display: "block",
                        fontFamily: "var(--disp)",
                        fontSize: 30,
                        lineHeight: 1.1,
                      }}
                    >
                      {an}
                    </span>
                  </p>
                );
              })}
              <span
                aria-hidden="true"
                style={{ order: 1, width: 1.5, height: 46, background: OR[2] }}
              />
            </div>
          ) : null}
        </Bloc>
      </Scene>
    );
  },
});
