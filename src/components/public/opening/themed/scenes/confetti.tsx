import theme, { Bit, scallop } from "@/components/invitation-templates/v2/renewed/themes/confetti";
import { f, polar, range, seeded } from "@/components/invitation-templates/v2/renewed/art";
import { legible } from "@/lib/link-card/color";
import { Draw, Move, Text, u, Veil, type OpeningScene } from "../kit";

/** Confetti : la cocarde éclate et les papiers volent. */
const [CX, CY] = [195, 410];
const rnd = seeded(2027);
/** Huit volées, chacune part dans sa direction. */
const FLIGHTS = range(8).map((k) => ({
  a: k * 45 + 22,
  bits: range(9).map((i) => {
    const [x, y] = polar(CX, CY, 130 + rnd() * 310, k * 45 + rnd() * 45);
    return {
      x: f(x),
      y: f(y),
      r: Math.round(rnd() * 180),
      k: i % 6,
      c: Math.floor(rnd() * 5),
      s: f(1.1 + rnd() * 1.1),
    };
  }),
}));

const scene: OpeningScene = {
  look: theme.look,
  ms: 1500,
  scene: (o) => {
    const coral = o.p.acc === "#C4482A" ? "#F0805C" : o.p.acc;
    const tones = [coral, "#1F9C90", "#33213F", "#F48FB1", "#5B6BE8"];
    return (
      <>
        <Veil bg="#FFC94D" d={0.3} t={0.5} />
        {FLIGHTS.map((v, i) => {
          const [dx, dy] = polar(0, 0, 100, v.a);
          return (
            <Move
              key={i}
              to={`translate(calc(var(--side) * ${f(dx * 1.5) / 100}),${u(dy * 6)}) rotate(${i % 2 ? 50 : -50}deg)`}
              t={1.3}
              d={0.1 + (i % 3) * 0.05}
              e="cubic-bezier(.2,.6,.4,1)"
              fade
              fadeT={0.35}
              fadeD={0.95}
            >
              <Draw free>
                {v.bits.map((b, j) => (
                  <Bit key={j} {...b} tones={tones} />
                ))}
              </Draw>
            </Move>
          );
        })}
        <Move
          origin={`${u(CX)} ${u(CY)}`}
          to="scale(1.7) rotate(30deg)"
          t={0.6}
          e="cubic-bezier(.5,-.6,.7,1)"
          fade
          fadeT={0.22}
          fadeD={0.34}
        >
          <Draw>
            <path d={scallop(CX, CY, 178, 18)} fill={coral} />
            <circle cx={CX} cy={CY} r="168" fill="#FFF9F0" />
            <circle
              cx={CX}
              cy={CY}
              r="158"
              fill="none"
              stroke={coral}
              strokeWidth="2.4"
              strokeDasharray="2 9"
              strokeLinecap="round"
            />
          </Draw>
          <Text
            o={o}
            x={62}
            w={266}
            y={CY - 158}
            h={316}
            middle
            soft
            fit={{ w: 250, max: 54, r: 0.58 }}
            color="#33213F"
            accent={legible(coral, "#FFF9F0", 4.6)}
            gap={8}
            cueStyle={{ marginTop: "calc(var(--u) * 14)" }}
          />
        </Move>
      </>
    );
  },
};
export default scene;
