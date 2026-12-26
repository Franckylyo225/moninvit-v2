const KEY = "mi-google";
const MAX_MS = 30 * 60_000;

/** Cet onglet part chez Google : au retour, la connexion sera bien la sienne. */
export function markGoogleStart() {
  try {
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* au retour, l'enregistrement se demandera d'un geste */
  }
}

/** Vrai une seule fois, au retour d'un départ récent fait dans cet onglet. */
export function takeGoogleStart(): boolean {
  try {
    const at = Number(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
    return at > 0 && Date.now() - at < MAX_MS;
  } catch {
    return false;
  }
}
