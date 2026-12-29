const KEY = "mi-email-a-confirmer";
const LOCAL_ONLY = "mi-invitation-ici";
const FOR_DRAFT = "mi-inscription-invitation";

/**
 * L'adresse à confirmer, d'un écran à l'autre, sans passer par l'URL.
 * `onlyHere` : l'invitation n'a pas pu être copiée, seul ce navigateur l'a.
 * `draftId` : l'invitation que cette inscription doit enregistrer.
 */
export function keepPendingEmail(email: string, onlyHere = false, draftId?: string) {
  try {
    sessionStorage.setItem(KEY, email);
    if (onlyHere) sessionStorage.setItem(LOCAL_ONLY, "1");
    else sessionStorage.removeItem(LOCAL_ONLY);
    if (draftId) sessionStorage.setItem(FOR_DRAFT, `${draftId} ${email.trim().toLowerCase()}`);
    else sessionStorage.removeItem(FOR_DRAFT);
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

/** L'invitation que l'inscription à cette adresse, faite dans cet onglet, attend d'enregistrer. */
export function signupDraftOf(email: string): string | null {
  try {
    const [id, ...who] = (sessionStorage.getItem(FOR_DRAFT) ?? "").split(" ");
    return id && who.join(" ") === email.trim().toLowerCase() ? id : null;
  } catch {
    return null;
  }
}

export function invitationOnlyHere(): boolean {
  try {
    return sessionStorage.getItem(LOCAL_ONLY) === "1";
  } catch {
    return false;
  }
}
