import theme, {
  PLUM,
  Side,
} from "@/components/invitation-templates/v2/renewed/themes/arabesque-bordeaux";
import { legible, mix } from "@/lib/link-card/color";
import { Doors, Draw, Fade, Flip, HALF, Text, type OpeningScene } from "../kit";

/** Arabesque Bordeaux : une reliure frappée de rinceaux d'or, qui s'ouvre au milieu. */
const scene: OpeningScene = {
  look: theme.look,
  ms: 1750,
  scene: (o) => {
    const gold = legible(o.p.acc === "#7C1F36" ? "#D3A24F" : o.p.acc, PLUM, 4.6);
    return (
      <>
        <Doors d={0.2}>
          {(s) => (
            <Draw>
              <defs>
                <linearGradient id={`${o.id}-p${s}`}>
                  <stop offset="0" stopColor={mix(PLUM, "#FF9FB4", 0.14)} />
                  <stop offset="1" stopColor={mix(PLUM, "#000000", 0.14)} />
                </linearGradient>
              </defs>
              <Flip s={s}>
                <path d={HALF} fill={`url(#${o.id}-p${s})`} />
                <g transform="translate(12 -2)">
                  <Side c={gold} />
                </g>
                <g transform="translate(12 846) scale(1 -1)">
                  <Side c={gold} />
                </g>
                <path d="M191 -20H195V864H191Z" fill={mix(PLUM, "#000000", 0.45)} />
                <path d="M186.5 -20H188.5V250H186.5ZM186.5 594H188.5V864H186.5Z" fill={gold} />
              </Flip>
            </Draw>
          )}
        </Doors>
        <Fade t={0.35}>
          <Text
            o={o}
            x={76}
            w={238}
            y={232}
            h={380}
            middle
            soft
            fit={{ w: 230, max: 66, r: 0.52 }}
            color="#F8E9D3"
            accent={gold}
            cue={gold}
            style={{ background: `linear-gradient(90deg,transparent,${PLUM} 40% 60%,transparent)` }}
          />
        </Fade>
      </>
    );
  },
};
export default scene;
