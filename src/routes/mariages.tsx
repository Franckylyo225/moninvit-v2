import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Users, CalendarDays, BookOpen, Music, Share2, ArrowRight } from "lucide-react";
import {
  SiteHeader,
  SiteFooter,
  MobileStickyCta,
} from "@/components/site/SiteChrome";

export const Route = createFileRoute("/mariages")({
  head: () => ({
    meta: [
      { title: "Invitation de mariage en ligne — MonInvit" },
      {
        name: "description",
        content:
          "Créez le faire-part de votre mariage en 10 minutes. Dot, civil, bénédiction, réception : vos invités répondent en un geste sur WhatsApp.",
      },
      { property: "og:title", content: "Invitation de mariage en ligne — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://moninvit.com/mariages" }],
  }),
  component: MariagesPage,
});

function MariagesPage() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-encre-900">
      <SiteHeader />
      <main id="main">
        {/* Hero */}
        <section
          className="overflow-hidden text-white"
          style={{ background: "radial-gradient(70% 50% at 50% 90%, rgba(232,32,80,.35), transparent 70%), #161012" }}
        >
          <div className="mx-auto max-w-6xl px-4 pb-0 pt-10 lg:flex lg:items-center lg:gap-12 lg:px-5 lg:pt-16">
            <div className="max-w-xl lg:flex-1">
              <h1 className="font-site text-[38px] font-extrabold uppercase leading-[1.05] tracking-tight sm:text-[56px]">
                Le faire-part de votre mariage, en une seule page.
              </h1>
              <p className="mt-4 text-[16px] leading-relaxed text-white/70">
                Dot, civil, bénédiction, réception : vos invités trouvent tout sur une seule page, confirment en un geste et vous suivez en direct.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/signup"
                  className="flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 px-7 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600"
                >
                  Créer mon invitation
                </Link>
                <Link
                  to="/tarifs"
                  className="flex h-[52px] items-center justify-center rounded-pilule border border-white/30 px-7 text-[15.5px] font-bold text-white transition hover:border-white/50"
                >
                  Voir les thèmes
                </Link>
              </div>
            </div>
            <div className="relative mx-auto mt-8 h-[380px] w-full max-w-md lg:mt-0 lg:flex-1">
              {/* Phone mockup placeholder */}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="px-4 py-14 lg:px-5">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center sm:flex-row sm:justify-center sm:gap-16">
            <StatItem icon={Heart} value="100" label="invités en Standard, illimités en Premium" />
            <StatItem icon={CalendarDays} value="12 mois" label="en ligne en Premium, pour garder les souvenirs" />
          </div>
        </section>

        {/* Themes */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-6xl text-center">
            <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Des thèmes pensés pour les mariages
            </h2>
            <p className="mt-2 text-[15px] text-encre-500">
              Wax, élégance, nature, moderne… Chaque thème s'adapte à vos couleurs et à votre histoire.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {["Wax Doré", "Élégance", "Bouquet", "Nature"].map((theme) => (
                <div key={theme} className="flex aspect-[3/4] flex-col items-center justify-center rounded-carte border border-encre-100 bg-rose-poudre">
                  <span className="text-[14px] font-bold text-encre-700">{theme}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Tout votre mariage au même endroit
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Share2, title: "Toutes vos cérémonies", text: "Dot, civil, bénédiction, réception. Chaque cérémonie a sa date, son lieu, son programme." },
                { icon: Users, title: "Vos invités répondent en un geste", text: "Qui vient, à quelles cérémonies, avec combien de personnes. Tout dans votre tableau de bord." },
                { icon: BookOpen, title: "Un livre d'or rien qu'à vous", text: "Vos invités écrivent depuis l'invitation. Vous seuls les lisez, dans un espace privé." },
                { icon: Music, title: "Une entrée en musique", text: "Votre invitation s'ouvre en musique, avec des particules flottantes. Une vraie entrée en matière." },
              ].map((f) => (
                <div key={f.title} className="rounded-carte border border-encre-100 bg-white p-6">
                  <f.icon className="size-6 text-framboise-500" strokeWidth={1.75} />
                  <h3 className="mt-3 text-[18px] font-bold">{f.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-encre-500">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing preview */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Deux formules, un seul paiement
            </h2>
            <p className="mt-2 text-[15px] text-encre-500">
              Vous créez gratuitement, vous payez au moment de publier. Wave, Orange Money ou carte.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <PricingPreview tier="Standard" price="19 500 F" features={["100 invités", "15 thèmes", "3 semaines en ligne"]} />
              <PricingPreview tier="Premium" price="29 500 F" features={["Invités illimités", "30 thèmes", "12 mois en ligne", "Livre d'or"]} premium />
            </div>
            <Link to="/tarifs" className="mt-6 inline-flex items-center gap-1 text-[14px] font-bold text-framboise-600 hover:underline">
              Comparer en détail <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* Proxy payment */}
        <section className="px-4 pb-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl overflow-hidden rounded-[28px] bg-rose-poudre p-6 sm:flex sm:items-center sm:gap-8 sm:p-8">
            <div className="flex-1">
              <h3 className="font-site text-[22px] font-extrabold tracking-tight">
                Un proche veut vous offrir l'invitation ?
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#4A3F42]">
                Envoyez-lui le lien de paiement sur WhatsApp. Il règle, vous publiez.
              </p>
            </div>
            <Link
              to="/bienvenue"
              className="mt-4 flex h-11 items-center justify-center rounded-pilule bg-framboise-500 px-5 text-[14px] font-extrabold text-white sm:mt-0"
            >
              Commencer
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-4 pb-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Questions fréquentes
            </h2>
            <div className="mt-6 flex flex-col">
              {MARIAGE_FAQS.map((f) => (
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
              Votre invitation peut être prête ce soir
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] text-white/60">
              Personnalisez votre page sans engagement. Payez au moment de publier.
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

function StatItem({ icon: Icon, value, label }: { icon: typeof Heart; value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex items-center gap-3">
        <span className="grid size-[34px] place-items-center rounded-full bg-framboise-500 text-white">
          <Icon className="size-[17px]" strokeWidth={2} />
        </span>
        <span className="font-site text-[40px] font-extrabold leading-none">{value}</span>
      </div>
      <span className="max-w-[220px] text-[15px] text-encre-500">{label}</span>
    </div>
  );
}

function PricingPreview({ tier, price, features, premium = false }: { tier: string; price: string; features: string[]; premium?: boolean }) {
  return (
    <div className={`rounded-carte border p-5 text-left ${premium ? "border-champagne-500" : "border-encre-100"}`}>
      <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">{tier}</span>
      <div className="mt-1 font-site text-[32px] font-extrabold tracking-tight">{price}</div>
      <ul className="mt-3 space-y-2">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2 text-[14px] text-encre-700">
            <span className="size-1.5 shrink-0 rounded-full bg-encre-500" />
            {f}
          </li>
        ))}
      </ul>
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
          <svg className={`size-4 text-encre-700 transition-transform ${open ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
        </span>
      </button>
      {open && <p className="pb-5 pr-12 text-[15px] leading-relaxed text-encre-500">{a}</p>}
    </div>
  );
}

const MARIAGE_FAQS = [
  { q: "Comment mes invités reçoivent-ils l'invitation ?", a: "Vous partagez le lien de votre page sur WhatsApp. Vos invités l'ouvrent, lisent l'invitation et confirment leur présence. Pas de compte à créer, pas d'application à installer." },
  { q: "Combien ça coûte ?", a: "Vous créez gratuitement. Vous payez une seule fois au moment de publier : 19 500 F en Standard ou 29 500 F en Premium. Wave, Orange Money ou carte." },
  { q: "Que se passe-t-il si j'ai plus de 100 invités ?", a: "Au-delà de 100 invités en Standard, les nouvelles réponses ne sont plus enregistrées. Passez en Premium pour débloquer les invités en illimité." },
  { q: "Le livre d'or est-il visible par les invités ?", a: "Le livre d'or est privé : seuls vous et votre partenaire pouvez le lire. Vos invités écrivent depuis l'invitation mais ne voient pas les messages des autres." },
  { q: "Puis-je organiser un programme en plusieurs temps ?", a: "Oui. Dot, civil, bénédiction, réception : chaque cérémonie a sa date, son lieu et son horaire. Vos invités choisissent les cérémonies auxquelles ils viennent." },
];
