const KEY = "mi-email-a-confirmer";
const LOCAL_ONLY = "mi-invitation-ici";

/**
 * L'adresse à confirmer, d'un écran à l'autre, sans passer par l'URL.
 * `onlyHere` : l'invitation n'a pas pu être copiée, seul ce navigateur l'a.
 */
export function keepPendingEmail(email: string, onlyHere = false) {
  try {
    sessionStorage.setItem(KEY, email);
    if (onlyHere) sessionStorage.setItem(LOCAL_ONLY, "1");
    else sessionStorage.removeItem(LOCAL_ONLY);
  } catch {
    /* elle sera redemandée */
  }
}

export function readPendingEmail(): string {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function invitationOnlyHere(): boolean {
  try {
    return sessionStorage.getItem(LOCAL_ONLY) === "1";
  } catch {
    return false;
  }
}
