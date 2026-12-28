import theme from "@/components/invitation-templates/v2/renewed/themes/carnaval-dore";
import { leaf, polar, range } from "@/components/invitation-templates/v2/renewed/art";
import { isDark, legible, mix } from "@/lib/link-card/color";
import { Draw, Fade, Move, Text, Veil, type OpeningScene } from "../kit";

/** Carnaval Doré : la parure de plumes se déploie jusqu'à sortir de l'écran. */
const [CX, CY] = [195, 422];
const ring = (n: number, r: number, len: number, w: number, off: number) =>
  range(n).map((i) => {
    const a = off + (i * 360) / n;
    const [x, y] = polar(CX, CY, r, a);
    return {
      d: leaf(x, y, len, w, a, 0.6),
      rib: `M${x} ${y}L${polar(x, y, len * 0.84, a).join(" ")}`,
      eye: polar(x, y, len * 0.72, a),
    };
  });
const FAR = ring(20, 200, 330, 104, 0);
const BACK = ring(20, 150, 230, 78, 9);
const FRONT = ring(20, 130, 144, 58, 0);
const AT = `calc(var(--u) * ${CX}) calc(var(--u) * ${CY})`;

const scene: OpeningScene = {
  look: theme.look,
  ms: 1650,
  scene: (o) => {
    const { acc } = o.p;
    const night = isDark(acc) ? mix(acc, "#14041F", 0.62) : mix(acc, "#14041F", 0.78);
    const gold = "#E8B84A";
    const lilac = mix(acc, "#FFFFFF", 0.26);
    const layers = [
      { set: FAR, c: [mix(acc, night, 0.3), mix(gold, night, 0.24)], spin: 26, k: 2.2, d: 0.3 },
      { set: BACK, c: [gold, lilac], spin: -34, k: 2.9, d: 0.2 },
      { set: FRONT, c: [acc, mix(gold, "#FFFFFF", 0.3)], spin: 44, k: 4, d: 0.1, eyes: true },
    ];
    return (
      <>
        <Veil bg={night} d={0.45} t={0.5} />
        {layers.map((l, j) => (
          <Move
            key={j}
            origin={AT}
            to={`rotate(${l.spin}deg) scale(${l.k})`}
            t={1.25}
            d={l.d}
            e="cubic-bezier(.55,0,.7,.6)"
            fade
            fadeT={0.4}
            fadeD={0.75}
          >
            <Draw free={j > 0}>
              {l.set.map((p, i) => (
                <g key={i}>
                  <path d={p.d} fill={l.c[i % 2]} />
                  <path d={p.rib} stroke={mix(l.c[i % 2], night, 0.5)} strokeWidth="2" />
                  {l.eyes ? (
                    <>
                      <circle cx={p.eye[0]} cy={p.eye[1]} r="8" fill={i % 2 ? acc : gold} />
                      <circle cx={p.eye[0]} cy={p.eye[1]} r="3.6" fill={night} />
                    </>
                  ) : null}
                </g>
              ))}
            </Draw>
          </Move>
        ))}
        <Fade t={0.35}>
          <Draw>
            <ellipse cx={CX} cy={CY} rx="160" ry="196" fill={gold} />
            <ellipse cx={CX} cy={CY} rx="153" ry="189" fill={night} />
            <ellipse
              cx={CX}
              cy={CY}
              rx="143"
              ry="179"
              fill="none"
              stroke={gold}
              strokeWidth="1.8"
            />
          </Draw>
          <Text
            o={o}
            x={66}
            w={258}
            y={CY - 176}
            h={352}
            middle
            soft
            fit={{ w: 246, max: 60, r: 0.52 }}
            color="#FFF6E6"
            accent={legible(gold, night, 5)}
            cue={legible(gold, night, 5)}
            gap={10}
          />
        </Fade>
      </>
    );
  },
};
export default scene;
