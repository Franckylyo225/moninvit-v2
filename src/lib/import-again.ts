/**
 * Téléchargement d'un morceau de l'application, avec un vrai second essai.
 *
 * Un navigateur garde l'échec d'un `import()` jusqu'au rechargement de la page :
 * refaire le même appel échoue sans rien demander au réseau. Le second essai
 * passe donc par une adresse différente, tirée du message d'erreur.
 */
export async function importAgain<M>(load: () => Promise<M>): Promise<M> {
  try {
    return await load();
  } catch (e) {
    if (typeof window === "undefined") throw e;
    const url = /https?:\/\/[^\s"')]+/.exec(e instanceof Error ? e.message : "")?.[0];
    if (!url || !url.startsWith(window.location.origin)) throw e;
    const again = new URL(url);
    again.searchParams.set("essai", String(Date.now()));
    return (await import(/* @vite-ignore */ again.href)) as M;
  }
}

/**
 * Dernier recours, à la demande de l'utilisateur : la connexion est là mais le
 * fichier ne vient pas (nouvelle version du site mise en ligne entre-temps).
 */
export function reloadIfOnline() {
  if (navigator.onLine !== false) window.location.reload();
}
