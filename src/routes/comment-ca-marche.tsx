import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Clock, MessageCircle, ChevronDown } from "lucide-react";
import {
  SiteHeader,
  SiteFooter,
  MobileStickyCta,
} from "@/components/site/SiteChrome";

export const Route = createFileRoute("/comment-ca-marche")({
  head: () => ({
    meta: [
      { title: "Comment ça marche — MonInvit" },
      {
        name: "description",
        content:
          "De l'idée au jour J, en 4 étapes. Une dizaine de minutes pour créer votre invitation, un seul lien pour vos invités.",
      },
      { property: "og:title", content: "Comment ça marche — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://moninvit.com/comment-ca-marche" }],
  }),
  component: CommentCaMarche,
});

const STEPS = [
  {
    num: 1,
    title: "Choisissez votre événement",
    text: "Mariage, anniversaire, baptême, entreprise. Puis le thème qui vous ressemble, parmi une collection pensée pour chaque occasion.",
    details: ["Créez votre brouillon gratuitement", "Choisissez parmi plus de 30 thèmes", "Aperçu en temps réel"],
  },
  {
    num: 2,
    title: "Personnalisez votre page",
    text: "Ajoutez vos noms, la date, les lieux, le programme, vos photos et vos couleurs. Le résultat s'affiche en direct.",
    details: ["Photos, couleurs et polices à votre goût", "Programme en plusieurs temps", "Prévisualisation instantanée"],
  },
  {
    num: 3,
    title: "Publiez en Standard ou Premium",
    text: "Un seul paiement, par Wave, Orange Money ou carte. Votre page est en ligne en quelques secondes.",
    details: ["Pas d'abonnement, pas de frais cachés", "Standard ou Premium, vous choisissez au dernier moment", "Paiement sécurisé par Paystack"],
  },
  {
    num: 4,
    title: "Partagez et suivez les réponses",
    text: "Envoyez le lien sur WhatsApp. Chaque réponse arrive dans votre tableau de bord, en temps réel.",
    details: ["Message WhatsApp prêt à l'envoi", "Suivi des réponses en direct", "Relances en un geste"],
  },
];

const FAQ = [
  { q: "Faut-il installer une application ?", a: "Non. MonInvit fonctionne dans le navigateur de votre téléphone. Pas d'installation, pas de compte pour vos invités." },
  { q: "Puis-je modifier ma page après la publication ?", a: "Oui. Votre page reste modifiable après la publication : textes, photos, programme, couleurs. Les modifications sont visibles immédiatement." },
  { q: "Comment mes invités répondent-ils ?", a: "Ils ouvrent le lien, lisent l'invitation, confirment en un geste. Pas de compte à créer, pas de formulaire long." },
  { q: "Combien de messages puis-je envoyer ?", a: "Autant que nécessaire. Le lien est unique et partageable sans limite sur WhatsApp, SMS, e-mail ou tout autre canal." },
  { q: "Peut-on répondre sur un QR code ?", a: "Oui. En Premium, vous pouvez imprimer un QR code qui mène directement à votre page d'invitation." },
];

function CommentCaMarche() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-encre-900">
      <SiteHeader />
      <main id="main">
        {/* Hero */}
        <section className="border-b border-encre-100 bg-gradient-to-b from-rose-poudre to-white">
          <div className="mx-auto max-w-4xl px-4 pb-10 pt-10 sm:pb-14 sm:pt-14 lg:px-5">
            <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-framboise-700">
              Comment ça marche
            </p>
            <h1 className="mt-3 font-site text-[36px] font-extrabold uppercase leading-[1.06] tracking-tight sm:text-[48px]">
              De l'idée au jour J, en 4 étapes.
            </h1>
            <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-encre-500">
              Une dizaine de minutes pour créer votre invitation, un seul lien pour tous vos invités. Vous ne payez qu'à la publication.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/bienvenue"
                className="flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 px-7 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600"
              >
                Commencer maintenant
              </Link>
              <Link
                to="/tarifs"
                className="flex h-[52px] items-center justify-center rounded-pilule border border-encre-100 px-7 text-[15.5px] font-bold text-encre-900 transition hover:bg-encre-100/60"
              >
                Voir les tarifs
              </Link>
            </div>
          </div>
        </section>

        {/* Steps */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <div className="flex flex-col gap-6">
              {STEPS.map((step) => (
                <div key={step.num} className="rounded-[26px] bg-rose-poudre px-5 pb-0 pt-6 overflow-hidden">
                  <span className="flex items-center gap-2.5 font-marque text-[11.5px] font-bold uppercase tracking-[0.08em] text-framboise-700">
                    <span className="grid size-[38px] place-items-center rounded-full bg-framboise-500 font-site text-base font-extrabold tracking-normal text-white">
                      {step.num}
                    </span>
                    Étape {step.num}
                  </span>
                  <h2 className="mt-3 font-site text-[24px] font-extrabold leading-[1.15] tracking-tight sm:text-[28px]">
                    {step.title}
                  </h2>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#4A3F42]">{step.text}</p>
                  <ul className="mt-4 space-y-2">
                    {step.details.map((d) => (
                      <li key={d} className="flex items-center gap-2 text-[14px] text-encre-700">
                        <span className="size-1.5 shrink-0 rounded-full bg-framboise-500" />
                        {d}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 h-[200px] lg:h-[240px]">
                    {/* Phone screen placeholder */}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="px-4 py-14 lg:px-5">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center sm:flex-row sm:justify-center sm:gap-16">
            <StatItem icon={Clock} value="10 min" label="pour créer et publier votre page" />
            <StatItem icon={MessageCircle} value="1 lien" label="à envoyer sur WhatsApp" />
          </div>
        </section>

        {/* What guests do */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Et pour vos invités ?
            </h2>
            <p className="mt-2 text-center text-[15px] text-encre-500">
              Pas de compte, pas d'application, pas de mot de passe. Juste un lien.
            </p>
            <div className="mt-8 flex flex-col gap-3">
              {[
                { step: "Ils ouvrent le lien", text: "Depuis WhatsApp, SMS ou e-mail." },
                { step: "Ils répondent", text: "Qui vient, combien de personnes, à quelles cérémonies." },
                { step: "Ils vous écrivent", text: "Un mot dans le livre d'or (Premium)." },
              ].map((s, i) => (
                <div key={i} className="flex items-start gap-4 rounded-carte border border-encre-100 bg-white p-5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-framboise-500 text-[13px] font-extrabold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-[16px] font-bold">{s.step}</h3>
                    <p className="mt-1 text-[14px] text-encre-500">{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-4 pb-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Questions fréquentes
            </h2>
            <div className="mt-6 flex flex-col">
              {FAQ.map((f) => (
                <FaqItem key={f.q} q={f.q} a={f.a} />
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 pb-10 lg:px-5">
          <div
            className="mx-auto max-w-3xl overflow-hidden rounded-[32px] px-6 py-14 text-center text-white"
            style={{ background: "radial-gradient(60% 60% at 50% 100%, rgba(232,32,80,.4), transparent 70%), #161012" }}
          >
            <h2 className="mx-auto max-w-md font-site text-[28px] font-extrabold leading-[1.1] tracking-tight sm:text-[36px]">
              Prête à envoyer votre invitation ?
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] text-white/60">
              Votre page prête en 10 minutes. Gratuit jusqu'à la publication.
            </p>
            <Link
              to="/signup"
              className="mt-6 inline-flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 px-7 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600"
            >
              Créer mon invitation
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
      <MobileStickyCta />
    </div>
  );
}

function StatItem({ icon: Icon, value, label }: { icon: typeof Clock; value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex items-center gap-3">
        <span className="grid size-[34px] place-items-center rounded-full bg-framboise-500 text-white">
          <Icon className="size-[17px]" strokeWidth={2} />
        </span>
        <span className="font-site text-[40px] font-extrabold leading-none">{value}</span>
      </div>
      <span className="max-w-[200px] text-[15px] text-encre-500">{label}</span>
    </div>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-encre-100">
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between gap-4 py-5 text-left">
        <span className="text-[16px] font-bold leading-snug text-encre-900">{q}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-encre-100">
          <ChevronDown className={`size-4 text-encre-700 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      {open && <p className="pb-5 pr-12 text-[15px] leading-relaxed text-encre-500">{a}</p>}
    </div>
  );
}
