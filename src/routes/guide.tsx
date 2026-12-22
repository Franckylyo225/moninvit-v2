import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, ArrowRight, BookOpen, Clock, Heart } from "lucide-react";
import {
  SiteHeader,
  SiteFooter,
  MobileStickyCta,
} from "@/components/site/SiteChrome";

const GUIDE_SECTIONS = [
  {
    category: "Organiser son mariage",
    articles: [
      { title: "Le calendrier de mariage, de J-6 mois au jour J", time: "12 min" },
      { title: "La liste d'invités : combien, qui, comment", time: "8 min" },
      { title: "Budget de mariage : les postes qu'on oublie", time: "10 min" },
    ],
  },
  {
    category: "Réussir un anniversaire",
    articles: [
      { title: "1 an, 18 ans, 40 ans : adapter l'invitation à l'âge", time: "6 min" },
      { title: "La surprise sans fuite : checklist", time: "5 min" },
    ],
  },
  {
    category: "Un événement sans faute",
    articles: [
      { title: "Séminaire d'entreprise : réussir l'accueil", time: "7 min" },
      { title: "Inauguration : les 5 erreurs à éviter", time: "6 min" },
    ],
  },
];

const TOP_GUIDES = [
  "Faire-part de mariage : les mentions à ne pas oublier",
  "Budget de mariage : les postes qu'on oublie souvent",
  "Combien d'invités prévoir vraiment ?",
  "Relancez vos invités sur WhatsApp sans les froisser",
];

export const Route = createFileRoute("/guide")({
  head: () => ({
    meta: [
      { title: "Le guide de l'organisatrice — MonInvit" },
      {
        name: "description",
        content:
          "Calendrier, budget, checklist, déroulé de la journée : tout ce qu'il faut savoir pour organiser un événement serein.",
      },
      { property: "og:title", content: "Le guide de l'organisatrice — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://moninvit.com/guide" }],
  }),
  component: GuidePage,
});

function GuidePage() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-encre-900">
      <SiteHeader />
      <main id="main">
        {/* Hero */}
        <section className="border-b border-encre-100 bg-gradient-to-b from-rose-poudre to-white">
          <div className="mx-auto max-w-4xl px-4 pb-10 pt-10 sm:pb-14 sm:pt-14 lg:px-5">
            <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-framboise-700">
              Guide MonInvit
            </p>
            <h1 className="mt-3 font-site text-[36px] font-extrabold uppercase leading-[1.06] tracking-tight sm:text-[48px]">
              Le guide de l'organisatrice.
            </h1>
            <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-encre-500">
              Calendrier, budget, checklist, déroulé de la journée : tout ce qu'il faut savoir pour organiser sereinement, prêt au moment où vous en avez besoin.
            </p>
            <Link
              to="/bienvenue"
              className="mt-6 inline-flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 px-7 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600"
            >
              Commencer
            </Link>
          </div>
        </section>

        {/* Sections by category */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Par où commencer ?
            </h2>
            <p className="mt-2 text-[15px] text-encre-500">
              Trois parcours complets, dans l'ordre où vous en avez besoin.
            </p>
            <div className="mt-8 flex flex-col gap-10">
              {GUIDE_SECTIONS.map((section) => (
                <div key={section.category}>
                  <h3 className="font-site text-[22px] font-extrabold tracking-tight">{section.category}</h3>
                  <div className="mt-4 flex flex-col gap-2">
                    {section.articles.map((article) => (
                      <div
                        key={article.title}
                        className="flex items-center gap-4 rounded-carte border border-encre-100 bg-white px-4 py-4 transition hover:border-framboise-500/30"
                      >
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-rose-poudre">
                          <BookOpen className="size-4 text-framboise-700" />
                        </span>
                        <span className="flex-1 text-[15px] font-bold leading-snug text-encre-900">
                          {article.title}
                        </span>
                        <span className="flex items-center gap-1 text-[12px] text-encre-500">
                          <Clock className="size-3" /> {article.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Top guides */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-baseline justify-between">
              <h2 className="font-site text-[22px] font-extrabold tracking-tight sm:text-[28px]">
                Les guides les plus lus
              </h2>
              <span className="text-[14px] font-bold text-framboise-600">Tous les guides</span>
            </div>
            <div className="mt-6 flex gap-4 overflow-x-auto pb-4 scrollbar-none">
              {TOP_GUIDES.map((title) => (
                <div key={title} className="flex w-[250px] shrink-0 flex-col gap-2.5">
                  <div className="flex h-[140px] items-center justify-center rounded-[18px] bg-rose-poudre">
                    <Heart className="size-6 text-framboise-500/30" />
                  </div>
                  <span className="text-[14px] font-bold leading-snug text-encre-900">{title}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Checklist CTA */}
        <section className="px-4 pb-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl overflow-hidden rounded-[28px] bg-nuit p-6 text-white sm:flex sm:items-center sm:gap-8 sm:p-8">
            <div className="flex-1">
              <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-framboise-500">
                Checklist gratuite
              </span>
              <h3 className="mt-2 font-site text-[22px] font-extrabold tracking-tight sm:text-[26px]">
                La checklist du mariage, de J-6 mois au jour J
              </h3>
              <p className="mt-2 text-[14px] text-white/60">
                Dot, mairie, église, réception : ce qu'il faut réserver, envoyer et vérifier, mois par mois.
              </p>
            </div>
            <Link
              to="/signup"
              className="mt-4 flex h-11 items-center justify-center rounded-pilule bg-framboise-500 px-5 text-[14px] font-extrabold text-white sm:mt-0"
            >
              Accéder à la checklist
            </Link>
          </div>
        </section>

        {/* Messages templates */}
        <section className="px-4 pb-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-site text-[22px] font-extrabold tracking-tight sm:text-[28px]">
              Messages prêts à envoyer
            </h2>
            <p className="mt-2 text-[15px] text-encre-500">
              Copiez, adaptez, envoyez sur WhatsApp.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {["L'invitation", "La relance", "Le rappel"].map((label) => (
                <div key={label} className="rounded-carte border border-encre-100 bg-white p-5">
                  <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">{label}</span>
                  <p className="mt-2 text-[14px] italic leading-relaxed text-encre-500">
                    [Exemple de message à copier]
                  </p>
                  <button type="button" className="mt-3 text-[13px] font-bold text-framboise-600 hover:underline">
                    Copier le message
                  </button>
                </div>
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
              Passez de la théorie à l'invitation
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] text-white/60">
              Votre page prête en 10 minutes, payée au moment de publier.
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
