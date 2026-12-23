import * as React from "react";

const TYPES = [
  "un mariage",
  "un anniversaire",
  "un baptême",
  "un séminaire",
  "un gala",
  "une inauguration",
  "un hommage",
];
const DELAY = 2600;

/**
 * Bandeau du hero : « Une page pour » suivi des types d'événement, qui se
 * succèdent en glissant de bas en haut. Les mots sont superposés dans la même
 * cellule ; la pastille suit la largeur du mot affiché, en douceur.
 */
export function HeroTypes() {
  const [i, setI] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % TYPES.length), DELAY);
    return () => window.clearInterval(t);
  }, [paused]);

  const prev = (i - 1 + TYPES.length) % TYPES.length;

  // La pastille épouse la largeur du mot affiché (mesurée après le rendu).
  const refs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [width, setWidth] = React.useState<number | undefined>(undefined);
  React.useLayoutEffect(() => {
    const el = refs.current[i];
    if (el) setWidth(el.offsetWidth);
  }, [i]);

  return (
    <span
      className="s3types"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="s3types-dot" aria-hidden />
      <span>Une page pour</span>
      {/* Lecteurs d'écran : la liste entière, une seule fois. */}
      <span className="sr-only">{TYPES.join(", ")}</span>
      <span className="s3types-words" aria-hidden style={{ width }}>
        {TYPES.map((t, n) => (
          <span
            key={t}
            ref={(el) => {
              refs.current[n] = el;
            }}
            className={n === i ? "on" : n === prev ? "out" : undefined}
          >
            {t}
          </span>
        ))}
      </span>
    </span>
  );
}
