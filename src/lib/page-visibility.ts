/**
 * Une section masquée ne laisse rien derrière elle : ni sur la page, ni dans
 * les données envoyées au navigateur des invités. Le serveur l'applique à la
 * ligne publique, `page-model` à l'aperçu de l'éditeur : même règle.
 *
 * Fonctionne en camelCase comme en snake_case ; seules les clés présentes sont
 * touchées.
 */
import { snake } from "./offers";

type AnyRow = Record<string, unknown>;

const SECTIONS: ReadonlyArray<{
  flag: string;
  /** Sans valeur, la section compte comme affichée (défaut en base). */
  defaultOn?: boolean;
  values: readonly string[];
  lists: readonly string[];
}> = [
  {
    flag: "storyEnabled",
    defaultOn: true,
    values: ["storyTitle", "storyBody", "coupleStory"],
    lists: ["storySteps", "storyImages"],
  },
  { flag: "galleryEnabled", values: ["galleryTitle"], lists: ["galleryImages"] },
  {
    flag: "dressCodeEnabled",
    values: ["dressCodeTitle", "dressCodeNote"],
    lists: ["dressCodeColors", "dressCodeImages"],
  },
  {
    flag: "registryEnabled",
    values: ["registryTitle", "registryNote"],
    lists: ["registryStores"],
  },
  { flag: "hasGuestbook", values: ["guestbookTitle", "guestbookSubtitle"], lists: [] },
  { flag: "musicEnabled", values: ["musicSlug"], lists: [] },
  {
    flag: "themeBlockEnabled",
    values: ["themeBlockTitle", "themeBlockBody", "themeBlockReference"],
    lists: [],
  },
  {
    flag: "practicalInfoEnabled",
    values: [
      "practicalParking",
      "practicalAccommodation",
      "practicalContactName",
      "practicalContactPhone",
    ],
    lists: ["practicalCustomFields"],
  },
  { flag: "rsvpEnabled", defaultOn: true, values: ["rsvpDeadline"], lists: [] },
];

export function hideDisabledContent<T extends object>(row: T): T {
  const out = { ...row } as AnyRow;
  const read = (key: string) => (key in out ? out[key] : out[snake(key)]);
  const write = (key: string, value: unknown) => {
    if (key in out) out[key] = value;
    const s = snake(key);
    if (s in out) out[s] = value;
  };
  for (const s of SECTIONS) {
    const v = read(s.flag);
    if (v === true || (v == null && s.defaultOn)) continue;
    for (const k of s.values) write(k, undefined);
    for (const k of s.lists) write(k, []);
  }
  return out as T;
}
