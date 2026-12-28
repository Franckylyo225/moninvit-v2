import theme, {
  Roots,
} from "@/components/invitation-templates/v2/renewed/themes/mangrove-emeraude";
import { f, range } from "@/components/invitation-templates/v2/renewed/art";
import { legible, mix } from "@/lib/link-card/color";
import { Draw, Fade, Move, Part, Text, u, Veil, wide, type OpeningScene } from "../kit";

/** Mangrove Émeraude : les racines s'écartent, la lune grandit jusqu'à emplir l'écran. */
const [CX, CY, R] = [195, 366, 166];
const RIPPLES = range(16)
  .map((i) => {
    const w = 210 - i * 9 + (i % 3) * 30;
    return `M${f(CX - w / 2 + (i % 2 ? 10 : -10))} ${f(664 + i * 11)}h${f(w)}`;
  })
  .join("");

const scene: OpeningScene = {
  look: theme.look,
  ms: 1650,
  scene: (o) => {
    const acc = legible(o.p.acc, "#FFFFFF", 4.8);
    const night = mix(acc, "#04120D", 0.42);
    const water = mix(acc, "#04120D", 0.12);
    const moon = "#F6EDCF";
    const dark = mix(acc, "#020A07", 0.74);
    return (
      <>
        <Veil bg={night} d={0.55} t={0.5} />
        <Fade t={0.5} d={0.55}>
          <Draw>
            <path d={wide(642, 240)} fill={water} />
            <path d={RIPPLES} stroke={moon} strokeWidth="4" strokeLinecap="round" opacity=".55" />
          </Draw>
        </Fade>
        <Move
          origin={`${u(CX)} ${u(CY)}`}
          to="scale(4.6)"
          t={1.2}
          d={0.15}
          e="cubic-bezier(.5,0,.7,.5)"
          fade
          fadeT={0.5}
          fadeD={0.8}
        >
          <Draw>
            <circle cx={CX} cy={CY} r={R + 34} fill={moon} opacity=".1" />
            <circle cx={CX} cy={CY} r={R + 16} fill={moon} opacity=".18" />
            <circle cx={CX} cy={CY} r={R} fill={moon} />
          </Draw>
        </Move>
        <Fade t={0.3}>
          <Text
            o={o}
            x={64}
            w={262}
            y={CY - 156}
            h={312}
            middle
            soft
            fit={{ w: 226, max: 56, r: 0.52 }}
            color={mix(acc, "#04120D", 0.6)}
            accent={mix(acc, "#04120D", 0.35)}
            gap={8}
            cueStyle={{ marginTop: "calc(var(--u) * 14)" }}
          />
        </Fade>
        <Part d={0.05} t={1.3} tilt={8}>
          {(s) => (
            <Draw free>
              {/* Écran large : l'ombre des racines s'éclaircit vers les côtés. */}
              <linearGradient
                id={`${o.id}-${s}`}
                gradientUnits="userSpaceOnUse"
                x1={s === "l" ? -40 : 430}
                x2={s === "l" ? -420 : 810}
              >
                <stop stopColor={dark} />
                <stop offset="1" stopColor={dark} stopOpacity=".4" />
              </linearGradient>
              <g transform={`translate(${s === "l" ? -44 : 44} -30) scale(1 1.9)`}>
                <Roots flip={s === "r"} c={dark} />
              </g>
              <path
                d={s === "l" ? "M-1400 -20H-40V880H-1400Z" : "M430 -20H1790V880H430Z"}
                fill={`url(#${o.id}-${s})`}
              />
            </Draw>
          )}
        </Part>
      </>
    );
  },
};
export default scene;
