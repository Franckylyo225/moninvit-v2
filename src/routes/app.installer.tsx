import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Smartphone, Share, MoreVertical, PlusSquare, Download, Check } from "lucide-react";
import { AccountPage } from "@/components/app/account-page";
import { Notice, primaryButton } from "@/components/app/account-ui";
import { Chip } from "@/components/editor/v3/ui";
import {
  getDeferredPrompt,
  isStandalone,
  promptInstall,
  subscribeInstallPrompt,
} from "@/components/pwa/pwa-install";

export const Route = createFileRoute("/app/installer")({
  head: () => ({
    meta: [{ title: "Installer l'application — MonInvit" }, { name: "robots", content: "noindex" }],
  }),
  component: InstallerPage,
});

type Platform = "android" | "iphone";

const STEPS: Record<
  Platform,
  Array<{ icon: React.ReactNode; title: string; description: string }>
> = {
  android: [
    {
      icon: <MoreVertical size={18} strokeWidth={1.9} />,
      title: "Ouvrez le menu",
      description: "Appuyez sur les trois points en haut à droite de Chrome.",
    },
    {
      icon: <Download size={18} strokeWidth={1.9} />,
      title: "Installer l'application",
      description: "Cherchez l'option dans le menu et appuyez dessus.",
    },
    {
      icon: <Check size={18} strokeWidth={1.9} />,
      title: "Confirmez",
      description: "Appuyez « Installer ». L'icône MonInvit apparaît sur votre écran d'accueil.",
    },
  ],
  iphone: [
    {
      icon: <Share size={18} strokeWidth={1.9} />,
      title: "Appuyez sur Partager",
      description:
        "Appuyez sur l'icône de partage en bas de Safari : le carré avec une flèche vers le haut.",
    },
    {
      icon: <PlusSquare size={18} strokeWidth={1.9} />,
      title: "Sur l'écran d'accueil",
      description: "Faites défiler et appuyez sur « Sur l'écran d'accueil ».",
    },
    {
      icon: <Check size={18} strokeWidth={1.9} />,
      title: "Ajoutez",
      description: "Appuyez « Ajouter ». L'icône MonInvit apparaît sur votre écran d'accueil.",
    },
  ],
};

function InstallerPage() {
  const [platform, setPlatform] = useState<Platform>(() =>
    typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent)
      ? "iphone"
      : "android",
  );
  const [installed, setInstalled] = useState(false);
  // Le navigateur sait installer MonInvit lui-même : un bouton remplace les étapes.
  const [canInstall, setCanInstall] = useState(false);
  const steps = STEPS[platform];
  const oneTap = platform === "android" && canInstall && !installed;

  useEffect(() => {
    if (isStandalone()) setInstalled(true);
    const sync = () => setCanInstall(getDeferredPrompt() !== null);
    sync();
    const unsubscribe = subscribeInstallPrompt(sync);
    const onInstalled = () => setInstalled(true);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      unsubscribe();
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  return (
    <AccountPage
      title="Installer l'application"
      subtitle="Ajoutez MonInvit à votre écran d'accueil : vous l'ouvrirez d'un geste, comme une application."
    >
      <div className="mt-5 flex items-center gap-3 rounded-[22px] border border-v3-border bg-white p-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-v3-ink text-white">
          <Smartphone size={22} strokeWidth={1.8} />
        </span>
        <span className="text-[14px] leading-[1.45] text-v3-muted">
          {installed
            ? "Ouvrez MonInvit depuis son icône, sur votre écran d'accueil."
            : oneTap
              ? "Votre téléphone peut installer MonInvit directement, sans passer par un magasin d'applications."
              : "Choisissez votre téléphone, puis suivez les trois étapes."}
        </span>
      </div>

      <div className="mt-4 flex gap-2" role="radiogroup" aria-label="Votre téléphone">
        <Chip active={platform === "android"} onClick={() => setPlatform("android")}>
          Android
        </Chip>
        <Chip active={platform === "iphone"} onClick={() => setPlatform("iphone")}>
          iPhone
        </Chip>
      </div>

      {!oneTap && !installed && (
        <ol className="mt-4 flex flex-col gap-2.5 lg:grid lg:grid-cols-3 lg:gap-4">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="flex items-start gap-3.5 rounded-[22px] border border-v3-border bg-white p-4 lg:flex-col lg:p-5"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-pilule bg-v3-ink text-[15px] font-bold text-white">
                {i + 1}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex items-center gap-2">
                  <b className="text-[15.5px]">{step.title}</b>
                  <span className="text-v3-muted" aria-hidden="true">
                    {step.icon}
                  </span>
                </span>
                <span className="mt-0.5 text-[14px] leading-[1.45] text-v3-muted">
                  {step.description}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-4">
        <Notice>
          Vos invités n'ont rien à installer. MonInvit a besoin d'une connexion pour afficher vos
          réponses à jour.
        </Notice>
      </div>

      <div className="mt-6 lg:max-w-sm">
        {installed ? (
          <Notice tone="success" title="C'est fait">
            MonInvit est maintenant sur votre écran d'accueil.
          </Notice>
        ) : oneTap ? (
          <button type="button" onClick={() => void promptInstall()} className={primaryButton}>
            <Download size={18} strokeWidth={2.2} />
            Installer
          </button>
        ) : (
          <button type="button" onClick={() => setInstalled(true)} className={primaryButton}>
            <Check size={18} strokeWidth={2.2} />
            J'ai installé l'application
          </button>
        )}
      </div>
    </AccountPage>
  );
}
