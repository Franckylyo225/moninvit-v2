import theme, {
  bez,
  nib,
} from "@/components/invitation-templates/v2/renewed/themes/calligraphie-nuit";
import { polar } from "@/components/invitation-templates/v2/renewed/art";
import { legible } from "@/lib/link-card/color";
import { Draw, Iris, Text, wide, type OpeningScene } from "../kit";

/** Calligraphie Nuit : un cercle tracé au calame, qui tourne et s'ouvre. */
const [CX, CY, R] = [195, 412, 150];
const HOLE = `M${CX - R} ${CY}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 ${-R * 2} 0Z`;
/** Un tour et quart : le trait revient sur lui-même et file vers l'extérieur. */
const ENSO = nib(
  (t) => {
    const a = -150 + t * 430;
    const r = 158 + 26 * t + (t > 0.86 ? (t - 0.86) * 420 : 0);
    return polar(CX, CY, r, a);
  },
  230,
  40,
  -42,
);
const FLICK = nib(
  bez([
    [250, 730],
    [286, 690],
    [330, 700],
    [318, 728],
    [306, 754],
    [262, 744],
    [286, 716],
  ]),
  50,
  13,
  -42,
);

const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const { bg, ink } = o.p;
    const gold = legible(o.p.acc, bg, 4.6);
    return (
      <Iris
        c={[CX, CY]}
        spin={170}
        zoom={3.9}
        wall={
          <Draw>
            <path d={`${wide(-20, 884)}${HOLE}`} fillRule="evenodd" fill={bg} />
            <path d={FLICK} fill={gold} />
          </Draw>
        }
        ring={
          <Draw free>
            <path d={ENSO} fill={ink} />
          </Draw>
        }
        plug={
          <>
            <Draw>
              <circle cx={CX} cy={CY} r={R + 1} fill={bg} />
            </Draw>
            <Text
              o={o}
              x={64}
              w={262}
              y={CY - 150}
              h={300}
              middle
              soft
              fit={{ w: 246, max: 60, r: 0.5 }}
              color={ink}
              accent={gold}
              cue={gold}
              gap={8}
              cueStyle={{ marginTop: "calc(var(--u) * 14)" }}
            />
          </>
        }
      />
    );
  },
};
export default scene;
