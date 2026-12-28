import theme, { Wash } from "@/components/invitation-templates/v2/renewed/themes/aquarelle";
import { blob, f, range, seeded } from "@/components/invitation-templates/v2/renewed/art";
import { mix } from "@/lib/link-card/color";
import { Draw, Fade, Move, Text, u, Veil, type OpeningScene } from "../kit";

/** Aquarelle : les lavis s'étalent, pâlissent, et la page paraît sous l'eau. */
const rnd = seeded(12);
const DROPS = range(30).map(() => [f(rnd() * 390), f(rnd() * 844), f(1.6 + rnd() * rnd() * 11)]);
const WASHES: Array<[number, number, number, number, number, "r" | "p" | "m"]> = [
  [60, 90, 230, 200, 11, "r"],
  [350, 150, 200, 220, 31, "p"],
  [30, 720, 230, 210, 53, "p"],
  [360, 700, 220, 230, 67, "m"],
  [10, 420, 130, 190, 19, "m"],
  [392, 440, 130, 180, 83, "r"],
];

const scene: OpeningScene = {
  look: theme.look,
  ms: 1650,
  scene: (o) => {
    const { bg, ink } = o.p;
    const rose = mix(o.p.acc, "#FFFFFF", 0.3);
    const tone = {
      r: rose,
      p: mix(rose, "#F6AE6B", 0.6),
      m: mix(rose, "#9A7BC0", 0.42),
    };
    return (
      <>
        <Veil bg={bg} d={0.35} t={0.8} />
        {WASHES.map(([x, y, rx, ry, seed, c], i) => (
          <Move
            key={i}
            origin={`${u(x)} ${u(y)}`}
            to={`scale(1.9) rotate(${i % 2 ? 24 : -24}deg)`}
            t={1.5}
            d={0.05 + i * 0.06}
            e="cubic-bezier(.3,0,.4,1)"
            fade
            fadeT={0.8}
            fadeD={0.4 + i * 0.05}
          >
            <Draw free>
              <Wash d={blob(x, y, rx, ry, seed, 11, 0.2)} c={tone[c]} o={0.42} />
            </Draw>
          </Move>
        ))}
        <Fade t={0.5} d={0.15}>
          <Draw>
            {DROPS.map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? tone.r : tone.p} opacity=".7" />
            ))}
          </Draw>
        </Fade>
        <Fade t={0.4} to="scale(1.05)">
          <Draw>
            <path d={blob(195, 420, 166, 206, 5, 12, 0.07)} fill={bg} opacity=".94" />
          </Draw>
          <Text
            o={o}
            x={52}
            w={286}
            y={220}
            h={400}
            middle
            fit={{ w: 276, max: 80, r: 0.46 }}
            color={ink}
            accent={o.p.eb}
            names={{ fontStyle: "italic" }}
          />
        </Fade>
      </>
    );
  },
};
export default scene;
