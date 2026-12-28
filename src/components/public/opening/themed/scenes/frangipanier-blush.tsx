import theme, {
  Flower,
} from "@/components/invitation-templates/v2/renewed/themes/frangipanier-blush";
import { leaf, Use } from "@/components/invitation-templates/v2/renewed/art";
import { legible, mix } from "@/lib/link-card/color";
import { Draw, Move, Fade, Text, Veil, type OpeningScene } from "../kit";

/** Frangipanier Blush : les fleurs de porcelaine cachent la page, puis s'écartent une à une. */
/** x, y, taille, rotation, puis où elle s'en va. */
const BLOOMS: Array<[number, number, number, number, number, number]> = [
  [70, 78, 236, -12, -1, -0.9],
  [262, 30, 190, 30, 0.35, -1],
  [388, 168, 210, 70, 1, -0.5],
  [-6, 256, 176, 100, -1, -0.2],
  [2, 602, 210, 16, -1, 0.35],
  [392, 560, 180, 140, 1, 0.3],
  [128, 776, 224, 54, -0.5, 1],
  [330, 742, 256, 22, 0.8, 0.9],
];

const scene: OpeningScene = {
  look: theme.look,
  ms: 1600,
  scene: (o) => {
    const base = mix(o.p.acc, "#FFFFFF", 0.24);
    const blush = mix(base, "#FFE9D8", 0.66);
    const green = "#4F7A56";
    const id = `${o.id}-f`;
    return (
      <>
        <Veil bg={blush} d={0.4} t={0.5} />
        <Fade t={0.4} d={0.35} to="scale(1.12)">
          <Draw>
            <circle cx="320" cy="250" r="230" fill={mix(base, "#FFE9D8", 0.36)} />
            <path
              d={
                leaf(60, 130, 150, 56, 62) +
                leaf(10, 300, 130, 48, 150) +
                leaf(384, 250, 130, 50, 204) +
                leaf(20, 560, 130, 50, 24) +
                leaf(372, 610, 130, 50, 338) +
                leaf(180, 760, 130, 50, 62)
              }
              fill={green}
            />
          </Draw>
        </Fade>
        <Fade t={0.3} d={0.05}>
          <Text
            o={o}
            y={222}
            h={400}
            x={66}
            w={258}
            middle
            soft
            fit={{ w: 250, max: 70, r: 0.49 }}
            color={o.p.ink}
            accent={legible(o.p.acc, blush, 4.6)}
            cue={o.p.ink}
          />
        </Fade>
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs>
            <Flower id={id} tint={mix(base, "#FFFFFF", 0.45)} edge={mix(base, "#FFFFFF", 0.3)} />
          </defs>
        </svg>
        {BLOOMS.map(([x, y, s, r, dx, dy], i) => (
          <Move
            key={i}
            at={[x - s / 2, y - s / 2, s, s]}
            to={`translate(calc(var(--side) * ${dx}),calc(var(--u) * ${dy * 420})) rotate(${i % 2 ? 80 : -80}deg)`}
            t={1.2}
            d={0.05 + (i % 4) * 0.07}
          >
            <Draw w={100} h={100} free>
              <Use id={id} x={50} y={50} s={100} r={r} />
            </Draw>
          </Move>
        ))}
      </>
    );
  },
};
export default scene;
