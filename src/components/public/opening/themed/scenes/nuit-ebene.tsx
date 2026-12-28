import theme from "@/components/invitation-templates/v2/renewed/themes/nuit-ebene";
import { f, range } from "@/components/invitation-templates/v2/renewed/art";
import { mix } from "@/lib/link-card/color";
import { Draw, Fade, Flip, HALF, Part, Text, type OpeningScene } from "../kit";

/** Nuit d'Ébène : deux planches dont le fil doré contourne les prénoms. */
const [CX, CY] = [195, 422];
const vein = (d0: number) =>
  range(45)
    .map((i) => {
      const y = -20 + i * 20;
      const t = (y - CY) / 262;
      const push =
        168 * Math.exp(-(t * t) * 1.9) * Math.exp(-d0 / 210) + 4 * Math.sin(y / 61 + d0 / 37);
      return `${i ? "L" : "M"}${f(CX - d0 - push)} ${f(y)}`;
    })
    .join("");
const VEINS = range(56)
  .map((i) => vein(4 + i * 13 + i * i * 0.2))
  .join("");

const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const { acc, bg } = o.p;
    return (
      <>
        <Part d={0.2} t={1.35}>
          {(s) => (
            <Draw>
              <defs>
                <linearGradient
                  id={`${o.id}-g${s}`}
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  y1="0"
                  x2="195"
                  y2="844"
                >
                  <stop offset="0" stopColor={mix(acc, "#FFFFFF", 0.45)} />
                  <stop offset=".5" stopColor={acc} />
                  <stop offset="1" stopColor={mix(acc, "#3A2A08", 0.45)} />
                </linearGradient>
              </defs>
              <Flip s={s}>
                <path d={HALF} fill={bg} />
                <path d={VEINS} fill="none" stroke={`url(#${o.id}-g${s})`} strokeWidth="1.8" />
                <path d="M193.4 -20H195V864H193.4Z" fill={mix(bg, "#000000", 0.6)} />
              </Flip>
            </Draw>
          )}
        </Part>
        <Fade t={0.35}>
          <Text
            o={o}
            x={62}
            w={266}
            y={226}
            h={392}
            middle
            soft
            fit={{ w: 244, max: 62, r: 0.54 }}
            color={o.p.ink}
            accent={o.p.eb}
            cue={o.p.eb}
          />
        </Fade>
      </>
    );
  },
};
export default scene;
