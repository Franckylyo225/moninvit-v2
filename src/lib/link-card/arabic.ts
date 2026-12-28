/**
 * Prépare un texte arabe pour le tracé : chaque lettre prend la forme liée que
 * demande sa place dans le mot, puis l'ordre devient celui de l'œil, de droite
 * à gauche. Unicode range ces formes par lettre : seule, finale, initiale, médiane.
 */
const FORMS = new Map<string, string[]>();
for (const [from, to] of [
  [0xfb56, 0xfbff],
  [0xfe80, 0xfefc],
]) {
  for (let code = from; code <= to; code++) {
    const form = String.fromCharCode(code);
    const letter = form.normalize("NFKC");
    if (letter === form) continue;
    FORMS.set(letter, [...(FORMS.get(letter) ?? []), form]);
  }
}

/** Les signes de voyelles, facultatifs dans un nom, ne sont pas dessinés. */
const VOWELS = /[\u064B-\u065F\u0670]/g;
const ARABIC = /[\u0621-\u06FF]/;
const LAM_ALEF = /\u0644[\u0622\u0623\u0625\u0627]/g;

export const isArabic = (text: string) => ARABIC.test(text);

export function shapeArabic(text: string): string {
  // Lam et alef s'écrivent toujours en une seule lettre double.
  const letters =
    text
      .normalize("NFC")
      .replace(VOWELS, "")
      .match(new RegExp(`${LAM_ALEF.source}|.`, "gsu")) ?? [];
  const forms = letters.map((l) => FORMS.get(l) ?? []);
  return letters
    .map((letter, i) => {
      // Une lettre à quatre formes se lie des deux côtés ; à deux formes, à la précédente seulement.
      const before = forms[i].length >= 2 && (forms[i - 1]?.length ?? 0) >= 4;
      const after = forms[i].length >= 4 && (forms[i + 1]?.length ?? 0) >= 2;
      return forms[i][(before ? 1 : 0) + (after ? 2 : 0)] ?? letter;
    })
    .reverse()
    .join("");
}
