import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  CalendarDays,
  Clock,
  MessageCircle,
  Users,
  Heart,
  Share2,
  BookOpen,
  Music,
  ChevronDown,
  Check,
  ArrowRight,
} from "lucide-react";
import {
  SiteHeader,
  SiteFooter,
  MobileStickyCta,
} from "@/components/site/SiteChrome";

const OG_IMAGE_URL = "https://moninvit.com/media/og-image-v3.jpg";

const HOME_FAQS: { q: string; a: string }[] = [
  {
    q: "Qu'est-ce que MonInvit ?",
    a: "MonInvit est un service qui vous permet de créer une page d'invitation en ligne pour vos événements (mariage, anniversaire, baptême, entreprise...), de la partager sur WhatsApp et de suivre les réponses de vos invités en direct.",
  },
  {
    q: "Combien coûte une invitation ?",
    a: "Vous créez gratuitement. Vous ne payez qu'une seule fois, au moment de publier votre page, par Wave, Orange Money ou carte. Les tarifs commencent à 3 900 F selon le type d'événement.",
  },
  {
    q: "Comment mes invités répondent-ils ?",
    a: "Vos invités ouvrent le lien que vous leur envoyez sur WhatsApp, lisent votre invitation et confirment leur présence en un geste. Pas de compte à créer, pas d'application à télécharger.",
  },
  {
    q: "Puis-je payer avec Orange Money ?",
    a: "Oui. Le paiement est sécurisé par Paystack. Vous pouvez payer par Wave, Orange Money ou carte bancaire (Visa, Mastercard).",
  },
  {
    q: "Combien de temps ma page reste en ligne ?",
    a: "En Standard, votre page reste visible 3 semaines après l'événement. En Premium, elle reste en ligne 12 mois, le temps de partager les photos et de relire le livre d'or.",
  },
  {
    q: "Que contient l'offre Premium ?",
    a: "L'offre Premium comprend les invités en illimité, le livre d'or privé, la page d'ouverture et musique, les couleurs personnalisées, l'import de liste, les statistiques détaillées, et 12 mois en ligne.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MonInvit — Créez votre invitation en ligne en 10 minutes" },
      {
        name: "description",
        content:
          "Créez une invitation en ligne pour vos mariages, anniversaires, baptêmes et événements d'entreprise. Partagez-la sur WhatsApp, suivez les réponses en direct.",
      },
      { property: "og:title", content: "MonInvit — Créez votre invitation en ligne en 10 minutes" },
      {
        property: "og:description",
        content: "Créez une invitation en ligne pour vos événements. Partagez-la sur WhatsApp, suivez les réponses en direct.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://moninvit.com/" },
      { property: "og:image", content: OG_IMAGE_URL },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "MonInvit — Créez votre invitation en ligne en 10 minutes" },
      { name: "twitter:image", content: OG_IMAGE_URL },
    ],
    links: [{ rel: "canonical", href: "https://moninvit.com/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "MonInvit",
          url: "https://moninvit.com",
          inLanguage: "fr",
          description: "Invitations en ligne pour mariages et événements — RSVP en direct, partage WhatsApp.",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: HOME_FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-encre-900">
      <SiteHeader />
      <main id="main">
        <Hero />
        <PressBand />
        <InvitationSection />
        <StatsRow />
        <HowItWorks />
        <EverythingInOnePlace />
        <EntrepriseBanner />
        <TestimonialSection />
        <GuideCard />
        <PremiumCard />
        <BlogSection />
        <FaqSection />
        <PaymentLogos />
        <FinalCta />
      </main>
      <SiteFooter />
      <MobileStickyCta />
    </div>
  );
}

/* ─── Hero ─── */

function Hero() {
  return (
    <section
      className="relative overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(80% 45% at 70% 78%, rgba(232,32,80,.45), rgba(232,32,80,0) 70%), radial-gradient(50% 30% at 100% 100%, rgba(198,161,91,.3), rgba(198,161,91,0) 70%), #161012",
      }}
    >
      <div className="mx-auto max-w-6xl px-4 pb-0 pt-9 lg:flex lg:items-center lg:gap-12 lg:px-5 lg:pt-16">
        <div className="max-w-xl lg:flex-1">
          <h1 className="font-site text-[42px] font-extrabold uppercase leading-[1.03] tracking-tight sm:text-[64px] lg:text-[66px]">
            Invitez. Suivez. Célébrez. Une seule page.
          </h1>
          <p className="mt-5 text-[16px] leading-relaxed text-white/70">
            L'invitation en ligne de vos mariages, anniversaires, baptêmes et événements d'entreprise, partagée sur WhatsApp.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/signup"
              className="flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 px-7 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600"
            >
              Créer mon invitation
            </Link>
            <span className="text-center text-[13px] text-white/50 sm:text-left">
              Dès 3 900 F, payé à la publication
            </span>
          </div>
        </div>

        {/* Phone mockups placeholder */}
        <div className="relative mx-auto mt-8 h-[380px] w-full max-w-md lg:mt-0 lg:h-[440px] lg:flex-1">
          <PhoneMockup
            className="absolute bottom-0 left-[14%] lg:left-[10%]"
            bg="#FBF8F8"
            content={<DashboardScreen />}
          />
          <PhoneMockup
            className="absolute bottom-0 left-[48%] lg:left-[40%]"
            bg="#F6EFE3"
            content={<InvitationScreen />}
            taller
          />
        </div>
      </div>
    </section>
  );
}

function PhoneMockup({
  className = "",
  bg,
  content,
  taller = false,
}: {
  className?: string;
  bg: string;
  content: React.ReactNode;
  taller?: boolean;
}) {
  return (
    <div
      className={`w-[220px] rounded-t-[38px] bg-[#1A1416] p-2 pt-2 shadow-[0_18px_40px_rgba(32,26,28,.25)] ${className}`}
      style={{ height: taller ? "360px" : "320px" }}
    >
      <div className="absolute left-1/2 top-[17px] z-10 h-[19px] w-[72px] -translate-x-1/2 rounded-full bg-[#1A1416]" />
      <div className="h-full overflow-hidden rounded-t-[30px]" style={{ background: bg }}>
        {content}
      </div>
    </div>
  );
}

function DashboardScreen() {
  return (
    <div className="px-3 pt-14">
      <div className="text-[8px] font-extrabold uppercase tracking-widest text-encre-500">Dans 53 jours</div>
      <div className="mt-1 font-titre text-base font-semibold">Aya & Konan</div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {[["Invités", "212"], ["Viennent", "124"], ["Attente", "70"]].map(([label, val]) => (
          <div key={label} className="rounded-lg border border-encre-100 bg-white p-1.5">
            <div className="text-[7px] text-encre-500">{label}</div>
            <div className="font-titre text-[15px] font-semibold">{val}</div>
          </div>
        ))}
      </div>
      <div className="mt-2 rounded-lg border border-encre-100 bg-white p-2">
        <svg viewBox="0 0 200 50" className="h-[40px] w-full" aria-hidden="true">
          <path d="M0 48 L25 38 L50 30 L75 25 L100 20 L125 16 L150 12 L175 8 L200 4" fill="none" stroke="#3A6EA5" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
      <div className="mt-2 flex h-[30px] items-center justify-center rounded-lg bg-framboise-500 text-[10px] font-extrabold text-white">
        Relancer sur WhatsApp
      </div>
    </div>
  );
}

function InvitationScreen() {
  return (
    <div className="flex flex-col items-center px-3 pt-10 text-center text-[#3B2A1E]">
      <div className="h-[9px] w-full" style={{ background: "repeating-linear-gradient(90deg,#3B2A1E 0 8px,#B08A3E 8px 14px,#7A2B2B 14px 20px,#B08A3E 20px 26px)" }} />
      <div className="mt-8 text-[7px] uppercase tracking-[0.24em] text-[#7A5A22]">Le mariage de</div>
      <div className="mt-1.5 font-[Marcellus,serif] text-[32px] leading-[34px]">
        Aya<br />&amp; Konan
      </div>
      <div className="mt-2 font-[Cormorant_Garamond,serif] text-[13px] font-semibold">
        Samedi 12 décembre 2026
      </div>
      <div className="mt-3 h-[96px] w-[160px] rounded-lg bg-[#D9CBB4]" />
      <div className="mt-3 flex h-7 items-center rounded-full bg-[#3B2A1E] px-3 text-[9.5px] font-extrabold text-[#F6EFE3]">
        Je confirme ma présence
      </div>
    </div>
  );
}

/* ─── Press band ─── */

function PressBand() {
  return (
    <div className="flex h-[72px] items-center gap-8 overflow-hidden bg-[#201A1C] px-4 text-[16px] font-extrabold text-white/40 whitespace-nowrap">
      <span className="font-site text-white/60">AfrikMag</span>
      <span>[Média partenaire]</span>
      <span>[Média partenaire]</span>
      <span>[Média partenaire]</span>
    </div>
  );
}

/* ─── "Une invitation qui donne le ton" ─── */

function InvitationSection() {
  return (
    <section className="px-4 py-[72px] lg:px-5">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          title="Une invitation qui donne le ton"
          subtitle="Créez votre page en quelques minutes, partagez-la sur WhatsApp et suivez les réponses en direct."
        />
        <div className="mt-7 grid gap-3 lg:grid-cols-2">
          <FeatureCard
            title="Une page à votre image"
            text="Choisissez un thème fait pour votre événement, ajoutez vos photos, votre programme et vos couleurs."
            cta="Créer mon invitation"
            ctaLink="/signup"
            secondaryCta="Voir les thèmes"
            secondaryLink="/evenements"
          />
          <FeatureCard
            title="Vos invités répondent en un geste"
            text="Chaque réponse arrive dans votre espace : qui vient, avec combien de personnes, à quelle cérémonie."
            cta="Commencer"
            ctaLink="/signup"
            secondaryCta="En savoir plus"
            secondaryLink="/comment-ca-marche"
          />
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  title,
  text,
  cta,
  ctaLink,
  secondaryCta,
  secondaryLink,
}: {
  title: string;
  text: string;
  cta: string;
  ctaLink: string;
  secondaryCta: string;
  secondaryLink: string;
}) {
  return (
    <div className="flex flex-col rounded-[28px] bg-rose-poudre px-5 pb-0 pt-7 lg:px-7">
      <h3 className="font-site text-[27px] font-extrabold leading-[1.12] tracking-tight lg:text-[30px]">
        {title}
      </h3>
      <p className="mt-3 text-[15px] leading-relaxed text-[#4A3F42]">{text}</p>
      <div className="mt-5 flex flex-col gap-2">
        <Link
          to={ctaLink}
          className="flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600"
        >
          {cta}
        </Link>
        <Link
          to={secondaryLink}
          className="flex h-[52px] items-center justify-center rounded-pilule bg-framboise-100 text-[15.5px] font-extrabold text-framboise-700 transition hover:bg-framboise-100/70"
        >
          {secondaryCta}
        </Link>
      </div>
      <div className="mt-6 h-[280px] lg:h-[330px]">
        {/* Phone visual placeholder */}
      </div>
    </div>
  );
}

/* ─── Stats row ─── */

function StatsRow() {
  return (
    <section className="px-4 py-14 lg:px-5">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center sm:flex-row sm:justify-center sm:gap-16">
        <StatItem icon={CalendarDays} iconBg="bg-framboise-500" value="7" label="familles d'événements, du mariage à l'hommage" />
        <StatItem icon={Clock} iconBg="bg-champagne-500" value="10 min" label="pour créer et publier votre page" />
        <StatItem icon={MessageCircle} iconBg="bg-encre-900" value="1 lien" label="à partager sur WhatsApp, pour tous vos invités" />
      </div>
    </section>
  );
}

function StatItem({
  icon: Icon,
  iconBg,
  value,
  label,
}: {
  icon: typeof CalendarDays;
  iconBg: string;
  value: string;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex items-center gap-3">
        <span className={`grid size-[34px] place-items-center rounded-full text-white ${iconBg}`}>
          <Icon className="size-[17px]" strokeWidth={2} />
        </span>
        <span className="font-site text-[40px] font-extrabold leading-none">{value}</span>
      </div>
      <span className="max-w-[200px] text-[15px] text-encre-500">{label}</span>
    </div>
  );
}

/* ─── Comment ça marche ─── */

function HowItWorks() {
  const steps = [
    {
      num: 1,
      title: "Choisissez votre événement",
      text: "Mariage, anniversaire, baptême, entreprise… puis le thème qui vous ressemble.",
    },
    {
      num: 2,
      title: "Personnalisez votre page",
      text: "Noms, date, lieux, programme, photos et couleurs. Le rendu s'affiche en direct.",
    },
    {
      num: 3,
      title: "Publiez en Standard ou Premium",
      text: "Un seul paiement, par Wave, Orange Money ou carte. Votre page est en ligne aussitôt.",
    },
    {
      num: 4,
      title: "Partagez et suivez les réponses",
      text: "Envoyez le lien sur WhatsApp. Chaque réponse arrive dans votre espace, en direct.",
    },
  ];

  return (
    <section className="px-4 py-[72px] lg:px-5">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          title="Comment ça marche"
          subtitle="Quatre étapes, une dizaine de minutes. Vous ne payez qu'au moment de publier."
        />
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.num} className="flex flex-col gap-2 rounded-[26px] bg-rose-poudre px-5 pb-0 pt-6 overflow-hidden">
              <span className="flex items-center gap-2.5 font-marque text-[11.5px] font-bold uppercase tracking-[0.08em] text-framboise-700">
                <span className="grid size-[38px] place-items-center rounded-full bg-framboise-500 font-site text-base font-extrabold tracking-normal text-white">
                  {s.num}
                </span>
                Étape {s.num}
              </span>
              <h3 className="font-site text-[24px] font-extrabold leading-[1.15] tracking-tight">
                {s.title}
              </h3>
              <p className="text-[15px] leading-relaxed text-[#4A3F42]">{s.text}</p>
              <div className="mt-3 h-[214px]">
                {/* Phone screen placeholder */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Tout votre événement au même endroit ─── */

function EverythingInOnePlace() {
  const features = [
    {
      title: "Partagez sur WhatsApp",
      text: "En un clic belle reprise, un message prêt à l'envoi. Vos invités l'ouvrent, répondent, vous suivez.",
      cta: "En savoir plus",
      link: "/comment-ca-marche",
    },
    {
      title: "Gérez vos invités",
      text: "Suivez votre liste, triez par réponse et relancez ceux qui n'ont pas confirmé, en un geste sur WhatsApp.",
      cta: "En savoir plus",
      link: "/comment-ca-marche",
    },
    {
      title: "Un programme en plusieurs temps",
      text: "Dot, civil, bénédiction, réception : chaque événement à son heure, son lieu. Vos invités choisissent.",
      cta: "En savoir plus",
      link: "/comment-ca-marche",
    },
    {
      title: "Un livre d'or pour garder les mots",
      text: "Vos invités écrivent depuis l'invitation. Vous seuls les lisez, dans un espace privé et durable.",
      cta: "Découvrir Premium",
      link: "/tarifs",
      premium: true,
    },
  ];

  return (
    <section className="px-4 py-[72px] lg:px-5">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          title="Tout votre événement au même endroit"
          subtitle="Vos invités trouvent WhatsApp, ouvrent la page, répondent. MonInvit vous accompagne jusqu'au jour J."
        />
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} className="flex flex-col rounded-[28px] bg-rose-poudre px-5 pb-0 pt-7">
              <h3 className="font-site text-[22px] font-extrabold leading-[1.15] tracking-tight lg:text-[24px]">
                {f.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#4A3F42]">{f.text}</p>
              <div className="mt-4 flex gap-2">
                <Link
                  to={f.link}
                  className={`flex h-11 items-center justify-center rounded-pilule px-5 text-[14px] font-extrabold transition ${
                    f.premium
                      ? "bg-champagne-100 text-champagne-800 hover:bg-champagne-100/70"
                      : "bg-framboise-100 text-framboise-700 hover:bg-framboise-100/70"
                  }`}
                >
                  {f.cta}
                </Link>
              </div>
              <div className="mt-5 h-[260px]">
                {/* Phone visual placeholder */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Bandeau entreprise ─── */

function EntrepriseBanner() {
  return (
    <section className="px-4 lg:px-5">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-nuit px-6 py-14 text-center text-white lg:py-20">
        <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-white/50">
          MonInvit
        </span>
        <h2 className="mx-auto mt-3 max-w-md font-site text-[30px] font-extrabold leading-[1.1] tracking-tight sm:text-[36px]">
          MonInvit pour les événements d'entreprise
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-white/60">
          Séminaires, lancements, galas, team-buildings, inaugurations, fêtes de fin d'année. Une page à votre marque, partagée en un lien.
        </p>
        <Link
          to="/evenements"
          className="mt-7 inline-flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 px-7 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600"
        >
          Découvrir l'offre entreprise
        </Link>
      </div>
    </section>
  );
}

/* ─── Témoignages ─── */

function TestimonialSection() {
  return (
    <section className="px-4 py-[72px] lg:px-5">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          title="Ils ont célébré avec MonInvit"
          subtitle="Les avis des organisatrices et de leurs invités, après le jour J."
        />
        <div className="mt-7 flex gap-4 overflow-x-auto pb-4 scrollbar-none">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex min-h-[210px] w-[250px] shrink-0 flex-col gap-2.5 rounded-[22px] bg-encre-100/50 p-5">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, j) => (
                  <svg key={j} width="18" height="18" viewBox="0 0 24 24" className="text-encre-100" fill="currentColor">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" />
                  </svg>
                ))}
              </div>
              <div className="flex-1" />
              <div className="text-[13px] text-encre-500">[Emplacement réservé]</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Guide card ─── */

function GuideCard() {
  return (
    <section className="px-4 lg:px-5">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-nuit px-6 py-12 text-white lg:flex lg:items-center lg:gap-12 lg:px-12 lg:py-16">
        <div className="flex-1">
          <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-framboise-500">
            Le guide MonInvit
          </span>
          <h2 className="mt-3 font-site text-[28px] font-extrabold leading-[1.12] tracking-tight sm:text-[32px]">
            Le guide de l'organisatrice
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-white/60">
            Votre page est prête, mais il vous reste des choses à régler. Le guide rassemble tout ce qu'il faut savoir pour organiser sereinement.
          </p>
          <Link
            to="/guide"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-pilule bg-framboise-500 px-5 text-[14px] font-extrabold text-white transition hover:bg-framboise-600"
          >
            Ouvrir le guide <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 h-[200px] lg:mt-0 lg:w-[300px]">
          {/* Guide visual placeholder */}
        </div>
      </div>
    </section>
  );
}

/* ─── Premium card ─── */

function PremiumCard() {
  return (
    <section className="px-4 py-10 lg:px-5">
      <div
        className="mx-auto max-w-6xl overflow-hidden rounded-[32px] px-6 py-12 text-white lg:flex lg:items-center lg:gap-12 lg:px-12 lg:py-16"
        style={{ background: "linear-gradient(135deg, #1E1518 0%, #2A1F22 100%)" }}
      >
        <div className="flex-1">
          <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-champagne-500">
            Premium
          </span>
          <h2 className="mt-3 font-site text-[28px] font-extrabold leading-[1.12] tracking-tight sm:text-[32px]">
            Passez en Premium : votre page devient un événement
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-white/60">
            Invités illimités, livre d'or, 12 mois en ligne et toutes les couleurs. Dès 6 900 F de plus que le Standard. Un seul paiement, au moment de publier.
          </p>
          <Link
            to="/tarifs"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-pilule border border-champagne-500/40 px-5 text-[14px] font-bold text-champagne-500 transition hover:bg-champagne-500/10"
          >
            Voir les offres <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 h-[200px] lg:mt-0 lg:w-[300px]">
          {/* Premium visual placeholder */}
        </div>
      </div>
    </section>
  );
}

/* ─── Blog ─── */

function BlogSection() {
  return (
    <section className="px-4 py-[72px] lg:px-5">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-baseline justify-between">
          <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">Le blog MonInvit</h2>
          <Link to="/blog" className="text-[14px] font-bold text-framboise-600 hover:underline">
            Tous les articles
          </Link>
        </div>
        <div className="mt-6 flex gap-4 overflow-x-auto pb-4 scrollbar-none">
          {[
            "Faire-part de mariage : les mentions à ne pas oublier",
            "Préparez la liste d'invités d'un baptême en une soirée",
            "Séminaire : réussir l'accueil de vos participants",
            "Relancez vos invités sur WhatsApp sans les froisser",
          ].map((title) => (
            <div key={title} className="flex w-[262px] shrink-0 flex-col gap-2.5">
              <div className="flex h-[160px] items-center justify-center rounded-[18px] bg-rose-poudre">
                <Heart className="size-8 text-framboise-500/30" />
              </div>
              <span className="text-[14px] font-bold leading-snug text-encre-900">{title}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── FAQ ─── */

function FaqSection() {
  return (
    <section className="px-4 py-[72px] lg:px-5">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
          Questions fréquentes
        </h2>
        <div className="mt-6 flex flex-col">
          {HOME_FAQS.map((faq) => (
            <FaqItem key={faq.q} q={faq.q} a={faq.a} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-encre-100">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span className="text-[16px] font-bold leading-snug text-encre-900">{q}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-encre-100">
          <ChevronDown className={`size-4 text-encre-700 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      {open && (
        <p className="pb-5 pr-12 text-[15px] leading-relaxed text-encre-500">{a}</p>
      )}
    </div>
  );
}

/* ─── Paiement sécurisé ─── */

function PaymentLogos() {
  return (
    <div className="border-t border-encre-100 px-4 py-10 text-center">
      <span className="text-[13px] font-bold text-encre-500">Paiement sécurisé</span>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-6 text-[14px] text-encre-500">
        <span>Paystack</span>
        <span>Wave</span>
        <span>Orange Money</span>
        <span>Visa</span>
        <span>Mastercard</span>
      </div>
    </div>
  );
}

/* ─── CTA final ─── */

function FinalCta() {
  return (
    <section className="px-4 pb-10 lg:px-5">
      <div
        className="mx-auto max-w-6xl overflow-hidden rounded-[32px] px-6 py-14 text-center text-white lg:py-20"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 100%, rgba(232,32,80,.4), rgba(232,32,80,0) 70%), #161012",
        }}
      >
        <h2 className="mx-auto max-w-lg font-site text-[30px] font-extrabold leading-[1.1] tracking-tight sm:text-[40px]">
          Créez d'abord, payez à la publication
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-white/60">
          Personnalisez votre page sans engagement. Vous choisissez Standard ou Premium au dernier moment.
        </p>
        <Link
          to="/signup"
          className="mt-7 inline-flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 px-8 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600"
        >
          Créer mon invitation
        </Link>
      </div>
    </section>
  );
}

/* ─── Shared ─── */

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mx-auto max-w-xl text-center">
      <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">{title}</h2>
      <p className="mt-2 text-[15.5px] leading-relaxed text-encre-500">{subtitle}</p>
    </div>
  );
}
