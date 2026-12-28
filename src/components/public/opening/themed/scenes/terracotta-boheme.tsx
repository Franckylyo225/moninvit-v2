import theme, {
  Pampas,
} from "@/components/invitation-templates/v2/renewed/themes/terracotta-boheme";
import { arch } from "@/components/invitation-templates/v2/renewed/art";
import { mix } from "@/lib/link-card/color";
import { readableOn } from "@/lib/v2-style";
import { Draw, Fade, Move, Text, u, Veil, type OpeningScene } from "../kit";

/** Terracotta Bohème : les arches de terre s'abaissent l'une après l'autre. */
const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const { acc, bg } = o.p;
    const clay = mix(acc, "#FFFFFF", 0.36);
    const sand = mix(acc, "#FFF1DC", 0.72);
    const earth = mix(acc, "#4A1204", 0.42);
    const arcs: Array<[number, string]> = [
      [0, earth],
      [26, clay],
      [52, sand],
      [78, acc],
    ];
    return (
      <>
        <Veil bg={bg} d={0.55} t={0.55} />
        <Fade t={0.6} d={0.5}>
          <Draw>
            <circle cx="82" cy="146" r="54" fill={mix(acc, "#F7B54A", 0.7)} />
          </Draw>
        </Fade>
        {arcs.map(([g, c], i) => (
          <Move key={g} to={`translateY(${u(760)})`} t={0.95} d={0.15 + (3 - i) * 0.14}>
            <Draw>
              <path d={arch(-44 + g, 116 + g, 478 - g * 2, 1000)} fill={c} />
            </Draw>
          </Move>
        ))}
        <Fade t={0.35}>
          <Text
            o={o}
            x={54}
            w={282}
            y={290}
            h={400}
            middle
            fit={{ w: 280, max: 66, r: 0.56 }}
            color={readableOn(acc)}
            accent={readableOn(acc)}
          />
        </Fade>
        {(["l", "r"] as const).map((s) => (
          <Move
            key={s}
            to={`translateX(calc(var(--side) * ${s === "l" ? -0.7 : 0.7})) rotate(${s === "l" ? -24 : 24}deg)`}
            origin="50% 100%"
            t={1.2}
            d={0.1}
          >
            <Draw>
              <g transform={s === "l" ? undefined : "translate(390 0) scale(-1 1)"}>
                <Pampas
                  x={8}
                  y={880}
                  len={290}
                  deg={-3}
                  c={mix(sand, "#FFFFFF", 0.4)}
                  c2={mix(acc, "#C99A62", 0.6)}
                />
                <Pampas
                  x={40}
                  y={890}
                  len={160}
                  deg={5}
                  c={mix(clay, "#FFF1DC", 0.62)}
                  c2={mix(acc, "#C99A62", 0.5)}
                />
              </g>
            </Draw>
          </Move>
        ))}
      </>
    );
  },
};
export default scene;
