import { range } from "./art";

/** Couleurs d'une étoffe : fond, or, vert, rouge, clair. */
export type Threads = [string, string, string, string, string];

/** Un bloc tissé de 30 × 40 : rayures de chaîne, trame serrée, gradins ou damier. */
function Block({ k, c }: { k: number; c: Threads }) {
  const [ground, gold, green, red, light] = c;
  if (k === 0)
    return (
      <>
        <rect width="30" height="40" fill={ground} />
        {range(5).map((i) => (
          <rect
            key={i}
            y={i * 8 + 1}
            width="30"
            height="5"
            fill={[gold, red, gold, green, gold][i]}
          />
        ))}
      </>
    );
  if (k === 1)
    return (
      <>
        <rect width="30" height="40" fill={gold} />
        {range(5).map((i) => {
          const w = 30 - Math.abs(i - 2) * 11;
          return (
            <rect
              key={i}
              x={(30 - w) / 2}
              y={i * 8}
              width={w}
              height="8"
              fill={i % 2 ? red : ground}
            />
          );
        })}
        <rect x="11" y="16" width="8" height="8" fill={light} />
      </>
    );
  if (k === 2)
    return (
      <>
        <rect width="30" height="40" fill={green} />
        <rect x="4" width="4" height="40" fill={gold} />
        <rect x="13" width="4" height="40" fill={ground} />
        <rect x="22" width="4" height="40" fill={gold} />
      </>
    );
  return (
    <>
      <rect width="30" height="40" fill={red} />
      {range(12).map((i) => (
        <rect
          key={i}
          x={(i % 3) * 10}
          y={Math.floor(i / 3) * 10}
          width="10"
          height="10"
          fill={(i + Math.floor(i / 3)) % 2 ? gold : ground}
        />
      ))}
    </>
  );
}

const ORDER = [
  [0, 2, 1, 2],
  [2, 3, 2, 0],
  [1, 2, 0, 2],
  [2, 0, 2, 3],
];

/**
 * Le kente se tisse en bandes étroites, cousues bord à bord : le motif répété
 * assemble quatre bandes décalées, avec le fil sombre de leur couture.
 */
export const KentePattern = ({
  id,
  c,
  scale = 1,
  rot = 0,
}: {
  id: string;
  c: Threads;
  scale?: number;
  rot?: number;
}) => (
  <pattern
    id={id}
    width="128"
    height="160"
    patternUnits="userSpaceOnUse"
    patternTransform={`rotate(${rot}) scale(${scale})`}
  >
    <rect width="128" height="160" fill={c[0]} />
    {ORDER.map((strip, x) =>
      strip.map((k, y) => (
        <g key={`${x}${y}`} transform={`translate(${x * 32 + 1} ${y * 40})`}>
          <Block k={k} c={c} />
        </g>
      )),
    )}
  </pattern>
);

/** Franges au bas d'une étoffe. */
export const fringe = (x: number, y: number, w: number, len: number, step = 8) =>
  range(Math.floor(w / step))
    .map((i) => `M${x + step / 2 + i * step} ${y}v${len - (i % 2) * 6}`)
    .join("");
