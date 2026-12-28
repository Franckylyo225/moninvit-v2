import theme, {
  Daisy,
  Poppy,
} from "@/components/invitation-templates/v2/renewed/themes/jardin-sauvage";
import { f, leaf, range, seeded } from "@/components/invitation-templates/v2/renewed/art";
import { legible, mix } from "@/lib/link-card/color";
import { Draw, Fade, Part, Text, Veil, type OpeningScene } from "../kit";

/** Jardin Sauvage : on écarte les hautes herbes à deux mains. */
const rnd = seeded(23);
/** L'herbe d'un côté : elle monte vers le bord et se couche un peu vers le centre. */
const grass = (n: number, tall: number) =>
  range(n)
    .map((i) => {
      const x = (i / n) * 250 - 30;
      const edge = 1 - Math.max(0, x) / 260;
      return leaf(
        f(x),
        870,
        f(tall * (0.72 + edge * 0.5 + rnd() * 0.3)),
        f(13 + rnd() * 9),
        f(-5 + rnd() * 15),
        0.3,
      );
    })
    .join("");
const SIDES = (["l", "r"] as const).map(() => ({
  back: grass(26, 318),
  front: grass(24, 250),
  field: range(11).map((i) => ({
    x: f(4 + i * 20 + rnd() * 14),
    y: f(500 + i * 12 + rnd() * 130 - (i % 3) * 26),
    s: f(1 + rnd() * 0.75),
    r: f(rnd() * 60),
  })),
}));

const scene: OpeningScene = {
  look: theme.look,
  ms: 1650,
  scene: (o) => {
    const acc = legible(o.p.acc, "#FFFFFF", 5);
    const back = mix(acc, "#FFFFFF", 0.24);
    const sky = "#FBF8EC";
    return (
      <>
        <Veil bg={`linear-gradient(180deg,${sky} 40%,${mix(acc, sky, 0.7)})`} d={0.35} t={0.55} />
        <Fade t={0.3} d={0.05}>
          <Text
            o={o}
            y={112}
            fit={{ w: 336, max: 76, r: 0.52 }}
            color={o.p.ink}
            accent={o.p.eb}
            gap={8}
          />
        </Fade>
        <Part d={0.08} t={1.4} tilt={14}>
          {(s) => {
            const side = SIDES[s === "l" ? 0 : 1];
            return (
              <Draw free>
                <g transform={s === "l" ? undefined : "translate(390 0) scale(-1 1)"}>
                  {/* Écran large : la prairie continue sur le côté. */}
                  {range(5).map((i) => (
                    <g key={i} transform={`translate(${-(i + 1) * 236} ${60 + i * 6})`}>
                      <path d={side.back} fill={back} />
                      <path d={side.front} fill={acc} />
                    </g>
                  ))}
                  <path d={side.back} fill={back} />
                  {side.field.map((p, i) => (
                    <path
                      key={i}
                      d={`M${f(p.x - 14)} 870Q${f(p.x - 8)} ${f(p.y + 160)} ${p.x} ${p.y}`}
                      fill="none"
                      stroke={mix(acc, "#07140C", 0.25)}
                      strokeWidth="3.4"
                    />
                  ))}
                  {side.field.map((p, i) =>
                    i % 4 === 1 ? (
                      <Poppy key={i} {...p} c="#D9482F" d="#B5331F" />
                    ) : i % 4 === 3 ? (
                      <Daisy key={i} {...p} c="#F0B53A" heart="#7A3F16" />
                    ) : (
                      <Daisy key={i} {...p} c="#FFFFFF" heart="#E9B23C" />
                    ),
                  )}
                  <path d={side.front} fill={acc} />
                  <path d="M-1400 838H205V880H-1400Z" fill={acc} />
                </g>
              </Draw>
            );
          }}
        </Part>
      </>
    );
  },
};
export default scene;
