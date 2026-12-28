import theme from "@/components/invitation-templates/v2/renewed/themes/bougainvillier";
import {
  BractSymbol,
  f,
  leaf,
  range,
  seeded,
  Use,
} from "@/components/invitation-templates/v2/renewed/art";
import { isDark, mix } from "@/lib/link-card/color";
import { Draw, Fade, Flip, Part, Text, Veil, type OpeningScene } from "../kit";

/** Bougainvillier : la cascade de bractées tombe devant la façade, et on l'écarte. */
const rnd = seeded(97);
/** Dense en haut et sur le bord, claire vers les prénoms. */
const VINE = range(58).map((i) => {
  const t = i / 57;
  const width = 64 + 150 * Math.pow(Math.abs(t - 0.5) * 2, 2.4);
  return {
    x: f(rnd() * width - 10),
    y: f(-10 + t * 864 + (rnd() - 0.5) * 30),
    s: f(60 + rnd() * 34),
    r: f(rnd() * 120),
  };
});
const LEAVES = range(34)
  .map((i) => {
    const t = i / 33;
    const width = 80 + 130 * Math.pow(Math.abs(t - 0.5) * 2, 2.4);
    return leaf(f(rnd() * width), f(t * 844), 42, 20, f(60 + rnd() * 170));
  })
  .join("");

const scene: OpeningScene = {
  look: theme.look,
  ms: 1650,
  scene: (o) => {
    const { acc, ink } = o.p;
    const c: [string, string, string] = [
      acc,
      mix(acc, "#FFFFFF", isDark(acc) ? 0.26 : 0.4),
      mix(acc, "#FF9AC4", 0.35),
    ];
    return (
      <>
        <Veil bg={mix(acc, "#FFF3EA", 0.9)} d={0.35} t={0.55} />
        <Fade t={0.3} d={0.05}>
          <Text
            o={o}
            x={82}
            w={226}
            y={212}
            h={420}
            middle
            soft
            fit={{ w: 218, max: 64, r: 0.54 }}
            color={o.p.sig}
            accent={ink}
            cue={ink}
          />
        </Fade>
        <Part d={0.1} t={1.35} tilt={12}>
          {(s) => (
            <Draw free>
              <defs>
                <BractSymbol id={`${o.id}-b${s}`} c={c} d={mix(acc, "#2A0418", 0.4)} />
              </defs>
              <Flip s={s}>
                <path
                  d="M150 -30C60 90 40 260 30 420S60 720 150 880"
                  fill="none"
                  stroke="#6A4A35"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <path d={LEAVES} fill="#3F7048" />
                {VINE.map((v, i) => (
                  <Use key={i} id={`${o.id}-b${s}`} {...v} />
                ))}
              </Flip>
            </Draw>
          )}
        </Part>
      </>
    );
  },
};
export default scene;
