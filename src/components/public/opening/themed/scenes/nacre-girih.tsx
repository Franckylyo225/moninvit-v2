import theme, {
  Girih,
  PEARL,
  WALNUT,
} from "@/components/invitation-templates/v2/renewed/themes/nacre-girih";
import { ngon } from "@/components/invitation-templates/v2/renewed/art";
import { legible } from "@/lib/link-card/color";
import { Doors, Draw, Fade, Flip, HALF, Text, type OpeningScene } from "../kit";

/** Nacre & Girih : un cabinet de noyer incrusté de nacre, à deux battants. */
const scene: OpeningScene = {
  look: theme.look,
  ms: 1750,
  scene: (o) => {
    const gold = o.p.acc === "#765820" ? "#C9A65C" : legible(o.p.acc, WALNUT, 3.2);
    return (
      <>
        <Doors d={0.25}>
          {(s) => (
            <Draw>
              <defs>
                <pattern
                  id={`${o.id}-g${s}`}
                  width="104"
                  height="180"
                  patternUnits="userSpaceOnUse"
                  patternTransform="translate(195 62) scale(.75)"
                >
                  <Girih line={gold} tones={PEARL} ground={WALNUT} />
                </pattern>
                <clipPath id={`${o.id}-h${s}`}>
                  <path d={HALF} />
                </clipPath>
              </defs>
              <Flip s={s}>
                <path d={HALF} fill={`url(#${o.id}-g${s})`} />
                {/* La moitié du cartouche appartient à chaque battant. */}
                <g clipPath={`url(#${o.id}-h${s})`}>
                  <path d={ngon(195, 422, 6, 226)} fill={gold} />
                  <path d={ngon(195, 422, 6, 217)} fill={WALNUT} />
                  <path d={ngon(195, 422, 6, 206)} fill="none" stroke={gold} strokeWidth="1.8" />
                </g>
                <path d="M192 -20H195V864H192Z" fill="#1C120B" />
              </Flip>
            </Draw>
          )}
        </Doors>
        <Fade t={0.35}>
          <Text
            o={o}
            x={55}
            w={280}
            y={252}
            h={340}
            middle
            soft
            fit={{ w: 262, max: 72, r: 0.46 }}
            color="#F6F1E6"
            accent={legible(gold, WALNUT, 4.6)}
            gap={8}
            style={{
              background: `linear-gradient(90deg,transparent,${WALNUT} 44% 56%,transparent)`,
            }}
          />
        </Fade>
      </>
    );
  },
};
export default scene;
