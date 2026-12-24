// Choix de l'adresse et de la clé publique Supabase côté serveur.
//
// En production, une variable serveur mal remplie (par exemple l'adresse
// postgres:// de la base collée dans SUPABASE_URL) faisait échouer toutes les
// fonctions authentifiées avec « Invalid supabaseUrl ». On prend donc la
// première paire dont l'adresse est une vraie URL http(s) : d'abord les
// variables serveur, puis les variables VITE_* inlinées au build. L'adresse et
// la clé restent appariées pour ne jamais mélanger deux projets.

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function isHttpUrl(value: string): boolean {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

let warned = false;

export function supabasePublicEnv(): { url: string; key: string } | null {
  const serverUrl = clean(typeof process !== "undefined" ? process.env?.SUPABASE_URL : "");
  const serverKey = clean(
    typeof process !== "undefined" ? process.env?.SUPABASE_PUBLISHABLE_KEY : "",
  );
  const viteUrl = clean(import.meta.env.VITE_SUPABASE_URL);
  const viteKey = clean(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);

  if (isHttpUrl(serverUrl) && serverKey) return { url: serverUrl, key: serverKey };
  if (isHttpUrl(viteUrl) && viteKey) {
    if (serverUrl && !warned) {
      warned = true;
      console.warn(
        "[Supabase] SUPABASE_URL n'est pas une adresse http(s) : repli sur VITE_SUPABASE_URL.",
      );
    }
    return { url: viteUrl, key: viteKey };
  }
  return null;
}

/** Adresse seule, pour le client administrateur (clé service à part). */
export function supabaseServerUrl(): string | undefined {
  const serverUrl = clean(typeof process !== "undefined" ? process.env?.SUPABASE_URL : "");
  if (isHttpUrl(serverUrl)) return serverUrl;
  const viteUrl = clean(import.meta.env.VITE_SUPABASE_URL);
  return isHttpUrl(viteUrl) ? viteUrl : undefined;
}
