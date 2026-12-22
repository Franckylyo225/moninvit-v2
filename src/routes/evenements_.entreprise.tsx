import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Building2,
  Users,
  CalendarDays,
  Palette,
  Share2,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import {
  SiteHeader,
  SiteFooter,
  MobileStickyCta,
} from "@/components/site/SiteChrome";

export const Route = createFileRoute("/evenements_/entreprise")({
  head: () => ({
    meta: [
      { title: "Invitation d'événement d'entreprise — MonInvit" },
      {
        name: "description",
        content:
          "Séminaire, lancement, gala, team-building : créez une page d'invitation professionnelle à votre marque. Partagez sur WhatsApp, suivez les inscriptions.",
      },
      { property: "og:title", content: "Invitation d'événement d'entreprise — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://moninvit.com/evenements/entreprise" }],
  }),
  component: EntreprisePage,
});

const FORMATS = [
  { title: "Séminaire", text: "Programme, intervenants, lieu : une page complète pour vos collaborateurs." },
  { title: "Lancement de produit", text: "Présentez votre événement avec votre identité visuelle. Suivi des inscriptions en temps réel." },
  { title: "Gala et soirée", text: "Dress code, programme, accès : vos invités ont toutes les informations en un lien." },
  { title: "Team-building", text: "Lieu, horaire, consignes pratiques. Vos équipes confirment en un geste." },
  { title: "Conférence", text: "Agenda, speakers, sessions parallèles. Une page claire et professionnelle." },
  { title: "Inauguration", text: "Boutique, bureau, restaurant : invitez vos contacts et suivez les confirmations." },
];

const FEATURES = [
  { icon: Palette, title: "Votre marque, vos couleurs", text: "Importez votre logo, choisissez votre couleur de marque. Le texte reste lisible, le contraste est vérifié automatiquement." },
  { icon: CalendarDays, title: "Un agenda structuré", text: "Sessions, pauses, intervenants : chaque moment a sa place. Vos invités savent exactement à quoi s'attendre." },
  { icon: Users, title: "Suivi des inscriptions", text: "Qui vient, combien de personnes, à quelles sessions. Tout dans votre tableau de bord, en temps réel." },
  { icon: Share2, title: "Un seul lien à partager", text: "Envoyez le lien par e-mail, WhatsApp ou QR code. Pas d'application à installer pour vos invités." },
];

const FAQ = [
  { q: "Puis-je utiliser mon logo et mes couleurs ?", a: "Oui. Importez votre logo et choisissez votre couleur de marque. MonInvit ajuste automatiquement le contraste pour que le texte reste lisible." },
  { q: "Comment gérer un événement avec plusieurs sessions ?", a: "Créez un agenda avec autant de sessions que nécessaire : horaire, lieu, intervenant. Vos invités choisissent les sessions auxquelles ils participent." },
  { q: "Combien ça coûte ?", a: "Vous créez gratuitement. Vous payez une seule fois au moment de publier : 4 500 F en Standard ou 7 500 F en Premium. Wave, Orange Money ou carte." },
  { q: "Puis-je exporter la liste des inscrits ?", a: "Oui. En Premium, exportez la liste complète de vos inscrits au format Excel, avec les sessions choisies par chacun." },
  { q: "Mes invités doivent-ils créer un compte ?", a: "Non. Vos invités ouvrent le lien, lisent l'invitation et confirment leur présence. Pas de compte, pas d'application." },
];

function EntreprisePage() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-encre-900">
      <SiteHeader />
      <main id="main">
        {/* Hero */}
        <section
          className="overflow-hidden text-white"
          style={{ background: "radial-gradient(70% 50% at 30% 90%, rgba(58,110,165,.35), transparent 70%), #161012" }}
        >
          <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 lg:flex lg:items-center lg:gap-12 lg:px-5 lg:pt-16">
            <div className="max-w-xl lg:flex-1">
              <span className="inline-flex items-center gap-2 rounded-pilule bg-white/10 px-3 py-1 text-[12px] font-bold text-white/80">
                <Building2 className="size-3.5" /> Événement d'entreprise
              </span>
              <h1 className="mt-4 font-site text-[38px] font-extrabold uppercase leading-[1.05] tracking-tight sm:text-[52px]">
                Vos événements pro, en une page.
              </h1>
              <p className="mt-4 text-[16px] leading-relaxed text-white/70">
                Séminaire, lancement, gala, team-building : créez une page d'invitation professionnelle à votre marque. Partagez-la en un lien, suivez les inscriptions en direct.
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
                  Voir les tarifs
                </Link>
              </div>
            </div>
            <div className="relative mx-auto mt-8 h-[380px] w-full max-w-md lg:mt-0 lg:flex-1">
              {/* Phone mockup placeholder */}
            </div>
          </div>
        </section>

        {/* Formats */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Quel type d'événement organisez-vous ?
            </h2>
            <p className="mt-2 text-center text-[15px] text-encre-500">
              MonInvit s'adapte à chaque format professionnel.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {FORMATS.map((f) => (
                <div key={f.title} className="rounded-carte border border-encre-100 bg-white p-5">
                  <h3 className="text-[16px] font-bold">{f.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-encre-500">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Conçu pour le monde professionnel
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {FEATURES.map((f) => (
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
              Grille B : tous les événements hors mariage
            </h2>
            <p className="mt-2 text-[15px] text-encre-500">
              Un seul paiement, pas d'abonnement.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-carte border border-encre-100 p-5 text-left">
                <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">Standard</span>
                <div className="mt-1 font-site text-[32px] font-extrabold tracking-tight">4 500 F</div>
                <ul className="mt-3 space-y-2">
                  {["100 invités", "15 thèmes", "3 semaines en ligne"].map((f) => (
                    <li key={f} className="flex items-center gap-2 text-[14px] text-encre-700">
                      <span className="size-1.5 shrink-0 rounded-full bg-encre-500" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-carte border border-champagne-500 p-5 text-left">
                <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">Premium</span>
                <div className="mt-1 font-site text-[32px] font-extrabold tracking-tight">7 500 F</div>
                <ul className="mt-3 space-y-2">
                  {["Invités illimités", "30 thèmes", "12 mois en ligne", "Logo et couleurs de marque", "Export Excel"].map((f) => (
                    <li key={f} className="flex items-center gap-2 text-[14px] text-encre-700">
                      <span className="size-1.5 shrink-0 rounded-full bg-encre-500" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <Link to="/tarifs" className="mt-6 inline-flex items-center gap-1 text-[14px] font-bold text-framboise-600 hover:underline">
              Comparer en détail <ArrowRight className="size-4" />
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
            style={{ background: "radial-gradient(60% 60% at 50% 100%, rgba(58,110,165,.3), transparent 70%), #161012" }}
          >
            <h2 className="mx-auto max-w-md font-site text-[28px] font-extrabold leading-[1.1] tracking-tight sm:text-[36px]">
              Votre prochain événement mérite mieux qu'un e-mail
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] text-white/60">
              Créez votre page sans engagement. Payez au moment de publier.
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
