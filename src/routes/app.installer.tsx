import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Smartphone, Share, MoreVertical, PlusSquare, Download, Check } from "lucide-react";

export const Route = createFileRoute("/app/installer")({
  head: () => ({
    meta: [{ title: "Installer MonInvit — MonInvit.com" }, { name: "robots", content: "noindex" }],
  }),
  component: InstallerPage,
});

type Platform = "android" | "iphone";

const STEPS: Record<Platform, Array<{ icon: React.ReactNode; title: string; description: string }>> = {
  android: [
    {
      icon: <MoreVertical size={20} strokeWidth={2} />,
      title: "Ouvrez le menu",
      description: "Appuyez sur les 3 points ⋮ en haut à droite de Chrome.",
    },
    {
      icon: <Download size={20} strokeWidth={2} />,
      title: "« Installer l'application »",
      description: "Cherchez l'option dans le menu et appuyez dessus.",
    },
    {
      icon: <Check size={20} strokeWidth={2} />,
      title: "Confirmez",
      description: "Appuyez « Installer ». L'icône MonInvit apparaît sur votre écran d'accueil.",
    },
  ],
  iphone: [
    {
      icon: <Share size={20} strokeWidth={2} />,
      title: "Appuyez sur Partager",
      description: "Appuyez sur l'icône ↗ en bas de Safari (le carré avec la flèche).",
    },
    {
      icon: <PlusSquare size={20} strokeWidth={2} />,
      title: "« Sur l'écran d'accueil »",
      description: "Faites défiler et appuyez sur « Sur l'écran d'accueil ».",
    },
    {
      icon: <Check size={20} strokeWidth={2} />,
      title: "Ajoutez",
      description: "Appuyez « Ajouter ». L'icône MonInvit apparaît sur votre écran d'accueil.",
    },
  ],
};

function InstallerPage() {
  const [platform, setPlatform] = useState<Platform>("android");
  const [installed, setInstalled] = useState(false);

  const steps = STEPS[platform];

  return (
    <div className="min-h-dvh bg-greige font-ui text-encre-900">
      <header className="sticky top-0 z-30 border-b border-encre-100 bg-greige/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-md items-center gap-3 px-4">
          <Link to="/app/profile" className="flex items-center gap-1.5 text-[13px] text-encre-500 transition hover:text-encre-900">
            <ArrowLeft size={16} strokeWidth={1.75} />
            Profil
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pb-10 pt-6">
        {/* Hero */}
        <div className="flex flex-col items-center text-center">
          <div className="grid size-16 place-items-center rounded-feuille bg-framboise-500/10">
            <Smartphone className="size-8 text-framboise-500" strokeWidth={1.75} />
          </div>
          <h1 className="mt-4 font-titre text-[24px] font-semibold">Installer MonInvit</h1>
          <p className="mt-2 max-w-xs text-[14px] text-encre-500">
            Ajoutez MonInvit à votre écran d'accueil pour un accès rapide, comme une vraie application.
          </p>
        </div>

        {/* Platform toggle */}
        <div className="mt-6 flex gap-2 rounded-bouton bg-white p-1 ring-1 ring-encre-100">
          {(["android", "iphone"] as Platform[]).map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={`flex-1 rounded-champ py-2.5 text-[14px] font-bold transition ${platform === p ? "bg-framboise-500 text-white shadow-sm" : "text-encre-500 hover:bg-encre-50"}`}
            >
              {p === "android" ? "Android" : "iPhone"}
            </button>
          ))}
        </div>

        {/* Steps */}
        <div className="mt-6 space-y-4">
          {steps.map((step, i) => (
            <div key={i} className="flex items-start gap-4 rounded-carte bg-white p-4 ring-1 ring-encre-100">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-framboise-500/10 text-framboise-500">
                <span className="font-titre text-[16px] font-semibold">{i + 1}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-encre-500">{step.icon}</span>
                  <h3 className="text-[14px] font-bold">{step.title}</h3>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-encre-500">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Info note */}
        <p className="mt-4 rounded-champ bg-champagne-500/10 px-4 py-3 text-[12px] text-champagne-700">
          L'application fonctionne hors connexion pour consulter vos listes d'invités. Les nouvelles réponses se synchronisent dès que vous êtes en ligne.
        </p>

        {/* CTA */}
        <div className="mt-6 flex gap-3">
          {installed ? (
            <div className="flex h-[48px] flex-1 items-center justify-center gap-2 rounded-bouton bg-green-600 text-[15px] font-extrabold text-white">
              <Check size={18} />
              Installé !
            </div>
          ) : (
            <>
              <button
                onClick={() => setInstalled(true)}
                className="h-[48px] flex-1 rounded-bouton bg-framboise-500 text-[15px] font-extrabold text-white transition hover:bg-framboise-600"
              >
                J'ai installé
              </button>
              <Link
                to="/app/profile"
                className="flex h-[48px] flex-1 items-center justify-center rounded-bouton border border-encre-200 bg-white text-[15px] font-bold transition hover:bg-encre-50"
              >
                Plus tard
              </Link>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
