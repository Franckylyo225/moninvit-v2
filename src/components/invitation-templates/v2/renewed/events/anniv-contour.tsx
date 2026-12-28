import { Photo, Scene, Stage, u } from "../kit";
import { Bloc, FORT, LARGE, PLEIN, SIDE, defineMode } from "./mode";

// Le Contour : l'âge en très grand, au trait, par-dessus la photo.
export default defineMode({
  slug: "anniv-contour",
  accent: "#A5432B",
  colors: (acc) => ({
    bg: "#FFE3D1",
    ink: "#3A1B12",
    acc,
    card: "#FFF6EF",
    band: "#3A1B12",
    bink: "#FFE3D1",
  }),
  disp: "'Abril Fatface',serif",
  body: "'Figtree',sans-serif",
  google: ["Abril Fatface", "Figtree:wght@400;500;600;700"],
  vars: "--h2:42px;--fbs:52px;--scrs:30px;--nl:.94;--nt:-.025em;",
  css: PLEIN + FORT,
  caption: "On fête ça ensemble",
  hero: (h) => {
    const n = h.age || h.dd;
    return (
      <Scene top={0} side={0} min={844} bg="#FFE3D1">
        <Stage h={530} style={{ width: LARGE }}>
          <Photo
            h={h}
            at={[0, 0, 390, 480]}
            focus="50% 24%"
            tone="#F3BD9F"
            ink="#3A1B12"
            size={24}
          />
          {n ? (
            <span
              aria-hidden="true"
              className="m-num"
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                textAlign: "center",
                fontSize: u(n.length > 2 ? 190 : 270),
                lineHeight: 0.86,
                letterSpacing: "-.02em",
                color: "transparent",
                WebkitTextStroke: `${u(2.5)} #FFE3D1`,
                clipPath: `inset(0 0 ${u(50)} 0)`,
              }}
            >
              {n}
            </span>
          ) : null}
          {n ? (
            <span
              aria-hidden="true"
              className="m-num"
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                textAlign: "center",
                fontSize: u(n.length > 2 ? 190 : 270),
                lineHeight: 0.86,
                letterSpacing: "-.02em",
                color: "transparent",
                WebkitTextStroke: `${u(2.5)} ${h.p.eb}`,
                clipPath: `inset(calc(100% - ${u(50)}) 0 0 0)`,
              }}
            >
              {n}
            </span>
          ) : null}
        </Stage>
        <Bloc
          h={h}
          fit={{ w: 340, max: 88, r: 0.54, lines: 2 }}
          caption={false}
          lead={26}
          gap={12}
          style={SIDE}
        />
      </Scene>
    );
  },
});
