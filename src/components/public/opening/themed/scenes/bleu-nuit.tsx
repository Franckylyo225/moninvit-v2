import theme, { LINKS, NIGHT } from "@/components/invitation-templates/v2/renewed/themes/bleu-nuit";
import { f, range, seeded, star } from "@/components/invitation-templates/v2/renewed/art";
import { legible } from "@/lib/link-card/color";
import { Draw, Fade, Move, Text, u, Veil, type OpeningScene } from "../kit";

/** Bleu Nuit : on s'avance dans le ciel, les étoiles passent de chaque côté. */
const rnd = seeded(404);
/** Trois profondeurs de ciel ; les plus proches filent plus vite. */
const DEPTHS = [
  { n: 90, r: 1.1, k: 2.2 },
  { n: 44, r: 2, k: 3.6 },
  { n: 16, r: 3.4, k: 6 },
].map((d) => ({
  ...d,
  // Les plus grosses laissent la place aux prénoms.
  stars: range(d.n)
    .map(() => [f(rnd() * 900 - 255), f(rnd() * 884 - 20), f(d.r * (0.6 + rnd() * 0.8))])
    .filter(([x, y, r]) => r < 1.4 || x < 24 || x > 366 || y < 200 || y > 640),
}));

const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const gold = o.p.acc === "#E6C982" ? o.p.acc : legible(o.p.acc, NIGHT, 4.6);
    return (
      <>
        <Veil bg={`linear-gradient(180deg,#0A1528,${NIGHT} 45%,#1B3560)`} d={0.55} t={0.65} />
        {DEPTHS.map((d, i) => (
          <Move
            key={i}
            origin={`${u(195)} ${u(422)}`}
            to={`scale(${d.k})`}
            t={1.6}
            d={0.05}
            e="cubic-bezier(.6,0,.8,.6)"
            fade
            fadeT={0.5}
            fadeD={0.95}
          >
            <Draw free>
              <g fill="#F1EEE3">
                {d.stars.map(([x, y, r], j) =>
                  i === 2 ? (
                    <path key={j} d={star(x, y, 4, r * 3.4, r * 0.8)} fill={gold} />
                  ) : (
                    <circle key={j} cx={x} cy={y} r={r} />
                  ),
                )}
              </g>
            </Draw>
          </Move>
        ))}
        {/* Les deux constellations, de part et d'autre. */}
        <Move
          origin={`${u(195)} ${u(422)}`}
          to="scale(2.8)"
          t={1.5}
          d={0.05}
          e="cubic-bezier(.6,0,.8,.6)"
          fade
          fadeT={0.4}
          fadeD={0.6}
        >
          <Draw>
            {[0, 536].map((dy) =>
              LINKS.map((l, i) => (
                <g
                  key={`${dy}${i}`}
                  transform={dy ? `translate(390 ${dy + 96}) scale(-1 .8)` : "translate(0 34)"}
                >
                  <path
                    d={`M${l.map((q) => q.join(" ")).join("L")}`}
                    fill="none"
                    stroke={gold}
                    strokeWidth="1.4"
                    opacity=".6"
                  />
                  {l.map(([x, y], j) => (
                    <path key={j} d={star(x, y, 4, j % 2 ? 8 : 12, 2.6)} fill={gold} />
                  ))}
                </g>
              )),
            )}
          </Draw>
        </Move>
        <Fade t={0.4} to="scale(1.12)">
          <Text
            o={o}
            y={214}
            h={416}
            middle
            fit={{ w: 326, max: 78, r: 0.54 }}
            color="#F1EEE3"
            accent={gold}
            cue={gold}
          />
        </Fade>
      </>
    );
  },
};
export default scene;
