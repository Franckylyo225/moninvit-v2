import theme, {
  INDIGO,
  Stamp,
} from "@/components/invitation-templates/v2/renewed/themes/indigo-adinkra";
import { star } from "@/components/invitation-templates/v2/renewed/art";
import { legible, mix } from "@/lib/link-card/color";
import { Draw, Iris, Text, wide, type OpeningScene } from "../kit";

/** Indigo Adinkra : le croissant tourne autour des prénoms, puis la lune s'ouvre. */
const [CX, CY, R] = [195, 416, 158];
const HOLE = `M${CX - R} ${CY}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 ${-R * 2} 0Z`;

const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const gold = o.p.acc === INDIGO ? "#E0B93F" : legible(o.p.acc, INDIGO, 4);
    return (
      <Iris
        c={[CX, CY]}
        spin={-150}
        zoom={3.8}
        wall={
          <Draw>
            <defs>
              <pattern id={`${o.id}-s`} width="72" height="72" patternUnits="userSpaceOnUse">
                <g opacity=".14">
                  <Stamp c="#FFFFFF" />
                </g>
              </pattern>
            </defs>
            <path d={`${wide(-20, 884)}${HOLE}`} fillRule="evenodd" fill={INDIGO} />
            <path d={`${wide(-20, 884)}${HOLE}`} fillRule="evenodd" fill={`url(#${o.id}-s)`} />
            <path
              d={`M-13 ${CY}a208 208 0 1 0 416 0a208 208 0 1 0 -416 0Z${HOLE}`}
              fillRule="evenodd"
              fill={mix(INDIGO, "#FFFFFF", 0.05)}
            />
            <path d={HOLE} fill="none" stroke={gold} strokeWidth="3" />
          </Draw>
        }
        ring={
          <Draw>
            <path
              d={`M${CX - 190} ${CY - 40}A196 214 0 1 0 ${CX + 190} ${CY - 40} 193 178 0 1 1 ${CX - 190} ${CY - 40}Z`}
              fill={gold}
            />
            <path d={star(CX, CY - 226, 8, 40, 17)} fill={gold} />
          </Draw>
        }
        plug={
          <>
            <Draw>
              <circle cx={CX} cy={CY} r={R - 1} fill="#F4EFE6" />
              <circle cx={CX} cy={CY} r={R - 9} fill="none" stroke={INDIGO} strokeWidth="1.8" />
            </Draw>
            <Text
              o={o}
              x={66}
              w={258}
              y={CY - 150}
              h={300}
              middle
              soft
              fit={{ w: 244, max: 52, r: 0.53 }}
              color={INDIGO}
              accent={INDIGO}
              gap={6}
              cueStyle={{ marginTop: "calc(var(--u) * 12)" }}
            />
          </>
        }
      />
    );
  },
};
export default scene;
