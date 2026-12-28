/**
 * Les polices des thèmes, réduites aux lettres latines (fonts/*.ttf, issues de
 * Google Fonts sous licence libre OFL). Vite les range dans le code du serveur :
 * chaque police n'est lue que si une carte s'en sert.
 */
import * as opentype from "opentype.js";
import type { Font } from "opentype.js";

// Selon l'outil qui charge le paquet, ses fonctions sont nommées ou rangées sous `default`.
const { parse } = (opentype as unknown as { default?: typeof opentype }).default ?? opentype;

const files = import.meta.glob<string>("./fonts/*.ttf", { query: "?inline", import: "default" });
const cache = new Map<string, Promise<Font>>();

export function loadFont(id: string): Promise<Font> {
  let font = cache.get(id);
  if (!font) {
    const load = files[`./fonts/${id}.ttf`];
    if (!load)
      return id === "jost" ? Promise.reject(new Error("police absente")) : loadFont("jost");
    font = load().then((uri) => {
      const bytes = Buffer.from(uri.slice(uri.indexOf(",") + 1), "base64");
      return parse(
        bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer,
      );
    });
    font.catch(() => cache.delete(id));
    cache.set(id, font);
  }
  return font;
}
