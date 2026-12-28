import theme, {
  horseshoe,
  Lattice,
} from "@/components/invitation-templates/v2/renewed/themes/mashrabiya-sable";
import { mix } from "@/lib/link-card/color";
import { Draw, Flip, HALF, Move, Part, Text, type OpeningScene } from "../kit";

/** Mashrabiya Sable : deux panneaux de bois tourné coulissent. */
const scene: OpeningScene = {
  look: theme.look,
  ms: 1650,
  scene: (o) => {
    const wood = o.p.acc;
    const light = mix(wood, "#F0CFA4", 0.42);
    const dark = mix(wood, "#1E0F06", 0.62);
    return (
      <>
        <Part d={0.25} t={1.25}>
          {(s) => (
            <Draw>
              <defs>
                <pattern
                  id={`${o.id}-l${s}`}
                  width="30"
                  height="30"
                  patternUnits="userSpaceOnUse"
                  patternTransform="translate(0 -4) scale(1.083)"
                >
                  <Lattice c={light} d={dark} />
                </pattern>
              </defs>
              <Flip s={s}>
                <path d={HALF} fill={`url(#${o.id}-l${s})`} />
                <path
                  d="M0 -20H14V864H0ZM181 -20H195V864H181ZM-1400 0H195V18H-1400ZM-1400 826H195V844H-1400Z"
                  fill={wood}
                />
                <path d="M14 -20H17V864H14ZM178 -20H181V864H178Z" fill={light} />
                <path d="M193.6 -20H195V864H193.6Z" fill={dark} />
              </Flip>
            </Draw>
          )}
        </Part>
        <Move fade fadeT={0.4} to="scale(.94)" t={0.6} origin="50% 50%">
          <Draw>
            <path d={horseshoe(23, 122, 344, 610)} fill={wood} />
            <path d={horseshoe(31, 130, 328, 594)} fill={light} />
            <path d={horseshoe(37, 136, 316, 582)} fill={o.p.bg} />
            <path d={horseshoe(47, 146, 296, 562)} fill="none" stroke={light} strokeWidth="1.8" />
          </Draw>
          <Text
            o={o}
            x={68}
            w={254}
            y={210}
            h={470}
            middle
            soft
            fit={{ w: 246, max: 64, r: 0.52 }}
            color={o.p.ink}
            accent={o.p.eb}
          />
        </Move>
      </>
    );
  },
};
export default scene;
