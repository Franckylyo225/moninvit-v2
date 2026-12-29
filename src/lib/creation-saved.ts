const KEY = "mi-creation-enregistree";

/** Passe un mot d'une page à l'autre : l'invitation vient d'être enregistrée. */
export function markCreationSaved(themeReplaced = false) {
  try {
    sessionStorage.setItem(KEY, themeReplaced ? "theme" : "1");
  } catch {
    /* sans message d'accueil */
  }
}

/** Une seule fois ; `theme` : le thème choisi n'existait plus, un autre l'a remplacé. */
export function takeCreationSaved(): "saved" | "theme" | null {
  try {
    const v = sessionStorage.getItem(KEY);
    if (!v) return null;
    sessionStorage.removeItem(KEY);
    return v === "theme" ? "theme" : "saved";
  } catch {
    return null;
  }
}
