/** Petits calculs de couleur de la carte. */
import { contrastRatio, isHex } from "@/lib/wedding-palette";

const rgb = (hex: string) => {
  const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
};

export function mix(a: string, b: string, t: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x
    .map((v, i) =>
      Math.round(v + (y[i] - v) * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export const isDark = (hex: string) =>
  contrastRatio("#FFFFFF", hex) > contrastRatio("#000000", hex);

/** La couleur, foncée ou éclaircie jusqu'à se lire sur le fond. */
export function legible(color: string, bg: string, ratio: number): string {
  if (!isHex(color)) return isDark(bg) ? "#FFFFFF" : "#16110F";
  const to = isDark(bg) ? "#FFFFFF" : "#000000";
  let out = color;
  for (let t = 0; t <= 1 && contrastRatio(out, bg) < ratio; t += 0.1) out = mix(color, to, t);
  return out;
}
