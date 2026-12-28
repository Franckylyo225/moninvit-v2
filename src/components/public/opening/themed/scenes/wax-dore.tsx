import theme, { Rosette } from "@/components/invitation-templates/v2/renewed/themes/wax-dore";
import { mix } from "@/lib/link-card/color";
import { Draw, Flip, HALF, Move, Part, Text, type OpeningScene } from "../kit";

/** Wax Doré : deux pagnes tendus bord à bord, tenus par une étiquette d'étoffe. */
const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const { acc } = o.p;
    const dark = mix(acc, "#1C0A02", 0.74);
    const gold = mix(acc, "#FBC24B", 0.82);
    const cream = "#FFF1D4";
    return (
      <>
        <Part d={0.25} t={1.3} tilt={7}>
          {(s) => (
            <Draw>
              <defs>
                <pattern
                  id={`${o.id}-w${s}`}
                  width="250"
                  height="420"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="250" height="420" fill={acc} />
                  <Rosette x={60} y={100} k={0.94} c={[dark, gold, cream, acc]} />
                  <Rosette x={310} y={100} k={0.94} c={[dark, gold, cream, acc]} />
                  <Rosette x={185} y={310} k={0.94} c={[dark, cream, gold, gold]} />
                  <Rosette x={-65} y={310} k={0.94} c={[dark, cream, gold, gold]} />
                </pattern>
              </defs>
              <Flip s={s}>
                <path d={HALF} fill={`url(#${o.id}-w${s})`} />
                <path d="M181 -20H195V864H181Z" fill={dark} />
                <path d="M188 -20V864" stroke={gold} strokeWidth="7" strokeDasharray="7 7" />
              </Flip>
            </Draw>
          )}
        </Part>
        <Move fade fadeT={0.35} t={0.5} to="scale(.92)" origin="50% 50%">
          <Draw>
            <path d="M34 196H356V648H34Z" fill={dark} />
            <path d="M42 204H348V640H42Z" fill={cream} />
            <path
              d="M52 214H338V630H52Z"
              fill="none"
              stroke={acc}
              strokeWidth="2.4"
              strokeDasharray="9 5"
            />
          </Draw>
          <Text
            o={o}
            x={62}
            w={266}
            y={214}
            h={416}
            middle
            fit={{ w: 262, max: 74, r: 0.58 }}
            color={o.p.ink}
            accent={o.p.eb}
          />
        </Move>
      </>
    );
  },
};
export default scene;
