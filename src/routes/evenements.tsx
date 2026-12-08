import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  CalendarDays,
  MessageCircle,
  Cake,
  Baby,
  Building2,
  Scissors,
  Heart,
  Sparkles,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import {
  SiteHeader,
  SiteFooter,
  MobileStickyCta,
} from "@/components/site/SiteChrome";

const FAMILIES = [
  { icon: Heart, label: "Mariage", slug: "mariage", text: "Dot, civil, bénédiction, réception : un programme complet, partagé en un lien." },
  { icon: Building2, label: "Événement d'entreprise", slug: "entreprise", text: "Séminaire, lancement, gala, team-building. Une page à votre marque, partagée en un lien." },
  { icon: Cake, label: "Anniversaire", slug: "anniversaire", text: "Un anniversaire, une page, un lien. Vos invités confirment en un geste." },
  { icon: Baby, label: "Baptême", slug: "bapteme", text: "Cérémonie, réception, photos : tout sur une seule page partagée sur WhatsApp." },
  { icon: Scissors, label: "Inauguration", slug: "inauguration", text: "Boutique, bureau, restaurant : invitez vos contacts et suivez les confirmations." },
  { icon: Heart, label: "Hommage et funérailles", slug: "hommage", text: "Une page sobre et digne pour informer, recueillir les mots et organiser la cérémonie." },
  { icon: Sparkles, label: "Autres célébrations", slug: "autres", text: "Fiançailles, remise de diplôme, pot de départ, fête de quartier… Toute occasion mérite sa page." },
];

export const Route = createFileRoute("/evenements")({
  head: () => ({
    meta: [
      { title: "Invitations pour tous vos événements — MonInvit" },
      {
        name: "description",
        content:
          "Anniversaire, baptême, entreprise, inauguration, hommage : créez une invitation en ligne adaptée à chaque occasion. Partagez sur WhatsApp.",
      },
      { property: "og:title", content: "Invitations pour tous vos événements — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://moninvit.com/evenements" }],
  }),
  component: EvenementsPage,
});

function EvenementsPage() {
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
              <h1 className="font-site text-[38px] font-extrabold uppercase leading-[1.05] tracking-tight sm:text-[52px]">
                Une invitation pour chaque moment.
              </h1>
              <p className="mt-4 text-[16px] leading-relaxed text-white/70">
                Anniversaire, baptême, entreprise, gala, inauguration, hommage. Créez votre page, partagez-la sur WhatsApp, suivez les réponses.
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

        {/* Event families */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Choisissez votre événement
            </h2>
            <p className="mt-2 text-center text-[15px] text-encre-500">
              MonInvit s'adapte à chaque occasion. Sections, thèmes et tarifs sont pensés par famille.
            </p>
            <div className="mt-8 flex flex-col gap-3">
              {FAMILIES.map((f) => (
                <FamilyRow key={f.slug} family={f} />
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="px-4 py-14 lg:px-5">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center sm:flex-row sm:justify-center sm:gap-16">
            <StatItem value="7" label="familles d'événements" />
            <StatItem value="60+" label="thèmes disponibles" />
            <StatItem value="1 lien" label="partagé sur WhatsApp" />
          </div>
        </section>

        {/* Each family has its sections */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Chaque famille a ses sections
            </h2>
            <p className="mt-2 text-center text-[15px] text-encre-500">
              Les sections disponibles s'adaptent à votre type d'événement. Votre page est pertinente dès le départ.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: "Entreprise : votre marque, votre agenda", text: "Logo, programme détaillé, intervenant. Une page professionnelle partagée en un lien." },
                { title: "Anniversaire : le compte à rebours de Nadia", text: "Photos, programme, dress code. Vos invités confirment et laissent un message." },
                { title: "Baptême : douceur et lumière", text: "Cérémonie, réception. Une page sobre et chaleureuse pour accueillir le nouveau-né." },
                { title: "Hommage : sobre et digne", text: "Informations pratiques, cérémonie, recueil des mots. Avec la discrétion qui s'impose." },
                { title: "Inauguration : marquez le coup", text: "Boutique, bureau, restaurant. Invitez vos contacts et suivez les confirmations en direct." },
                { title: "Autres célébrations : votre moment", text: "Fiançailles, remise de diplôme, pot de départ. Chaque occasion mérite sa page." },
              ].map((f) => (
                <div key={f.title} className="rounded-carte border border-encre-100 bg-white p-5">
                  <h3 className="text-[16px] font-bold">{f.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-encre-500">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing grids */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Deux grilles de prix, c'est tout
            </h2>
            <p className="mt-2 text-[15px] text-encre-500">
              Le tarif dépend de la famille d'événement. Pas de surprise.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <PriceGridCard
                title="Grille A"
                subtitle="Mariage et entreprise"
                standard="9 900 F"
                premium="14 900 F"
              />
              <PriceGridCard
                title="Grille B"
                subtitle="Anniversaire, baptême, inauguration, hommage, autres"
                standard="3 900 F"
                premium="6 900 F"
              />
            </div>
            <Link to="/tarifs" className="mt-6 inline-flex items-center gap-1 text-[14px] font-bold text-framboise-600 hover:underline">
              Comparer les formules <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 pb-10 lg:px-5">
          <div
            className="mx-auto max-w-3xl overflow-hidden rounded-[32px] px-6 py-14 text-center text-white"
            style={{ background: "radial-gradient(60% 60% at 50% 100%, rgba(58,110,165,.3), transparent 70%), #161012" }}
          >
            <h2 className="mx-auto max-w-md font-site text-[28px] font-extrabold leading-[1.1] tracking-tight sm:text-[36px]">
              Quel que soit le moment, invitez en beauté
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] text-white/60">
              Créez votre page sans engagement. Choisissez Standard ou Premium au moment de publier.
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

function FamilyRow({ family }: { family: typeof FAMILIES[number] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-encre-100">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-4 py-5 text-left"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-framboise-100">
          <family.icon className="size-5 text-framboise-700" strokeWidth={1.75} />
        </span>
        <span className="flex-1">
          <span className="text-[16px] font-bold text-encre-900">{family.label}</span>
        </span>
        <ChevronDown className={`size-4 text-encre-500 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <p className="pb-5 pl-14 pr-8 text-[15px] leading-relaxed text-encre-500">{family.text}</p>
      )}
    </div>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-site text-[40px] font-extrabold leading-none">{value}</span>
      <span className="text-[15px] text-encre-500">{label}</span>
    </div>
  );
}

function PriceGridCard({ title, subtitle, standard, premium }: { title: string; subtitle: string; standard: string; premium: string }) {
  return (
    <div className="rounded-carte border border-encre-100 p-5 text-left">
      <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">{title}</span>
      <p className="mt-1 text-[13px] text-encre-500">{subtitle}</p>
      <div className="mt-4 flex items-baseline gap-6">
        <div>
          <div className="font-site text-[28px] font-extrabold tracking-tight">{standard}</div>
          <div className="text-[12px] text-encre-500">Standard</div>
        </div>
        <div>
          <div className="font-site text-[28px] font-extrabold tracking-tight">{premium}</div>
          <div className="text-[12px] text-encre-500">Premium</div>
        </div>
      </div>
    </div>
  );
}
