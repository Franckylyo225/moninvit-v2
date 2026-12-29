import * as React from "react";

/**
 * Confettis du hero : posés dans les marges et autour du visuel, ils dérivent
 * doucement et s'écartent un peu avec la souris. Tout se passe en CSS : la
 * section porte --mx et --my (voir useHeroPointer), chaque confetti sa
 * profondeur --d. Le hero en pause ou hors écran arrête la dérive.
 */
type Shape = "rect" | "rond" | "ruban";
/** Gauche en %, haut en px, forme, couleur, profondeur ; `true` : près du texte, grand écran seulement. */
type Piece = [number, number, Shape, string, number, boolean?];

const DESKTOP: Piece[] = [
  [2, 120, "rect", "#E82050", 1],
  [12, 690, "rond", "#E9B949", 0.6, true],
  [30, 40, "rect", "#E9B949", 0.5, true],
  [48, 560, "ruban", "#F4A6B8", 0.9, true],
  [37, 735, "rond", "#E82050", 0.35],
  [52, 18, "ruban", "#C9A27A", 0.8],
  [63, 700, "rect", "#E82050", 0.7],
  [95, 90, "rond", "#F4A6B8", 1],
  [97, 430, "rect", "#E9B949", 0.9],
  [88, 690, "ruban", "#E82050", 0.6],
  [2, 420, "ruban", "#C9A27A", 0.7],
  [24, 330, "rond", "#F4A6B8", 0.45, true],
];
const MOBILE: Piece[] = [
  [6, 30, "rect", "#E82050", 1],
  [90, 60, "rond", "#E9B949", 0.7],
  [2, 300, "ruban", "#F4A6B8", 0.8],
  [96.5, 380, "rect", "#E9B949", 0.9],
  [8, 610, "rond", "#E82050", 0.6],
  [92, 720, "ruban", "#C9A27A", 0.8],
  [50, 9, "rond", "#F4A6B8", 0.5],
];

const pieces = (list: Piece[], on: "s3d" | "s3m") =>
  list.map(([left, top, shape, color, depth, wide], n) => (
    <span
      key={`${on}-${n}`}
      className={`s3hh-conf ${on}${wide ? " wide" : ""}`}
      style={{ left: `${left}%`, top, "--d": depth } as React.CSSProperties}
    >
      <i
        className={shape}
        style={
          {
            background: color,
            "--r": `${(n * 47 + 15) % 180}deg`,
            animationDuration: `${(5 + 3 * depth).toFixed(2)}s`,
            animationDelay: `${(-1.3 * n - 0.7).toFixed(1)}s`,
          } as React.CSSProperties
        }
      />
    </span>
  ));

/** Les deux jeux sont dans la page, le CSS n'en montre qu'un : rien ne saute au chargement. */
export const HeroConfetti = React.memo(function HeroConfetti() {
  return (
    <div className="s3hh-confetti" aria-hidden="true">
      {pieces(DESKTOP, "s3d")}
      {pieces(MOBILE, "s3m")}
    </div>
  );
});

/**
 * Position de la souris dans la section, de -1 à 1, écrite en variables CSS :
 * une écriture par image au plus, et aucun rendu React.
 */
export function useHeroPointer() {
  const ref = React.useRef<HTMLElement>(null);
  const frame = React.useRef(0);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const write = (at: { x: number; y: number } | null) => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const mx = at ? ((at.x - r.left) / r.width) * 2 - 1 : 0;
      const my = at ? ((at.y - r.top) / r.height) * 2 - 1 : 0;
      el.style.setProperty("--mx", mx.toFixed(3));
      el.style.setProperty("--my", my.toFixed(3));
    });
  };

  return {
    ref,
    onPointerMove: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") write({ x: e.clientX, y: e.clientY });
    },
    onPointerLeave: () => write(null),
  };
}
