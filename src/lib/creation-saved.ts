const KEY = "mi-creation-enregistree";

/** Passe un mot d'une page à l'autre : l'invitation vient d'être enregistrée. */
export function markCreationSaved() {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    /* sans message d'accueil */
  }
}

/** Vrai une seule fois. */
export function takeCreationSaved(): boolean {
  try {
    if (sessionStorage.getItem(KEY) !== "1") return false;
    sessionStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
