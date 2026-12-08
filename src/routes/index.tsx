import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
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
    a: "Vous créez gratuitement. Vous ne payez qu'une seule fois, au moment de publier votre page, par Wave, Orange Money ou carte. Les tarifs commencent à 3 900 F selon le type d'événement.",
  },
  {
    q: "Comment mes invités répondent-ils ?",
    a: "Vos invités ouvrent le lien que vous leur envoyez sur WhatsApp, lisent votre invitation et confirment leur présence en un geste. Pas de compte à créer, pas d'application à télécharger.",
  },
  {
    q: "Puis-je payer avec Wave ou Orange Money ?",
    a: "Oui. Le paiement est sécurisé par Paystack. Vous pouvez payer par Wave, Orange Money ou carte bancaire (Visa, Mastercard).",
  },
  {
    q: "Combien de temps ma page reste-t-elle en ligne ?",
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

/* ═══════════════════════════════════════════════════════════════════════════ */

function Landing() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-white font-[Nunito_Sans,sans-serif] text-encre-900">
      <SiteHeader light />
      <main id="main">
        <Hero />
        <TimerSection />
        <UseCaseCarousel />
        <InvitationSection />
        <StatsRow />
        <HowItWorks />
        <EverythingSection />
        <EntrepriseBanner />
        <TestimonialSection />
        <GuideCard />
        <PremiumCard />
        <BlogSection />
        <FaqSection />
        <PaymentLogos />
      </main>
      <SiteFooter />
      <MobileStickyCta />
    </div>
  );
}

/* ─── SVG icons used inline ─── */

function HeartSvg({ size = 24, fill = "#E82050" }: { size?: number; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} aria-hidden="true">
      <path d="M12 21 4.7 14C3 12.4 2 10.6 2 8.6 2 5.5 4.4 3 7.4 3c1.8 0 3.4.9 4.6 2.3C13.2 3.9 14.8 3 16.6 3 19.6 3 22 5.5 22 8.6c0 2-1 3.8-2.7 5.4z" />
    </svg>
  );
}

function CheckSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function WhatsAppSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5z" />
    </svg>
  );
}

function UserSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5" />
    </svg>
  );
}

function PlaySvg() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4v16l13-8z" />
    </svg>
  );
}

function GreenCheck() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1F8A55" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/* ─── Floating notification chip ─── */

function FloatingChip({
  className = "",
  animClass,
  icon,
  title,
  sub,
}: {
  className?: string;
  animClass: string;
  icon: React.ReactNode;
  title: string;
  sub: string;
}) {
  return (
    <div className={`absolute z-[6] flex items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2 text-[13px] leading-4 text-encre-900 shadow-[0_14px_34px_rgba(32,26,28,.14)] whitespace-nowrap ${animClass} ${className}`}>
      <span className="flex size-[34px] flex-none items-center justify-center rounded-[11px]">{icon}</span>
      <span>
        <b className="block font-extrabold">{title}</b>
        {sub}
      </span>
    </div>
  );
}

/* ─── Phone mockup ─── */

function PhoneMockup({
  children,
  bg = "#FBF8F8",
  className = "",
  style,
}: {
  children: React.ReactNode;
  bg?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`absolute bottom-0 box-border rounded-t-[44px] bg-[#1A1416] p-[10px] pt-[10px] shadow-[0_30px_60px_rgba(32,26,28,.22)] lg:rounded-t-[44px] ${className}`}
      style={style}
    >
      <div className="absolute left-1/2 top-5 z-[3] h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-[#1A1416]" />
      <div className="h-full overflow-hidden rounded-t-[34px]" style={{ background: bg }}>
        {children}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* HERO                                                                       */
/* ═══════════════════════════════════════════════════════════════════════════ */

function Hero() {
  return (
    <section
      className="relative overflow-hidden text-encre-900"
      style={{
        background:
          "radial-gradient(40% 60% at 80% 45%, rgba(232,32,80,.16), rgba(232,32,80,0) 70%), radial-gradient(35% 45% at 98% 100%, rgba(198,161,91,.24), rgba(198,161,91,0) 70%), radial-gradient(32% 45% at 4% 8%, rgba(253,221,229,.95), rgba(253,221,229,0) 70%), #FFF9F5",
      }}
    >
      {/* Decorative dots */}
      <span className="absolute left-[46%] top-[12%] size-[7px] rounded-full bg-framboise-500 opacity-60" aria-hidden="true" />
      <span className="absolute left-[92%] top-[20%] size-[9px] rounded-full bg-champagne-500 opacity-60" aria-hidden="true" />
      <span className="absolute left-[58%] top-[88%] size-1.5 rounded-full bg-champagne-500 opacity-60" aria-hidden="true" />
      <span className="absolute left-[6%] top-[70%] size-2 rounded-full bg-[#F0738F] opacity-60" aria-hidden="true" />

      <div className="mx-auto flex max-w-[1228px] flex-col items-center gap-10 px-4 pb-0 pt-14 lg:flex-row lg:items-center lg:gap-10 lg:px-6 lg:pt-[70px]">
        {/* Left text column */}
        <div className="flex flex-1 flex-col gap-[18px] lg:min-w-0 lg:max-w-[520px] lg:pb-10">
          {/* Social proof avatars */}
          <div className="flex items-center gap-3 text-[13px] text-[#5A4F52] lg:text-[14px]">
            <span className="flex">
              {[
                { letter: "A", bg: "#E82050" },
                { letter: "K", bg: "#C6A15B" },
                { letter: "F", bg: "#1F8A55" },
                { letter: "M", bg: "#3E66B0" },
                { letter: "J", bg: "#8A4A6A" },
              ].map((a, i) => (
                <span
                  key={a.letter}
                  className="flex size-[28px] items-center justify-center rounded-full border-[2.5px] border-[#FFF9F5] text-[12px] font-extrabold text-white lg:size-8"
                  style={{ background: a.bg, marginLeft: i > 0 ? "-10px" : 0 }}
                >
                  {a.letter}
                </span>
              ))}
            </span>
            <span>
              <b className="text-encre-900">+175 organisateurs</b> nous font déjà confiance
            </span>
          </div>

          <h1 className="font-site text-[42px] font-extrabold uppercase leading-[1.03] tracking-tight lg:text-[66px] lg:leading-[1.02]">
            Invitez en un lien.{" "}
            <span className="text-framboise-500">Sachez enfin qui vient.</span>
          </h1>

          {/* Mobile-only badge */}
          <span className="inline-flex w-fit items-center gap-2 self-start rounded-pilule border border-[#F8D3DD] bg-white px-3.5 py-1.5 text-[13px] font-extrabold text-framboise-700 shadow-[0_6px_16px_rgba(232,32,80,.10)] lg:hidden">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            Votre page prête en moins de 10 minutes
          </span>

          <p className="max-w-[500px] text-[16px] leading-[24px] text-[#4A3F42] lg:text-[18px] lg:leading-7">
            Mariage, anniversaire, baptême ou événement d'entreprise&nbsp;: une page élégante que vous partagez sur WhatsApp. Vos invités répondent en un geste, vous suivez tout en direct.
          </p>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
            <Link
              to="/signup"
              className="flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 px-7 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600"
            >
              Créer mon invitation
            </Link>
            <a
              href="#video-pub"
              className="flex h-[52px] items-center justify-center gap-2.5 rounded-pilule border-[1.5px] border-[#E9E1E3] bg-white text-[15.5px] font-extrabold text-encre-900 transition hover:border-encre-500 lg:w-auto"
            >
              <PlaySvg />
              Voir la vidéo · 45 s
            </a>
          </div>

          <div className="flex flex-wrap gap-2 gap-y-1 text-[13px] text-[#5A4F52] lg:gap-4 lg:text-[14px]">
            <span className="flex items-center gap-1.5"><GreenCheck />Création gratuite</span>
            <span className="flex items-center gap-1.5"><GreenCheck />Dès 3&nbsp;900&nbsp;F, payé à la publication</span>
            <span className="flex items-center gap-1.5"><GreenCheck />Wave, Orange Money, carte</span>
          </div>
        </div>

        {/* Right phone visuals */}
        <div className="relative mx-auto h-[420px] w-full max-w-md self-end lg:h-[580px] lg:flex-1">
          <FloatingChip
            className="left-3 top-5 lg:-left-2.5 lg:top-[150px]"
            animClass="animate-[flt_6s_ease-in-out_infinite_.8s]"
            icon={<span className="flex size-[34px] items-center justify-center rounded-[11px] bg-[#E6F6EC] text-[#1F8A55]"><CheckSvg /></span>}
            title="Awa a confirmé"
            sub="2 pers. · il y a 2 min"
          />
          <FloatingChip
            className="right-3 top-[330px] hidden lg:flex lg:right-[-10px] lg:top-10"
            animClass="animate-[flt_5.5s_ease-in-out_infinite_1.6s]"
            icon={<span className="flex size-[34px] items-center justify-center rounded-[11px] bg-[#DCF8E4] text-[#128C4A]"><WhatsAppSvg /></span>}
            title="Envoyée sur WhatsApp"
            sub="6 groupes · 212 invités"
          />
          <FloatingChip
            className="right-3 top-[330px] lg:bottom-[60px] lg:right-2.5 lg:top-auto"
            animClass="animate-[flt_5s_ease-in-out_infinite]"
            icon={<span className="flex size-[34px] items-center justify-center rounded-[11px] bg-rose-poudre text-framboise-500"><UserSvg /></span>}
            title="124 viennent"
            sub="70 en attente"
          />

          {/* Dashboard phone */}
          <PhoneMockup
            className="left-[34%] h-[320px] w-[220px] -translate-x-1/2 lg:left-[30%] lg:h-[420px] lg:w-[256px]"
            bg="#FBF8F8"
          >
            <div className="flex justify-between px-[18px] pt-3 text-[10px] font-extrabold text-encre-900 lg:px-[22px] lg:pt-[14px] lg:text-[11px]">
              <span>12:48</span><span>●●●</span>
            </div>
            <div className="flex flex-col gap-2 px-3 pt-5 lg:gap-2.5 lg:px-4 lg:pt-[22px]">
              <div className="text-[8px] font-extrabold uppercase tracking-widest text-[#7A6D70] lg:text-[9px]">Dans 53 jours</div>
              <div className="font-titre text-base font-semibold lg:text-lg">Aya &amp; Konan</div>
              <div className="grid grid-cols-3 gap-[5px] lg:gap-1.5">
                {[["Invités", "212"], ["Viennent", "124"], ["Attente", "70"]].map(([l, v]) => (
                  <div key={l} className="rounded-[9px] border border-encre-100 bg-white p-1.5 lg:rounded-[10px] lg:p-2">
                    <div className="text-[7px] text-[#7A6D70] lg:text-[8px]">{l}</div>
                    <div className="font-titre text-[15px] font-semibold lg:text-[17px]">{v}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-[10px] border border-encre-100 bg-white p-2 lg:rounded-xl lg:p-2.5">
                <div className="text-[10px] font-extrabold lg:mb-1">Réponses reçues</div>
                <svg width="200" height="60" viewBox="0 0 200 60" className="h-[40px] w-full lg:h-[50px]" aria-hidden="true">
                  <path d="M0 58 L25 46 L50 36 L75 30 L100 25 L125 19 L150 14 L175 9 L200 5" fill="none" stroke="#3A6EA5" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <div className="flex h-[30px] items-center justify-center rounded-[10px] bg-framboise-500 text-[10px] font-extrabold text-white lg:h-[34px] lg:text-[11px]">
                Relancer sur WhatsApp
              </div>
            </div>
          </PhoneMockup>

          {/* Invitation phone */}
          <PhoneMockup
            className="left-[68%] h-[360px] w-[220px] -translate-x-1/2 lg:left-[70%] lg:h-[470px] lg:w-[256px]"
            bg="#F6EFE3"
          >
            <div className="h-[9px] lg:h-[10px]" style={{ background: "repeating-linear-gradient(90deg,#3B2A1E 0 8px,#B08A3E 8px 14px,#7A2B2B 14px 20px,#B08A3E 20px 26px)" }} />
            <div className="flex flex-col items-center pt-[34px] text-center text-[#3B2A1E] lg:pt-10">
              <div className="text-[7px] uppercase tracking-[.24em] text-[#7A5A22] lg:text-[8px]">Le mariage de</div>
              <div className="mt-1.5 font-[Marcellus,serif] text-[32px] leading-[34px] lg:text-[38px] lg:leading-10">Aya<br />&amp; Konan</div>
              <div className="mt-2 font-[Cormorant_Garamond,serif] text-[13px] font-semibold lg:text-[15px]">Samedi 12 décembre 2026</div>
              <div className="mt-3 h-[96px] w-[160px] rounded-[10px] bg-[#D9CBB4] lg:mt-4 lg:h-[120px] lg:w-[190px] lg:rounded-xl" />
              <div className="mt-3 flex h-7 items-center rounded-pilule bg-[#3B2A1E] px-3 text-[9.5px] font-extrabold text-[#F6EFE3] lg:mt-4 lg:h-8 lg:text-[10.5px]">
                Je confirme ma présence
              </div>
            </div>
          </PhoneMockup>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* TIMER SECTION                                                              */
/* ═══════════════════════════════════════════════════════════════════════════ */

function TimerSection() {
  return (
    <section className="px-4 pt-10 lg:px-6 lg:pt-14">
      <div className="mx-auto max-w-[1228px]">
        <div className="flex flex-col items-stretch gap-[18px] rounded-3xl bg-rose-poudre p-5 lg:flex-row lg:items-center lg:gap-10 lg:px-11 lg:py-[34px]">
          {/* Timer visual */}
          <div
            className="relative flex h-[150px] w-full flex-none items-center justify-center overflow-hidden rounded-2xl text-white lg:w-[200px]"
            role="img"
            aria-label="10 minutes"
            style={{
              backgroundColor: "#A3163A",
              backgroundImage:
                "linear-gradient(150deg, rgba(240,115,143,.45) 0, rgba(232,32,80,.55) 55%, rgba(163,22,58,.72) 100%), url(/media/d6b261ee1c70b3714c3121b4675f7d70.jpg)",
              backgroundSize: "cover",
              backgroundPosition: "50% 45%",
            }}
          >
            <svg width="128" height="128" viewBox="0 0 100 100" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="5" />
              <circle cx="50" cy="50" r="44" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeDasharray="276.5" strokeDashoffset="69" className="animate-[tzr_2.4s_ease-out_both]" />
            </svg>
            <span className="relative flex flex-col items-center leading-none" style={{ textShadow: "0 2px 10px rgba(0,0,0,.35)" }}>
              <b className="font-site text-[46px] font-extrabold">10</b>
              <span className="mt-0.5 text-[11px] font-extrabold tracking-[.12em]">MINUTES</span>
            </span>
          </div>

          {/* Text */}
          <div className="flex flex-1 flex-col gap-3 lg:min-w-0">
            <h2 className="font-site text-[28px] font-extrabold leading-[1.08] tracking-tight lg:text-[36px]">
              Votre invitation, prête en 10 minutes
            </h2>
            <p className="text-[15.5px] leading-[23px] text-[#4A3F42] lg:max-w-[460px] lg:text-[16.5px] lg:leading-[25px]">
              Choisissez un modèle, ajoutez vos informations et vos photos, puis partagez le lien sur WhatsApp. Pas besoin d'être graphiste&nbsp;: on s'occupe de la mise en page.
            </p>
          </div>

          {/* CTA */}
          <div className="flex flex-none flex-col items-center gap-2.5">
            <Link
              to="/signup"
              className="box-border flex min-h-[46px] w-full items-center justify-center rounded-[10px] border-[1.5px] border-encre-900 px-6 text-center text-[12.5px] font-extrabold uppercase tracking-[.1em] text-encre-900 transition hover:bg-encre-900 hover:text-white lg:w-auto lg:whitespace-nowrap"
            >
              Créer mon invitation gratuitement
            </Link>
            <span className="text-center text-[13px] text-[#5A4F52]">Vous payez seulement à la publication</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* USE CASE CAROUSEL                                                          */
/* ═══════════════════════════════════════════════════════════════════════════ */

const USE_CASES = [
  { tag: "Mariage", title: "Dites oui. On s'occupe des réponses.", desc: "Programme, lieux, compte à rebours et réponses en direct. Vos invités confirment depuis WhatsApp, vous savez enfin combien vous serez.", bg: "ucp-mariage" },
  { tag: "Dot et coutumier", title: "La dot, la mairie, l'église : un seul programme.", desc: "Plusieurs cérémonies sur plusieurs jours, chacune avec son lieu, son heure et son dress code. Fini le programme envoyé en vocal.", bg: "ucp-dot" },
  { tag: "Anniversaire", title: "Des 1 an aux 60 ans, la fête commence dès l'invitation.", desc: "Un modèle festif, la musique dès l'ouverture, une galerie photo et un livre d'or pour garder tous les messages.", bg: "ucp-anniv" },
  { tag: "Baptême", title: "Accueillez bébé avec une page aussi douce que lui.", desc: "La messe, puis le repas en famille. Les parrains, la paroisse et l'itinéraire sur la même page.", bg: "ucp-bapteme" },
  { tag: "Entreprise", title: "Séminaires et inaugurations, avec la liste prête pour l'accueil.", desc: "Votre logo et vos couleurs, l'agenda, les intervenants et une liste d'inscrits exportable pour l'équipe d'accueil.", bg: "ucp-ent" },
  { tag: "Gala et vente privée", title: "Lancement, gala, vente privée : donnez envie de venir.", desc: "Une page élégante, un nombre de places limité si besoin, et les réponses qui arrivent en temps réel.", bg: "ucp-gala" },
  { tag: "Hommage", title: "Annoncer, rassembler, se souvenir. Avec pudeur.", desc: "Avis de décès, programme des obsèques, contribution de la famille et registre de condoléances. Des modèles sobres, faits avec respect.", bg: "ucp-hommage" },
];

const UC_BG_IMAGES: Record<string, string> = {
  "ucp-mariage": "/media/c35b422493f2bf16acc637842f9307b6.jpg",
  "ucp-dot": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "ucp-anniv": "/media/e2b0906629b419dceac4ec5f3938d7d5.jpg",
  "ucp-bapteme": "/media/0c40e2aecab5c061e0d0103f72d4a443.jpg",
  "ucp-ent": "/media/eb1882cff32f0e07318d4397f56a4d0b.jpg",
  "ucp-gala": "/media/c5618927e5ec771847898ec1347f605d.jpg",
  "ucp-hommage": "/media/d2e6a8319b35329d5c86ab4288d1908c.jpg",
};

const UC_BG_POS: Record<string, string> = {
  "ucp-mariage": "50% 30%",
  "ucp-dot": "50% 25%",
  "ucp-anniv": "46% 50%",
  "ucp-bapteme": "58% 50%",
  "ucp-ent": "40% 50%",
  "ucp-gala": "50% 40%",
  "ucp-hommage": "50% 40%",
};

function UseCaseCarousel() {
  const [idx, setIdx] = useState(0);
  const [openCard, setOpenCard] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const VIS_DESKTOP = 3;
  const STEP = 322;
  const maxIdx = Math.max(0, USE_CASES.length - VIS_DESKTOP);

  return (
    <section className="pt-[72px] lg:pt-[110px]" aria-labelledby="uc-t">
      <div className="mx-auto max-w-[1228px] px-4 lg:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="flex max-w-[640px] flex-col gap-3 lg:gap-4">
            <h2 id="uc-t" className="font-site text-[34px] font-extrabold leading-[1.1] tracking-tight lg:text-[56px] lg:leading-[1.04]">
              Un événement, une page à son image.
            </h2>
            <p className="text-[15.5px] leading-[23px] text-[#5A4F52] lg:text-[17.5px] lg:leading-[27px]">
              Mariage, dot, anniversaire, baptême, entreprise ou hommage&nbsp;: chaque moment a ses modèles, son programme et ses réponses en direct.
            </p>
          </div>
          {/* Desktop nav arrows */}
          <div className="hidden gap-2.5 lg:flex">
            <button
              type="button"
              onClick={() => setIdx((v) => Math.max(0, v - 1))}
              disabled={idx <= 0}
              className="grid size-[52px] place-items-center rounded-full border-[1.5px] border-encre-100 bg-white text-encre-900 transition disabled:opacity-35"
              aria-label="Cas d'usage précédents"
            >
              <ChevronLeft className="size-[22px]" />
            </button>
            <button
              type="button"
              onClick={() => setIdx((v) => Math.min(maxIdx, v + 1))}
              disabled={idx >= maxIdx}
              className="grid size-[52px] place-items-center rounded-full border-[1.5px] border-encre-100 bg-white text-encre-900 transition disabled:opacity-35"
              aria-label="Cas d'usage suivants"
            >
              <ChevronRight className="size-[22px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Cards – mobile: horizontal scroll, desktop: translateX carousel */}
      <div className="mt-6 overflow-hidden lg:mt-10 lg:pb-[30px]" style={{ paddingLeft: "max(16px, calc((100% - 1228px) / 2 + 24px))" }}>
        <div
          ref={scrollRef}
          className="flex gap-3.5 overflow-x-auto pb-5 pr-4 lg:gap-[22px] lg:overflow-visible lg:pb-0 lg:pr-0"
          style={{
            scrollSnapType: "x mandatory",
            WebkitOverflowScrolling: "touch",
            scrollPadding: "16px",
          }}
        >
          <div
            className="flex gap-3.5 lg:gap-[22px] lg:transition-transform lg:duration-500"
            style={{ transform: `translateX(-${idx * STEP}px)` }}
          >
            {USE_CASES.map((uc, i) => {
              const isOpen = openCard === i;
              return (
                <div
                  key={uc.tag}
                  className="relative flex-none snap-start overflow-hidden rounded-[22px] text-white shadow-[0_18px_40px_rgba(32,26,28,.12)]"
                  style={{
                    width: 262,
                    height: 380,
                    backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%), url(${UC_BG_IMAGES[uc.bg]})`,
                    backgroundSize: "cover",
                    backgroundPosition: UC_BG_POS[uc.bg],
                    backgroundColor: "#2A2224",
                  }}
                >
                  <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.06) 1px, transparent 1px)", backgroundSize: "3px 3px" }} />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-[55%]" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.62), rgba(0,0,0,.25) 50%, rgba(0,0,0,0))" }} />
                  <h3 className="absolute left-6 right-6 top-[22px] z-[2] font-site text-[20px] font-extrabold leading-[25px] tracking-tight lg:text-[22px] lg:leading-[27px]" style={{ textShadow: "0 2px 12px rgba(0,0,0,.35)" }}>
                    {uc.title}
                  </h3>
                  <span className="absolute bottom-6 left-6 z-[2] rounded-pilule bg-white/20 px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[.12em] backdrop-blur-sm">
                    {uc.tag}
                  </span>

                  {isOpen && (
                    <div className="absolute inset-0 z-[3] flex flex-col justify-end gap-3.5 bg-[rgba(20,14,16,.82)] p-6 pb-[70px] backdrop-blur-sm">
                      <p className="text-[15.5px] leading-6 text-white">{uc.desc}</p>
                      <Link to="/themes" className="self-start border-b-2 border-framboise-500 pb-0.5 text-[14px] font-extrabold text-white">
                        Voir les modèles ›
                      </Link>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setOpenCard(isOpen ? -1 : i)}
                    className="absolute bottom-5 right-5 z-[4] grid size-9 place-items-center rounded-full bg-white text-encre-900 shadow-[0_6px_16px_rgba(0,0,0,.2)] transition-transform"
                    style={{ transform: `rotate(${isOpen ? 45 : 0}deg)` }}
                    aria-label={isOpen ? `Fermer : ${uc.tag}` : `En savoir plus : ${uc.tag}`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-center px-4 lg:mt-4">
        <Link
          to="/signup"
          className="flex h-[52px] w-full items-center justify-center rounded-pilule bg-framboise-500 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600 lg:w-auto lg:px-7"
        >
          Créer mon invitation
        </Link>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* "UNE INVITATION QUI DONNE LE TON"                                         */
/* ═══════════════════════════════════════════════════════════════════════════ */

function InvitationSection() {
  return (
    <section className="px-4 pt-[72px] lg:px-6 lg:pt-[110px]">
      <div className="mx-auto max-w-[1228px]">
        <SectionHeader
          title="Une invitation qui donne le ton"
          subtitle="Créez votre page en quelques minutes, partagez-la sur WhatsApp et suivez les réponses en direct."
        />
        <div className="mt-7 grid gap-3 lg:grid-cols-2 lg:gap-4">
          {/* Card 1 - Theme */}
          <div className="flex flex-col overflow-hidden rounded-[28px] bg-rose-poudre px-5 pt-7 lg:rounded-[32px] lg:px-10 lg:pt-11">
            <h3 className="font-site text-[27px] font-extrabold leading-[1.12] tracking-tight lg:text-[36px]">Une page à votre image</h3>
            <p className="mt-3 text-[15px] leading-[22px] text-[#4A3F42] lg:mt-4 lg:max-w-[480px] lg:text-[16.5px] lg:leading-[25px]">
              Choisissez un thème fait pour votre événement, ajoutez vos photos, votre programme et vos couleurs.
            </p>
            <div className="mt-5 flex flex-col gap-2 lg:mt-7 lg:flex-row lg:gap-2.5">
              <Link to="/signup" className="flex h-[52px] flex-1 items-center justify-center rounded-pilule bg-framboise-500 text-[15.5px] font-extrabold text-white lg:min-w-[180px]">Créer mon invitation</Link>
              <Link to="/themes" className="flex h-[52px] flex-1 items-center justify-center rounded-pilule bg-framboise-100 text-[15.5px] font-extrabold text-framboise-700 lg:min-w-[180px]">Voir les thèmes</Link>
            </div>
            <div className="relative mt-7 h-[330px] lg:h-[440px]">
              <div className="absolute left-1/2 top-[60px] z-[5] flex w-[300px] -translate-x-1/2 items-center gap-3 rounded-2xl bg-[rgba(32,26,28,.9)] p-2.5 text-white shadow-[0_10px_28px_rgba(32,26,28,.25)] lg:top-[92px] lg:w-[310px] lg:p-3">
                <span className="flex size-9 flex-none items-center justify-center rounded-[10px] bg-framboise-500 lg:size-10 lg:rounded-[11px]"><HeartSvg size={18} fill="#FFFFFF" /></span>
                <span className="flex flex-1 flex-col"><strong className="text-[13px] lg:text-[14px]">Thème appliqué</strong><span className="text-[12px] text-[#D9CFD1] lg:text-[12.5px]">Wax Doré, sur votre page</span></span>
                <span className="text-[11px] text-[#B9AEB1] lg:text-[11.5px]">À l'instant</span>
              </div>
              <PhoneMockup bg="#F6EFE3" className="left-1/2 h-[320px] w-[220px] -translate-x-1/2 lg:h-[390px] lg:w-[256px]">
                <div className="h-[9px] lg:h-[10px]" style={{ background: "repeating-linear-gradient(90deg,#3B2A1E 0 8px,#B08A3E 8px 14px,#7A2B2B 14px 20px,#B08A3E 20px 26px)" }} />
                <div className="flex flex-col items-center pt-[76px] text-center text-[#3B2A1E] lg:pt-[84px]">
                  <div className="font-[Marcellus,serif] text-[28px] leading-[30px] lg:text-[34px] lg:leading-9">Aya<br />&amp; Konan</div>
                  <div className="mt-2 font-[Cormorant_Garamond,serif] text-[13px] font-semibold lg:text-[14px]">Samedi 12 décembre 2026</div>
                  <div className="mt-3 h-[90px] w-[160px] rounded-[10px] bg-[#D9CBB4] lg:mt-3.5 lg:h-[110px] lg:w-[190px] lg:rounded-xl" />
                </div>
              </PhoneMockup>
            </div>
          </div>

          {/* Card 2 - Responses */}
          <div className="flex flex-col overflow-hidden rounded-[28px] bg-rose-poudre px-5 pt-7 lg:rounded-[32px] lg:px-10 lg:pt-11">
            <h3 className="font-site text-[27px] font-extrabold leading-[1.12] tracking-tight lg:text-[36px]">Vos invités répondent en un geste</h3>
            <p className="mt-3 text-[15px] leading-[22px] text-[#4A3F42] lg:mt-4 lg:max-w-[480px] lg:text-[16.5px] lg:leading-[25px]">
              Chaque réponse arrive dans votre espace&nbsp;: qui vient, avec combien de personnes, à quelle cérémonie.
            </p>
            <div className="mt-5 flex flex-col gap-2 lg:mt-7 lg:flex-row lg:gap-2.5">
              <Link to="/signup" className="flex h-[52px] flex-1 items-center justify-center rounded-pilule bg-framboise-500 text-[15.5px] font-extrabold text-white lg:min-w-[180px]">Commencer</Link>
              <Link to="/comment-ca-marche" className="flex h-[52px] flex-1 items-center justify-center rounded-pilule bg-framboise-100 text-[15.5px] font-extrabold text-framboise-700 lg:min-w-[180px]">En savoir plus</Link>
            </div>
            <div className="relative mt-7 h-[330px] lg:h-[400px]">
              <div className="absolute left-1/2 top-0 z-[5] flex w-[300px] -translate-x-1/2 items-center gap-3 rounded-2xl bg-[rgba(32,26,28,.9)] p-2.5 text-white shadow-[0_10px_28px_rgba(32,26,28,.25)] lg:w-[310px] lg:p-3">
                <span className="flex size-9 flex-none items-center justify-center rounded-[10px] bg-framboise-500 lg:size-10 lg:rounded-[11px]"><CheckSvg size={18} /></span>
                <span className="flex flex-1 flex-col"><strong className="text-[13px] lg:text-[14px]">Nouvelle réponse</strong><span className="text-[12px] text-[#D9CFD1] lg:text-[12.5px]">Mariam Bamba vient, 2 personnes</span></span>
                <span className="text-[11px] text-[#B9AEB1] lg:text-[11.5px]">À l'instant</span>
              </div>
              <PhoneMockup className="left-1/2 h-[320px] w-[220px] -translate-x-1/2 lg:h-[390px] lg:w-[256px]">
                <div className="flex justify-between px-[18px] pt-3 text-[10px] font-extrabold lg:px-[22px] lg:pt-[14px] lg:text-[11px]"><span>12:48</span><span>●●●</span></div>
                <div className="flex flex-col px-3 pt-[52px] lg:px-[14px] lg:pt-[70px]">
                  <div className="mb-1.5 font-titre text-[15px] font-semibold lg:mb-2 lg:text-[17px]">Mes invités</div>
                  {[
                    ["Bamba Mariam", "Vient · 2", true],
                    ["Kacou Hervé", "Vient · 1", true],
                    ["Yao Serge", "En attente", false],
                    ["Koné Awa", "En attente", false],
                  ].map(([name, status, green]) => (
                    <div key={name as string} className="flex items-center justify-between border-t border-encre-100 py-2 text-[10.5px] lg:py-[9px] lg:text-[11.5px]">
                      <b>{name as string}</b>
                      <span className={`rounded-pilule px-1.5 py-0.5 text-[9px] font-extrabold lg:text-[9.5px] ${green ? "bg-[#E6F4EC] text-[#1F6B45]" : "bg-encre-100 text-[#5A4F52]"}`}>
                        {status as string}
                      </span>
                    </div>
                  ))}
                </div>
              </PhoneMockup>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Stats row (mobile only in design, shown on all as it's small) ─── */

function StatsRow() {
  return (
    <section className="px-4 py-14 lg:hidden">
      <div className="flex flex-col items-center gap-8 text-center">
        {[
          { icon: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M8 2v4M16 2v4M3 10h18" /></svg>, bg: "bg-framboise-500", val: "7", label: "familles d'événements, du mariage à l'hommage" },
          { icon: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>, bg: "bg-champagne-500 text-encre-900", val: "10 min", label: "pour créer et publier votre page" },
          { icon: <WhatsAppSvg size={17} />, bg: "bg-encre-900", val: "1 lien", label: "à partager sur WhatsApp, pour tous vos invités" },
        ].map((s) => (
          <div key={s.val} className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-3">
              <span className={`grid size-[34px] place-items-center rounded-full text-white ${s.bg}`}>{s.icon}</span>
              <span className="font-site text-[40px] font-extrabold leading-none">{s.val}</span>
            </div>
            <span className="max-w-[200px] text-[15px] text-[#5A4F52]">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* COMMENT ÇA MARCHE                                                          */
/* ═══════════════════════════════════════════════════════════════════════════ */

function HowItWorks() {
  const steps = [
    { num: 1, title: "Choisissez votre événement", text: "Mariage, anniversaire, baptême, entreprise… puis le thème qui vous ressemble." },
    { num: 2, title: "Personnalisez votre page", text: "Noms, date, lieux, programme, photos et couleurs. Le rendu s'affiche en direct." },
    { num: 3, title: "Publiez en Standard ou Premium", text: "Un seul paiement, par Wave, Orange Money ou carte. Votre page est en ligne aussitôt." },
    { num: 4, title: "Partagez et suivez les réponses", text: "Envoyez le lien sur WhatsApp. Chaque réponse arrive dans votre espace, en direct." },
  ];

  return (
    <section className="px-4 pt-[72px] lg:px-6 lg:pt-[110px]" id="comment-ca-marche">
      <div className="mx-auto max-w-[1228px]">
        <SectionHeader
          title="Comment ça marche"
          subtitle="Quatre étapes, une dizaine de minutes. Vous ne payez qu'au moment de publier."
        />
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {steps.map((s) => (
            <div key={s.num} className="flex flex-col gap-2 overflow-hidden rounded-[26px] bg-rose-poudre px-5 pb-0 pt-6 lg:rounded-[28px] lg:px-6 lg:pt-7">
              <span className="flex items-center gap-2.5 font-marque text-[11.5px] font-bold uppercase tracking-[.08em] text-framboise-700">
                <span className="grid size-[38px] place-items-center rounded-full bg-framboise-500 font-site text-[16px] font-extrabold tracking-normal text-white lg:size-10 lg:text-[17px]">
                  {s.num}
                </span>
                Étape {s.num}
              </span>
              <h3 className="mt-1.5 font-site text-[24px] font-extrabold leading-[1.15] tracking-tight">{s.title}</h3>
              <p className="text-[15px] leading-[22px] text-[#4A3F42]">{s.text}</p>
              <div className="relative mt-3.5 h-[214px]">
                <MiniPhone step={s.num} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Link to="/signup" className="flex h-[52px] w-full items-center justify-center rounded-pilule bg-framboise-500 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600 lg:w-auto lg:px-7">
            Commencer maintenant
          </Link>
        </div>
      </div>
    </section>
  );
}

function MiniPhone({ step }: { step: number }) {
  return (
    <div className="absolute bottom-0 left-1/2 box-border h-[206px] w-[214px] -translate-x-1/2 rounded-t-[32px] bg-[#1A1416] p-2 pt-2 shadow-[0_16px_36px_rgba(32,26,28,.22)]">
      <div className="flex h-full flex-col gap-2 overflow-hidden rounded-t-[25px] bg-white px-3.5 pt-5">
        {step === 1 && (
          <>
            <span className="font-titre text-[14px] font-semibold">Votre événement</span>
            <div className="grid grid-cols-2 gap-1.5">
              <span className="flex h-[42px] items-center justify-center rounded-[10px] border-[1.5px] border-framboise-500 bg-framboise-100 text-[10.5px] font-extrabold text-framboise-700">Mariage</span>
              <span className="flex h-[42px] items-center justify-center rounded-[10px] border-[1.5px] border-encre-100 text-[10.5px] font-extrabold">Anniversaire</span>
              <span className="flex h-[42px] items-center justify-center rounded-[10px] border-[1.5px] border-encre-100 text-[10.5px] font-extrabold">Baptême</span>
              <span className="flex h-[42px] items-center justify-center rounded-[10px] border-[1.5px] border-encre-100 text-[10.5px] font-extrabold">Entreprise</span>
            </div>
            <div className="flex gap-1.5">
              <span className="h-10 flex-1 rounded-lg outline-2 outline-offset-1 outline-framboise-500" style={{ background: "repeating-linear-gradient(90deg,#3B2A1E 0 6px,#B08A3E 6px 10px,#7A2B2B 10px 14px,#B08A3E 14px 18px)" }} />
              <span className="h-10 flex-1 rounded-lg bg-[#E7EEF0]" />
              <span className="h-10 flex-1 rounded-lg bg-[#F3E6E9]" />
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <span className="font-titre text-[14px] font-semibold">Ma page</span>
            <span className="text-[8.5px] font-extrabold text-[#7A6D70]">Les noms</span>
            <span className="flex h-7 items-center rounded-lg border-[1.5px] border-[#E5DCDE] px-2 text-[10.5px] font-bold">Aya &amp; Konan</span>
            <span className="-mt-1 text-[8.5px] font-extrabold text-[#7A6D70]">La date</span>
            <span className="flex h-7 items-center rounded-lg border-[1.5px] border-[#E5DCDE] px-2 text-[10.5px] font-bold">Samedi 12 décembre 2026</span>
            <div className="flex gap-1.5">
              <span className="h-[38px] flex-1 rounded-lg bg-[#D9CBB4]" />
              <span className="h-[38px] flex-1 rounded-lg bg-[#E9DCC6]" />
              <span className="flex h-[38px] flex-1 items-center justify-center rounded-lg border-[1.5px] border-dashed border-[#CFC4C7] text-base text-[#7A6D70]">+</span>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <span className="font-titre text-[14px] font-semibold">Publier</span>
            <span className="flex h-9 items-center justify-between rounded-[10px] border-[1.5px] border-encre-100 px-2.5 text-[10.5px] font-extrabold">Standard<span>9&nbsp;900&nbsp;F</span></span>
            <span className="flex h-9 items-center justify-between rounded-[10px] border-[1.5px] border-champagne-500 bg-champagne-100 px-2.5 text-[10.5px] font-extrabold text-[#6B5730]">Premium<span>14&nbsp;900&nbsp;F</span></span>
            <span className="flex h-8 items-center justify-center rounded-[9px] bg-framboise-500 text-[10.5px] font-extrabold text-white">Payer 14&nbsp;900&nbsp;F</span>
            <span className="text-center text-[8.5px] text-[#7A6D70]">Wave · Orange Money · Carte</span>
          </>
        )}
        {step === 4 && (
          <>
            <span className="flex h-8 items-center justify-center gap-1.5 rounded-[9px] bg-[#25D366] text-[10.5px] font-extrabold text-encre-900">
              <WhatsAppSvg size={13} />Partager sur WhatsApp
            </span>
            <div className="flex items-baseline justify-between">
              <span className="font-titre text-xl font-semibold">124</span>
              <span className="text-[9.5px] text-[#7A6D70]">viennent sur 212</span>
            </div>
            <div className="h-1.5 rounded-pilule bg-encre-100"><div className="h-1.5 w-[58%] rounded-pilule bg-[#2E9E6B]" /></div>
            <div className="flex items-center justify-between border-t border-encre-100 pt-1.5 text-[10px]">
              <b>Bamba Mariam</b>
              <span className="rounded-pilule bg-[#E6F4EC] px-1.5 py-0.5 text-[9px] font-extrabold text-[#1F6B45]">Vient · 2</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* TOUT VOTRE ÉVÉNEMENT AU MÊME ENDROIT                                       */
/* ═══════════════════════════════════════════════════════════════════════════ */

function EverythingSection() {
  return (
    <section className="px-4 pt-[72px] lg:px-6 lg:pt-[110px]">
      <div className="mx-auto max-w-[1228px]">
        <SectionHeader
          title="Tout votre événement au même endroit"
          subtitle="Du premier message WhatsApp au livre d'or, MonInvit vous accompagne jusqu'au jour J."
        />
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:gap-4">
          {/* WhatsApp sharing */}
          <FeatureCard2
            title="Partagez sur WhatsApp"
            text="Un lien, une belle vignette, un message prêt à envoyer. Vos invités ouvrent la page sans rien installer."
            cta="Voir le partage" ctaLink="/comment-ca-marche"
            secondaryCta="En savoir plus" secondaryLink="/comment-ca-marche"
          >
            <div className="mt-7 flex h-[270px] items-end justify-center lg:h-[400px]">
              <div className="w-[290px] rounded-t-3xl bg-[#EAE4DC] p-3 pb-0 shadow-[0_18px_40px_rgba(32,26,28,.18)] lg:w-[320px] lg:rounded-t-[26px] lg:p-3.5">
                <div className="ml-auto w-[246px] rounded-[14px_4px_14px_14px] bg-white p-1 lg:w-[270px] lg:rounded-2xl">
                  <div className="flex h-[120px] flex-col items-center justify-center rounded-[11px] bg-[#F6EFE3] text-[#3B2A1E] lg:h-[140px] lg:rounded-xl">
                    <div className="text-[7px] uppercase tracking-[.24em] text-[#7A5A22]">Le mariage de</div>
                    <div className="font-[Marcellus,serif] text-2xl lg:text-[28px]">Aya &amp; Konan</div>
                  </div>
                  <div className="p-2">
                    <div className="text-[12.5px] font-extrabold lg:text-[13px]">Aya &amp; Konan vous invitent à leur mariage</div>
                    <div className="mt-0.5 text-[11.5px] text-[#5A4F52] lg:text-xs">Samedi 12 décembre 2026, Abidjan</div>
                    <div className="mt-1 text-[10.5px] text-[#7A6D70] lg:text-[11px]">moninvit.com</div>
                  </div>
                </div>
                <div className="h-10 lg:h-20" />
              </div>
            </div>
          </FeatureCard2>

          {/* Guest management */}
          <FeatureCard2
            title="Gérez vos invités"
            text="Importez votre liste, suivez les réponses et relancez ceux qui n'ont pas répondu, en quelques gestes."
            cta="Découvrir" ctaLink="/comment-ca-marche"
            secondaryCta="En savoir plus" secondaryLink="/comment-ca-marche"
          >
            <div className="relative -mr-5 mt-7 h-[280px] overflow-hidden lg:-mr-10 lg:h-[400px]">
              <div
                className="absolute bottom-[-110px] left-[60%] box-border h-[400px] w-[220px] rounded-t-[38px] bg-[#1A1416] p-2 shadow-[-20px_26px_44px_rgba(32,26,28,.25)] lg:bottom-[-120px] lg:left-[62%] lg:h-[470px] lg:w-[256px]"
                style={{ transform: "rotate(-22deg) skewX(8deg)" }}
              >
                <div className="h-full overflow-hidden rounded-t-[30px] bg-white">
                  <div className="flex justify-between px-[18px] pt-3 text-[10px] font-extrabold lg:px-[22px] lg:pt-[14px] lg:text-[11px]"><span>12:48</span><span>●●●</span></div>
                  <div className="px-3 pt-10 lg:px-[14px] lg:pt-[46px]">
                    <div className="font-titre text-[15px] font-semibold lg:text-[17px]">Mes invités</div>
                    <div className="my-2 h-[7px] rounded-pilule bg-encre-100 lg:h-2 lg:my-2.5"><div className="h-full w-[58%] rounded-pilule bg-[#2E9E6B]" /></div>
                    {["Famille de la mariée · 48 / 60", "Famille du marié · 41 / 55", "Amis · 22 / 52", "Collègues · 13 / 45"].map((l) => (
                      <div key={l} className="border-t border-encre-100 py-[7px] text-[10.5px] font-bold lg:py-2 lg:text-[11.5px]">{l}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </FeatureCard2>

          {/* Programme */}
          <FeatureCard2
            title="Un programme en plusieurs temps"
            text="Dot, civil, bénédiction, réception : chaque cérémonie a son heure, son lieu et son plan d'accès."
            cta="Voir le programme" ctaLink="/comment-ca-marche"
            secondaryCta="En savoir plus" secondaryLink="/comment-ca-marche"
          >
            <div className="relative mt-7 h-[290px] lg:h-[400px]">
              <PhoneMockup bg="#F6EFE3" className="left-1/2 h-[280px] w-[220px] -translate-x-1/2 lg:h-[390px] lg:w-[256px]">
                <div className="flex flex-col px-4 pt-[52px] text-[#3B2A1E] lg:px-[18px] lg:pt-[66px]">
                  <div className="mb-2 text-center font-[Marcellus,serif] text-[19px] lg:mb-3 lg:text-[22px]">Programme</div>
                  {[
                    ["10 h", "Mariage civil", "Mairie de Cocody"],
                    ["15 h", "Bénédiction", "Cathédrale Saint-Paul"],
                    ["19 h", "Réception", "Hôtel Ivoire"],
                  ].map(([time, title, loc]) => (
                    <div key={time} className="grid grid-cols-[38px_minmax(0,1fr)] gap-1.5 border-t border-[#E3D3B6] py-2 lg:grid-cols-[44px_minmax(0,1fr)] lg:gap-2 lg:py-2.5">
                      <b className="font-[Marcellus,serif] text-[13px] font-normal lg:text-[15px]">{time}</b>
                      <div>
                        <div className="font-[Cormorant_Garamond,serif] text-[13.5px] font-semibold lg:text-[15px]">{title}</div>
                        <div className="text-[9.5px] text-[#5A4630] lg:text-[10.5px]">{loc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </PhoneMockup>
            </div>
          </FeatureCard2>

          {/* Livre d'or */}
          <FeatureCard2
            title="Un livre d'or pour garder les mots"
            text="Vos invités vous écrivent depuis l'invitation. Vous seuls les lisez, et vous les imprimez après le jour J."
            cta="Découvrir Premium" ctaLink="/tarifs"
            secondaryCta="En savoir plus" secondaryLink="/tarifs"
          >
            <div className="mt-7 flex h-[260px] items-center justify-center lg:h-[200px]">
              <div className="relative box-border flex w-[290px] flex-col justify-between overflow-hidden rounded-[20px] bg-encre-900 p-[18px] text-white shadow-[0_22px_44px_rgba(32,26,28,.3)] lg:h-[200px] lg:w-[320px] lg:rounded-[22px] lg:p-[22px]" style={{ transform: "rotate(-4deg)", minHeight: 180 }}>
                <div className="absolute -right-10 -top-10 size-[160px] rounded-full border-[16px] border-champagne-500/[.18] lg:size-[180px] lg:border-[18px]" />
                <span className="w-fit rounded-pilule bg-champagne-500/20 px-2.5 py-1 font-marque text-[10px] font-bold uppercase tracking-widest text-[#E9CF97] lg:text-[10.5px]">Livre d'or</span>
                <div className="mt-4 font-[Cormorant_Garamond,serif] text-[18px] font-semibold leading-[23px] text-[#F6EFE3] lg:text-xl lg:leading-[25px]">
                  «&nbsp;Que votre maison soit toujours pleine de rires.&nbsp;»
                </div>
                <div className="mt-4 flex items-end justify-between text-[11.5px] text-[#D9CFD1] lg:text-xs">
                  <span>23 messages · Aya &amp; Konan</span>
                  <HeartSvg size={20} />
                </div>
              </div>
            </div>
          </FeatureCard2>
        </div>
      </div>
    </section>
  );
}

function FeatureCard2({
  title,
  text,
  cta,
  ctaLink,
  secondaryCta,
  secondaryLink,
  children,
}: {
  title: string;
  text: string;
  cta: string;
  ctaLink: string;
  secondaryCta: string;
  secondaryLink: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[28px] bg-rose-poudre px-5 pt-7 lg:rounded-[32px] lg:px-10 lg:pt-11">
      <h3 className="font-site text-[27px] font-extrabold leading-[1.12] tracking-tight lg:text-[36px]">{title}</h3>
      <p className="mt-3 text-[15px] leading-[22px] text-[#4A3F42] lg:mt-4 lg:max-w-[480px] lg:text-[16.5px] lg:leading-[25px]">{text}</p>
      <div className="mt-5 flex flex-col gap-2 lg:mt-7 lg:flex-row lg:gap-2.5">
        <Link to={ctaLink} className="flex h-[52px] flex-1 items-center justify-center rounded-pilule bg-framboise-500 text-[15.5px] font-extrabold text-white lg:min-w-[180px]">{cta}</Link>
        <Link to={secondaryLink} className="flex h-[52px] flex-1 items-center justify-center rounded-pilule bg-framboise-100 text-[15.5px] font-extrabold text-framboise-700 lg:min-w-[180px]">{secondaryCta}</Link>
      </div>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* ENTERPRISE BANNER                                                          */
/* ═══════════════════════════════════════════════════════════════════════════ */

function EntrepriseBanner() {
  return (
    <section className="px-4 pt-[72px] lg:px-6 lg:pt-[110px]">
      <div className="mx-auto max-w-[1228px]">
        <div
          className="flex flex-col items-center gap-4 overflow-hidden rounded-[28px] px-5 py-16 text-center text-white lg:gap-5 lg:rounded-[32px] lg:px-6 lg:py-[100px]"
          style={{
            background: "radial-gradient(70% 40% at 0% 0%, rgba(232,32,80,.55), rgba(232,32,80,0) 70%), radial-gradient(60% 40% at 50% 110%, rgba(198,161,91,.45), rgba(198,161,91,0) 70%), repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0 1px, transparent 1px 44px), repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, transparent 1px 44px), #161012",
          }}
        >
          <span className="inline-flex items-center gap-2 rounded-pilule bg-white/[.08] px-3 py-1.5 text-[13px] font-bold">
            <span className="size-2 rounded-full bg-champagne-500" />Nouveau
          </span>
          <h2 className="mx-auto max-w-[780px] font-site text-[34px] font-extrabold leading-[1.08] tracking-tight lg:text-[58px] lg:leading-[1.05]">
            MonInvit pour les événements d'entreprise
          </h2>
          <p className="mx-auto max-w-[560px] text-[15.5px] leading-[23px] text-[#D9CFD1] lg:text-[17px] lg:leading-[26px]">
            Séminaires, lancements, galas. Votre logo, votre couleur, l'agenda, les intervenants et une liste d'inscrits prête pour l'accueil.
          </p>
          <Link
            to="/evenements/entreprise"
            className="mt-1.5 flex h-[52px] w-full items-center justify-center rounded-pilule bg-framboise-500 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600 lg:mt-2 lg:w-auto lg:px-7"
          >
            Découvrir l'offre entreprise
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* TESTIMONIALS                                                               */
/* ═══════════════════════════════════════════════════════════════════════════ */

function TestimonialSection() {
  return (
    <section className="pt-[72px] lg:pt-[110px]">
      <div className="mx-auto max-w-[1228px] px-4 lg:px-6">
        <SectionHeader
          title="Ils ont célébré avec MonInvit"
          subtitle="Les retours des organisatrices et des invités, après le jour J."
        />
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <span className="flex h-10 items-center rounded-pilule border-[1.5px] border-encre-100 bg-white px-3.5 text-[13px] font-extrabold lg:h-11 lg:px-4 lg:text-[14px]">Avis Google · [note]</span>
          <span className="flex h-10 items-center rounded-pilule border-[1.5px] border-encre-100 bg-white px-3.5 text-[13px] font-extrabold lg:h-11 lg:px-4 lg:text-[14px]">Avis Facebook · [note]</span>
        </div>
      </div>
      <div className="mt-7 flex gap-3 overflow-x-auto pb-4 pl-4 lg:gap-3.5 lg:pl-[max(24px,calc((100%-1132px)/2))]">
        {[
          "[Mariage · Abidjan]",
          "[Anniversaire · Cocody]",
          "[Baptême · Yopougon]",
          "[Séminaire · Plateau]",
          "[Mariage · Bouaké]",
        ].map((tag, i) => (
          <div key={i} className="flex min-h-[210px] w-[250px] flex-none flex-col gap-2.5 rounded-[22px] bg-[#F6F2F3] p-[18px] lg:rounded-3xl lg:p-5">
            <div className="flex justify-between">
              <span className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, j) => (
                  <svg key={j} className="size-[18px] text-[#D9CED1] lg:size-5" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" /></svg>
                ))}
              </span>
              <span className="text-xs text-[#7A6D70]">[mois]</span>
            </div>
            <strong className="text-[15px]">[Prénom]</strong>
            <span className="flex-1 text-[14px] leading-5 text-[#5A4F52]">[Avis réel à intégrer, deux à quatre lignes.]</span>
            <span className="text-[13px] font-extrabold">{tag}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-center px-4">
        <span className="flex h-[52px] w-full items-center justify-center rounded-pilule bg-framboise-500 text-[15.5px] font-extrabold text-white lg:w-auto lg:px-7">
          Voir tous les avis
        </span>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* GUIDE CARD                                                                 */
/* ═══════════════════════════════════════════════════════════════════════════ */

function GuideCard() {
  return (
    <section className="px-4 pt-[72px] lg:px-6 lg:pt-[110px]">
      <div className="mx-auto max-w-[1228px]">
        <div className="overflow-hidden rounded-[28px] text-white lg:flex lg:items-center lg:gap-6 lg:rounded-[32px]" style={{ background: "radial-gradient(90% 50% at 70% 85%, rgba(232,32,80,.5), rgba(232,32,80,0) 70%), #161012" }}>
          <div className="flex flex-1 flex-col gap-3.5 px-5 pt-9 lg:gap-[18px] lg:px-14 lg:py-14">
            <h2 className="font-site text-[32px] font-extrabold leading-[1.08] tracking-tight lg:text-5xl lg:leading-[1.06]">Le guide de l'organisatrice</h2>
            <p className="text-[15.5px] leading-[23px] text-[#D9CFD1] lg:max-w-[460px] lg:text-[17px] lg:leading-[26px]">
              Faire-part, liste d'invités, budget, déroulé de la journée&nbsp;: nos guides pas à pas, gratuits, à lire où que vous soyez.
            </p>
            <Link to="/guide" className="flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600 lg:w-fit lg:px-7">
              Lire les guides
            </Link>
          </div>
          <div className="relative h-[300px] overflow-hidden lg:h-[440px] lg:flex-1">
            <div className="absolute bottom-[-70px] left-[36%] box-border h-[320px] w-[220px] rounded-t-[38px] bg-[#1A1416] p-2 lg:bottom-[-60px] lg:left-[38%] lg:h-[400px] lg:w-[256px]" style={{ transform: "rotate(-12deg)" }}>
              <div className="flex h-full flex-col gap-2 overflow-hidden rounded-t-[30px] bg-white px-3.5 pt-11 lg:px-4 lg:pt-[52px]">
                <span className="text-[8px] font-extrabold uppercase tracking-widest text-framboise-600 lg:text-[9px]">Guide · Mariage</span>
                <div className="font-titre text-[15px] font-semibold leading-tight lg:text-lg lg:leading-[22px]">Faire-part&nbsp;: les mentions à ne pas oublier</div>
                <div className="mt-1 h-20 rounded-[10px] bg-[#F6EFE3] lg:h-[100px] lg:rounded-xl" />
              </div>
            </div>
            <div className="absolute bottom-[-50px] left-[70%] box-border h-[330px] w-[220px] rounded-t-[38px] bg-[#1A1416] p-2 lg:bottom-[-30px] lg:left-[72%] lg:h-[420px] lg:w-[256px]" style={{ transform: "rotate(8deg)" }}>
              <div className="flex h-full flex-col gap-2 overflow-hidden rounded-t-[30px] bg-white px-3.5 pt-11 lg:px-4 lg:pt-[52px]">
                <span className="text-[8px] font-extrabold uppercase tracking-widest text-framboise-600 lg:text-[9px]">Étape 2 · La liste</span>
                <div className="font-titre text-[15px] font-semibold leading-tight lg:text-lg lg:leading-[22px]">Préparer sa liste d'invités en une soirée</div>
                <div className="mt-1 flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-[10px] lg:text-[11px]"><span className="size-3.5 rounded bg-framboise-500 lg:size-4" />Famille proche</div>
                  <div className="flex items-center gap-2 text-[10px] lg:text-[11px]"><span className="box-border size-3.5 rounded border-[1.5px] border-[#CFC4C7] lg:size-4" />Amis</div>
                  <div className="flex items-center gap-2 text-[10px] lg:text-[11px]"><span className="box-border size-3.5 rounded border-[1.5px] border-[#CFC4C7] lg:size-4" />Collègues</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* PREMIUM CARD                                                               */
/* ═══════════════════════════════════════════════════════════════════════════ */

function PremiumCard() {
  return (
    <section className="px-4 pt-6 lg:px-6 lg:pt-10">
      <div className="mx-auto max-w-[1228px]">
        <div className="overflow-hidden rounded-[28px] text-white lg:flex lg:items-center lg:rounded-[32px]" style={{ background: "radial-gradient(80% 40% at 50% 22%, rgba(198,161,91,.4), rgba(198,161,91,0) 70%), #161012" }}>
          {/* Gold visual */}
          <div className="relative flex h-[260px] items-center justify-center lg:h-[480px] lg:flex-1">
            <div className="absolute size-[200px] rounded-full border-[24px] border-[rgba(233,207,151,.55)] lg:size-[300px] lg:border-[34px]" style={{ boxShadow: "inset 0 0 30px rgba(255,255,255,.35), 0 0 60px rgba(198,161,91,.45)", transform: "rotate(-18deg) scaleY(.92)" }} />
            <div className="absolute right-[60px] top-10 hidden size-[170px] rounded-full border-[18px] border-[rgba(233,207,151,.3)] blur-[1px] lg:block" />
            <svg width="76" height="76" viewBox="0 0 24 24" fill="#E9CF97" className="relative lg:size-[110px]" style={{ filter: "drop-shadow(0 8px 24px rgba(198,161,91,.6))" }} aria-hidden="true">
              <path d="M12 21 4.7 14C3 12.4 2 10.6 2 8.6 2 5.5 4.4 3 7.4 3c1.8 0 3.4.9 4.6 2.3C13.2 3.9 14.8 3 16.6 3 19.6 3 22 5.5 22 8.6c0 2-1 3.8-2.7 5.4z" />
            </svg>
          </div>

          <div className="flex flex-col gap-3.5 px-5 pb-8 lg:flex-1 lg:gap-[18px] lg:px-14 lg:py-12">
            {/* Event type badges */}
            <div className="flex">
              {[
                { l: "Ma", bg: "#E82050" },
                { l: "An", bg: "#C6A15B", text: "#201A1C" },
                { l: "Ba", bg: "#3F5A6B" },
                { l: "En", bg: "#1E2B3C" },
                { l: "In", bg: "#2C4436" },
                { l: "Ho", bg: "#4A4A48" },
                { l: "Au", bg: "#5E5446" },
              ].map((b, i) => (
                <span
                  key={b.l}
                  className="flex size-9 items-center justify-center rounded-full border-2 border-[#161012] text-[10px] font-extrabold lg:size-10 lg:text-[11px]"
                  style={{ background: b.bg, color: b.text || "#FFFFFF", marginLeft: i > 0 ? -8 : 0 }}
                >
                  {b.l}
                </span>
              ))}
            </div>
            <h2 className="font-site text-[31px] font-extrabold leading-[1.08] tracking-tight lg:text-5xl lg:leading-[1.06]">
              Passez en Premium&nbsp;: votre page devient un événement
            </h2>
            <p className="text-[15.5px] leading-[23px] text-[#D9CFD1] lg:text-[17px] lg:leading-[26px]">
              Livre d'or, musique, page d'ouverture, invités illimités et 12 mois en ligne. 5&nbsp;000&nbsp;F de plus pour un mariage ou un événement d'entreprise, 3&nbsp;000&nbsp;F pour les autres.
            </p>
            <div className="flex flex-col gap-2.5 lg:flex-row lg:gap-2.5">
              <Link to="/tarifs" className="flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 text-[15.5px] font-extrabold text-white transition hover:bg-framboise-600 lg:px-7">
                Voir l'offre Premium
              </Link>
              <Link to="/tarifs" className="flex h-[52px] items-center justify-center rounded-pilule border-[1.5px] border-white/30 text-[15.5px] font-extrabold text-white transition hover:border-white/50 lg:px-7">
                Comparer les offres
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* BLOG                                                                       */
/* ═══════════════════════════════════════════════════════════════════════════ */

function BlogSection() {
  const articles = [
    { cat: "Mariage", title: "Faire-part de mariage : les mentions à ne pas oublier", bg: "#5E2433", iconStroke: "#E9CF97" },
    { cat: "Baptême", title: "Préparer la liste d'invités d'un baptême en une soirée", bg: "#3F5A6B", iconStroke: "#FFFFFF" },
    { cat: "Entreprise", title: "Séminaire : réussir l'accueil de vos participants", bg: "#1E2B3C", iconStroke: "#FFFFFF" },
    { cat: "Conseils", title: "Relancer ses invités sur WhatsApp sans les froisser", bg: "#E82050", iconStroke: "#FFFFFF" },
  ];

  return (
    <section className="pt-[72px] lg:pt-[110px]">
      <div className="mx-auto max-w-[1228px] px-4 lg:px-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-site text-[34px] font-extrabold leading-[1.1] tracking-tight lg:text-5xl lg:leading-[1.06]">Le blog MonInvit</h2>
          <Link to="/blog" className="hidden shrink-0 rounded-pilule border-[1.5px] border-encre-100 bg-white px-5 py-2.5 text-[14.5px] font-extrabold text-encre-900 lg:inline-flex">
            Tous les articles
          </Link>
        </div>
      </div>
      <div className="mt-6 flex gap-3 overflow-x-auto pb-4 pl-4 lg:gap-4 lg:pl-[max(24px,calc((100%-1228px)/2+24px))]">
        {articles.map((a) => (
          <div key={a.title} className="flex w-[262px] flex-none flex-col gap-2.5">
            <div className="flex h-[160px] items-center justify-center rounded-[18px]" style={{ background: a.bg }}>
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={a.iconStroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" />
              </svg>
            </div>
            <span className="text-[13px] text-[#7A6D70]">{a.cat}</span>
            <strong className="text-[17px] leading-[23px] lg:text-lg lg:leading-6">{a.title}</strong>
          </div>
        ))}
      </div>
      <div className="mt-5 px-4 lg:hidden">
        <Link to="/blog" className="flex h-[52px] w-full items-center justify-center rounded-pilule border-[1.5px] border-encre-100 bg-white text-[15.5px] font-extrabold text-encre-900">
          Tous les articles
        </Link>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* FAQ                                                                        */
/* ═══════════════════════════════════════════════════════════════════════════ */

function FaqSection() {
  return (
    <section className="px-4 pt-[72px] lg:px-6 lg:pt-[110px]">
      <div className="mx-auto max-w-[1228px]">
        <div className="lg:flex lg:gap-10">
          <div className="lg:flex-1">
            <h2 className="font-site text-[34px] font-extrabold leading-[1.1] tracking-tight lg:text-[52px] lg:leading-[1.06]">Questions fréquentes</h2>
            <p className="mt-2.5 text-[15px] leading-[22px] text-[#5A4F52] lg:mt-3.5 lg:text-base lg:leading-6">
              Les réponses rapides aux questions les plus courantes. Besoin de plus&nbsp;? Consultez notre{" "}
              <Link to="/contact" className="text-framboise-600 underline">centre d'aide</Link>.
            </p>
          </div>
          <div className="mt-3 lg:mt-0 lg:flex-1">
            {HOME_FAQS.map((faq) => (
              <FaqItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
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
        className="flex w-full items-center justify-between gap-4 py-[18px] text-left lg:min-h-[72px]"
      >
        <span className="text-[16px] font-bold leading-snug lg:text-lg">{q}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-encre-900 text-white lg:size-10">
          <ChevronDown className={`size-[18px] transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      {open && (
        <p className="pb-5 pr-12 text-[15px] leading-relaxed text-[#5A4F52]">{a}</p>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/* PAYMENT LOGOS                                                              */
/* ═══════════════════════════════════════════════════════════════════════════ */

function PaymentLogos() {
  return (
    <section className="px-4 pb-[64px] pt-[56px] lg:px-6 lg:pb-[100px] lg:pt-[90px]">
      <div className="mx-auto max-w-[1228px]">
        <div className="flex flex-col gap-4 rounded-[22px] border border-encre-100 p-5 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-6 lg:rounded-3xl lg:px-8 lg:py-7">
          <span className="text-[17px] font-extrabold lg:text-[19px]">Paiement sécurisé</span>
          <div className="grid grid-cols-2 gap-3.5 text-base font-extrabold text-[#7A6D70] lg:flex lg:flex-wrap lg:gap-10 lg:text-xl">
            <span>Paystack</span>
            <span>Wave</span>
            <span>Orange Money</span>
            <span>Visa · Mastercard</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Shared ─── */

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mx-auto max-w-xl text-center lg:max-w-[640px]">
      <h2 className="font-site text-[34px] font-extrabold leading-[1.1] tracking-tight lg:text-[52px] lg:leading-[1.08]">{title}</h2>
      <p className="mt-2.5 text-[15.5px] leading-[23px] text-[#5A4F52] lg:mt-3 lg:text-[17px] lg:leading-[26px]">{subtitle}</p>
    </div>
  );
}
