import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { parkCreation, pendingCreationPath } from "@/lib/creation-draft";
import { androidBrowserUrl, type InAppBrowser } from "@/lib/in-app-browser";
import { readSiteChoice } from "@/lib/site-choice";

/** Le type et le modèle cliqués sur le site suivent dans l'autre navigateur. */
function chosenPath(path: string): string {
  const c = readSiteChoice();
  const q = new URLSearchParams();
  if (c?.family) q.set("type", c.family);
  if (c?.theme) q.set("theme", c.theme);
  return q.size ? `/bienvenue?${q}` : path;
}

/**
 * À la place du bouton Google dans Facebook, Instagram ou TikTok, où Google
 * refuse la connexion. On propose le vrai navigateur ; l'invitation en cours
 * voyage avec le lien.
 */
export function InAppGoogle({ browser }: { browser: InAppBrowser }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const [link, setLink] = useState<string | null>(null);

  const target = async () => {
    if (link) return link;
    const here = window.location;
    const waiting = !!pendingCreationPath();
    const key = waiting ? await parkCreation() : null;
    // Sans copie, le lien ouvrirait un parcours vide : mieux vaut le dire.
    if (waiting && !key) return null;
    const url = key
      ? `${here.origin}/creer/reprendre#${key}`
      : `${here.origin}${chosenPath(here.pathname)}`;
    setLink(url);
    return url;
  };

  const go = async () => {
    if (busy) return;
    setBusy(true);
    const url = await target();
    setFailed(!url);
    if (!url) return setBusy(false);
    if (browser.android) window.location.href = androidBrowserUrl(url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      /* copie refusée : l'adresse reste affichée, à copier à la main */
    }
    setBusy(false);
  };

  return (
    <div className="rounded-[24px] border border-v3-border bg-white p-4">
      <p className="text-[14.5px] leading-[1.45] text-[#4A423E]">
        La connexion Google ne s'ouvre pas dans {browser.app}. Le plus simple est votre e-mail,
        ci-dessous.
      </p>
      <button
        type="button"
        onClick={() => void go()}
        disabled={busy}
        className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[15px] font-bold disabled:opacity-60"
      >
        {copied ? (
          <Check size={17} aria-hidden="true" />
        ) : browser.android ? (
          <ExternalLink size={17} aria-hidden="true" />
        ) : (
          <Copy size={17} aria-hidden="true" />
        )}
        {copied
          ? "Lien copié"
          : browser.android
            ? "Ouvrir dans mon navigateur"
            : "Copier le lien pour Safari"}
      </button>
      {failed ? (
        <p role="alert" className="mt-3 text-[13px] leading-[1.45] text-erreur">
          Le lien n'a pas pu être préparé. Réessayez, ou inscrivez-vous avec votre e-mail.
        </p>
      ) : null}
      {link ? (
        <div role="status" className="mt-3 text-[13px] leading-[1.45] text-v3-muted">
          <p>
            {browser.android
              ? "Rien ne s'est ouvert ? Collez ce lien dans Chrome."
              : "Ouvrez Safari et collez ce lien."}
          </p>
          <input
            readOnly
            value={link}
            aria-label="Lien vers cette page"
            onFocus={(e) => e.currentTarget.select()}
            className="mt-2 h-11 w-full truncate rounded-[14px] border border-v3-border bg-v3-bg px-3 text-[13px] font-semibold text-v3-ink"
          />
        </div>
      ) : null}
    </div>
  );
}
