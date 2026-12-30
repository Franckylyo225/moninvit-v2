/**
 * Sur cet appareil, quelqu'un s'est déjà connecté à la V2 avec un mot de passe
 * ou Google : l'invitation à choisir un mot de passe n'a plus lieu d'être.
 */
const KEY = "moninvit.acces.v2";

export function accessSettled(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function markAccessSettled() {
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    /* stockage indisponible : le rappel restera, sans gêner */
  }
}
