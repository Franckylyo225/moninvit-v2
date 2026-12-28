import theme from "@/components/invitation-templates/v2/renewed/themes/rose-elegance";
import { polar, range, RoseSymbol, Use } from "@/components/invitation-templates/v2/renewed/art";
import { isDark, legible, mix } from "@/lib/link-card/color";
import { Draw, Flip, HALF, Move, Part, Text, type OpeningScene } from "../kit";

/** Rose Élégance : deux pans de velours ourlés de dentelle, fermés par un médaillon. */
const IVORY = "#FBF3EA";
const [CX, CY, RX, RY] = [195, 412, 150, 208];
const LACE = range(44).map((i) => {
  const a = (i * 360) / 44;
  const [x, y] = polar(0, 0, 1000, a);
  return [CX + (x / 1000) * RX, CY + (y / 1000) * RY] as const;
});

const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const { acc } = o.p;
    const deep = mix(legible(acc, "#FFFFFF", 5.4), "#1A0410", isDark(acc) ? 0.24 : 0.12);
    const rose = `${o.id}-r`;
    return (
      <>
        <Part d={0.28} t={1.25}>
          {(s) => (
            <Draw>
              <defs>
                <pattern id={`${o.id}-v${s}`} width="92" height="92" patternUnits="userSpaceOnUse">
                  <rect width="92" height="92" fill={deep} />
                  <path
                    d="M46 14c12 10 12 24 0 34-12-10-12-24 0-34ZM12 50c14-4 26 2 32 16-16 4-28-2-32-16ZM80 50c-14-4-26 2-32 16 16 4 28-2 32-16Z"
                    fill={mix(deep, IVORY, 0.09)}
                  />
                </pattern>
              </defs>
              <Flip s={s}>
                <path d={HALF} fill={`url(#${o.id}-v${s})`} />
                {/* La dentelle : un galon festonné, percé d'œillets. */}
                <path d="M172 -20H195V864H172Z" fill={IVORY} />
                {range(38).map((i) => (
                  <circle key={i} cx="172" cy={i * 24 - 18} r="14.5" fill={IVORY} />
                ))}
                {range(38).map((i) => (
                  <circle key={i} cx="170" cy={i * 24 - 18} r="4.6" fill={deep} />
                ))}
                <path d="M193 -20H195V864H193Z" fill={mix(IVORY, deep, 0.28)} />
              </Flip>
            </Draw>
          )}
        </Part>
        <Move fade fadeT={0.35} t={0.55} to="scale(.92)" origin="50% 49%">
          <Draw>
            <defs>
              <RoseSymbol
                id={rose}
                c={[
                  mix(acc, "#FFFFFF", 0.42),
                  mix(acc, "#FFFFFF", 0.56),
                  mix(acc, "#FFFFFF", 0.7),
                  acc,
                ]}
              />
            </defs>
            {LACE.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="18" fill={IVORY} />
            ))}
            <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill={IVORY} />
            {LACE.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="5" fill={deep} />
            ))}
            <ellipse
              cx={CX}
              cy={CY}
              rx={RX - 17}
              ry={RY - 17}
              fill="none"
              stroke={acc}
              strokeWidth="1.8"
            />
            <Use id={rose} x={146} y={632} s={76} r={40} />
            <Use id={rose} x={244} y={634} s={72} r={90} />
            <Use id={rose} x={195} y={642} s={98} />
          </Draw>
          <Text
            o={o}
            x={76}
            w={238}
            y={CY - RY + 14}
            h={RY * 2 - 60}
            middle
            soft
            fit={{ w: 236, max: 66, r: 0.5 }}
            color={o.p.ink}
            accent={o.p.eb}
            names={{ fontStyle: "italic" }}
            gap={10}
          />
        </Move>
      </>
    );
  },
};
export default scene;
