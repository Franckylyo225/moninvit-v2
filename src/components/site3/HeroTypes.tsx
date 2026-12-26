import * as React from "react";

/**
 * Pastille du hero : « Une page pour » suivi du type d'événement montré à côté.
 * Les mots sont superposés dans la même cellule et glissent de bas en haut ; la
 * pastille suit la largeur du mot affiché. Le rythme vient du hero (HomeHero).
 */
export function HeroTypes({
  words,
  index,
  prev,
  paused,
}: {
  words: string[];
  index: number;
  prev: number;
  paused: boolean;
}) {
  const refs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [width, setWidth] = React.useState<number | undefined>(undefined);
  React.useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[index];
      if (el) setWidth(el.offsetWidth);
    };
    measure();
    // La police du site peut arriver après le premier affichage.
    void document.fonts?.ready.then(measure);
  }, [index]);

  return (
    <span className="s3types">
      <span className="s3types-dot" aria-hidden />
      <span>Une page pour</span>
      {/* Lecteurs d'écran : la liste entière, une seule fois. */}
      <span className="sr-only">{words.join(", ")}</span>
      <span
        className="s3types-words"
        aria-hidden
        style={{ width, "--s3hh-play": paused ? "paused" : "running" } as React.CSSProperties}
      >
        {words.map((t, n) => (
          <span
            key={t}
            ref={(el) => {
              refs.current[n] = el;
            }}
            className={n === index ? "on" : n === prev ? "out" : undefined}
          >
            {t}
          </span>
        ))}
      </span>
    </span>
  );
}
