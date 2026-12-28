import theme from "@/components/invitation-templates/v2/renewed/themes/encre-aquarelle";
import { f, range, seeded } from "@/components/invitation-templates/v2/renewed/art";
import { mix } from "@/lib/link-card/color";
import { Draw, Move, Text, u, type OpeningScene } from "../kit";

/** Encre Aquarelle : la feuille, traversée d'un trait d'encre, se déchire en deux. */
const rnd = seeded(33);
/** Une ligne irrégulière qui traverse la feuille, d'un bord à l'autre de l'écran. */
const edge = (y: number, amp: number, slope: number) =>
  range(171).map((i) => {
    const x = -1400 + i * 18.75;
    return [f(x), f(y + (x - 195) * slope + (rnd() - 0.5) * amp + Math.sin(i / 3.1) * amp * 0.35)];
  });
const line = (pts: number[][]) => pts.map((p) => p.join(" ")).join("L");
const TEAR = edge(588, 13, -0.07);
/** Le bord blanc du papier, sous la déchirure. */
const FIBRE = TEAR.map(([x, y]) => [x, f(y + 5 + rnd() * 8)]);
const INK_TOP = edge(512, 34, -0.08);
const INK_LOW = edge(690, 40, -0.05);
const DROPS = range(26).map(() => [
  f(rnd() * 390),
  f(470 + rnd() * 280),
  f(1.4 + rnd() * rnd() * 9),
]);

const scene: OpeningScene = {
  look: theme.look,
  ms: 1550,
  scene: (o) => {
    const { acc, bg, ink } = o.p;
    const pale = mix(acc, bg, 0.6);
    return (
      <>
        <Move
          to={`translateY(${u(420)}) rotate(5deg)`}
          origin="0 100%"
          t={1.3}
          d={0.1}
          e="cubic-bezier(.6,0,.5,1)"
        >
          <Draw free>
            <path d={`M${line(TEAR)}L1790 1100H-1400Z`} fill={bg} />
            <path d={`M${line(TEAR)}L${line([...INK_LOW].reverse())}Z`} fill={acc} />
            <path
              d={`M${line(INK_LOW)}L${line(INK_LOW.map(([x, y], i) => [x, f(y + 16 + (i % 5) * 3)]).reverse())}Z`}
              fill={pale}
            />
          </Draw>
        </Move>
        <Move
          to={`translateY(${u(-760)}) rotate(-7deg)`}
          origin="100% 0"
          t={1.35}
          d={0.1}
          e="cubic-bezier(.6,0,.5,1)"
        >
          <Draw free>
            <path d={`M-1400 -400H1790L${line([...FIBRE].reverse())}Z`} fill="#FFFFFF" />
            <path d={`M-1400 -400H1790L${line([...TEAR].reverse())}Z`} fill={bg} />
            <path d={`M${line(INK_TOP)}L${line([...TEAR].reverse())}Z`} fill={acc} />
            <path
              d={`M${line(INK_TOP)}L${line(INK_TOP.map(([x, y], i) => [x, f(y - 12 - (i % 4) * 4)]).reverse())}Z`}
              fill={pale}
            />
            {DROPS.filter((d) => d[1] < 520).map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill={acc} />
            ))}
          </Draw>
          <Text
            o={o}
            y={104}
            h={376}
            middle
            fit={{ w: 340, max: 88, r: 0.46 }}
            color={ink}
            accent={o.p.eb}
            cue={ink}
          />
        </Move>
      </>
    );
  },
};
export default scene;
