import theme, {
  comb,
  cross,
  diamond,
  line,
  zig,
} from "@/components/invitation-templates/v2/renewed/themes/bogolan-bordeaux";
import { range } from "@/components/invitation-templates/v2/renewed/art";
import { legible, mix } from "@/lib/link-card/color";
import { Draw, Move, Text, wide, type OpeningScene } from "../kit";

/** Bogolan Bordeaux : la toile peinte, suspendue, s'enroule vers le haut. */
const EARTH = "#551523";
const TOP = [line(84), zig(108, 11), line(132), diamond(168), line(204)].join("");
const LOW = [line(620), cross(646), line(672), diamond(708), line(744), comb(760)].join("");

const scene: OpeningScene = {
  look: theme.look,
  ms: 1550,
  scene: (o) => {
    const reserve = "#F3DFC0";
    const ochre = legible(o.p.acc === "#8A2B38" ? "#E0A04A" : o.p.acc, EARTH, 4.6);
    return (
      <Move to="translateY(-112%)" t={1.4} d={0.05} e="cubic-bezier(.7,0,.3,1)">
        <Draw free>
          <defs>
            <linearGradient id={`${o.id}-r`} x2="0" y2="1">
              <stop offset="0" stopColor="#3A0A15" />
              <stop offset=".35" stopColor={mix(EARTH, "#FFFFFF", 0.22)} />
              <stop offset="1" stopColor="#2C0911" />
            </linearGradient>
          </defs>
          <path d={wide(-20, 850)} fill={EARTH} />
          <path d={`${wide(72, 144)}${wide(608, 190)}`} fill={mix(EARTH, "#000000", 0.24)} />
          {range(9).map((i) => (
            <g key={i} transform={`translate(${(i - 4) * 390} 0)`}>
              <path
                d={TOP + LOW}
                fill="none"
                stroke={reserve}
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {range(7).flatMap((k) =>
                [168, 708].map((y) => (
                  <circle key={`${k}${y}`} cx={k * 60 + 15} cy={y} r="6" fill={ochre} />
                )),
              )}
            </g>
          ))}
          {/* Le bâton sur lequel la toile s'enroule. */}
          <path d={wide(806, 44)} fill={`url(#${o.id}-r)`} />
          <path d={wide(804, 3)} fill={reserve} />
        </Draw>
        <Text
          o={o}
          y={216}
          h={392}
          middle
          fit={{ w: 334, max: 74, r: 0.6 }}
          color="#FBF0DD"
          accent={ochre}
          cue={ochre}
        />
      </Move>
    );
  },
};
export default scene;
