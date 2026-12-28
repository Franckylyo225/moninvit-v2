import theme, { Medal } from "@/components/invitation-templates/v2/renewed/themes/wax-ivoire";
import { Draw, Iris, Text, wide, type OpeningScene } from "../kit";

/** Wax Ivoire : le grand médaillon de bronze tourne, et son cœur s'ouvre. */
const [CX, CY, R] = [195, 422, 171];
const HOLE = `M${CX - R} ${CY}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 ${-R * 2} 0Z`;

const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const bronze = o.p.acc === "#7A5A2C" ? "#A9834A" : o.p.acc;
    return (
      <Iris
        c={[CX, CY]}
        spin={54}
        zoom={3.6}
        wall={
          <Draw>
            <path d={`${wide(-20, 884)}${HOLE}`} fillRule="evenodd" fill={o.p.bg} />
          </Draw>
        }
        ring={
          <Draw free>
            <defs>
              <mask
                id={`${o.id}-m`}
                maskUnits="userSpaceOnUse"
                x="-300"
                y="-300"
                width="600"
                height="600"
              >
                <circle r="300" fill="#FFF" />
                <circle r={R} fill="#000" />
              </mask>
            </defs>
            <g transform={`translate(${CX} ${CY})`} mask={`url(#${o.id}-m)`}>
              <Medal c={bronze} bg={o.p.bg} />
            </g>
          </Draw>
        }
        plug={
          <>
            <Draw>
              <circle cx={CX} cy={CY} r={R + 1} fill="#FFFCF6" />
              <circle cx={CX} cy={CY} r={R - 11} fill="none" stroke={bronze} strokeWidth="1.8" />
            </Draw>
            <Text
              o={o}
              x={60}
              w={270}
              y={262}
              h={320}
              middle
              soft
              fit={{ w: 262, max: 58, r: 0.5 }}
              color={o.p.ink}
              accent={o.p.eb}
              gap={6}
              cueStyle={{ marginTop: "calc(var(--u) * 14)" }}
            />
          </>
        }
      />
    );
  },
};
export default scene;
