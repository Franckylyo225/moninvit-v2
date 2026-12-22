import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  Check,
  X as XIcon,
  ChevronDown,
  Wallet,
  MessageCircle,
  ArrowRight,
  Crown,
} from "lucide-react";
import {
  SiteHeader,
  SiteFooter,
  MobileStickyCta,
} from "@/components/site/SiteChrome";

interface PriceGrid {
  id: string;
  name: string;
  standardPrice: number;
  premiumPrice: number;
}

const FALLBACK_GRIDS: PriceGrid[] = [
  { id: "A", name: "Mariage et entreprise", standardPrice: 9900, premiumPrice: 14900 },
  { id: "B", name: "Autres événements", standardPrice: 3900, premiumPrice: 6900 },
];

const fetchPriceGrids = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { db } = await import("@/db/index.server");
    const schema = await import("../../drizzle/schema");
    const grids = await db.select().from(schema.priceGrids);
    return grids.length > 0 ? (grids as PriceGrid[]) : FALLBACK_GRIDS;
  } catch {
    return FALLBACK_GRIDS;
  }
});

export const Route = createFileRoute("/tarifs")({
  head: () => ({
    meta: [
      { title: "Tarifs — MonInvit" },
      {
        name: "description",
        content:
          "Un seul paiement, aucun abonnement. Publiez votre invitation par Wave, Orange Money ou carte. Tarifs à partir de 3 900 F.",
      },
      { property: "og:title", content: "Tarifs — MonInvit" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://moninvit.com/tarifs" }],
  }),
  loader: () => fetchPriceGrids(),
  component: TarifsPage,
});

function formatXOF(amount: number): string {
  return amount.toLocaleString("fr-FR").replace(/\s/g, " ") + " F";
}

function TarifsPage() {
  const grids = Route.useLoaderData();
  const gridA = grids.find((g) => g.id === "A");
  const gridB = grids.find((g) => g.id === "B");
  const [activeGrid, setActiveGrid] = useState<"A" | "B">("A");
  const grid = activeGrid === "A" ? gridA : gridB;

  if (!grid) return null;

  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-encre-900">
      <SiteHeader />
      <main id="main">
        {/* Hero */}
        <section className="bg-nuit pb-10 pt-10 text-center text-white sm:pb-14 sm:pt-14">
          <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-framboise-500">
            Tarifs
          </p>
          <h1 className="mx-auto mt-3 max-w-md px-4 font-site text-[36px] font-extrabold uppercase leading-[1.06] tracking-tight sm:text-[48px]">
            Un seul paiement. Aucun abonnement.
          </h1>
          <p className="mx-auto mt-4 max-w-lg px-4 text-[15.5px] leading-relaxed text-white/60">
            Vous créez gratuitement. Vous payez une fois, au moment de publier, par Wave, Orange Money ou carte.
          </p>
        </section>

        {/* Grid toggle */}
        <section className="px-4 pt-10 lg:px-5">
          <div className="mx-auto max-w-3xl">
            <div className="flex justify-center">
              <div className="inline-flex gap-0.5 rounded-pilule bg-encre-100 p-1">
                <button
                  type="button"
                  onClick={() => setActiveGrid("A")}
                  className={`rounded-pilule px-5 py-2.5 text-[13px] font-bold transition ${
                    activeGrid === "A" ? "bg-white text-encre-900 shadow-sm" : "text-encre-500"
                  }`}
                >
                  Mariage et entreprise
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGrid("B")}
                  className={`rounded-pilule px-5 py-2.5 text-[13px] font-bold transition ${
                    activeGrid === "B" ? "bg-white text-encre-900 shadow-sm" : "text-encre-500"
                  }`}
                >
                  Autres événements
                </button>
              </div>
            </div>
            <p className="mt-3 text-center text-[13px] text-encre-500">
              {activeGrid === "A"
                ? "Concerne : Mariage et événement d'entreprise"
                : "Concerne : Anniversaire, baptême, inauguration, hommage, autres"}
            </p>

            {/* Price cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {/* Standard */}
              <div className="rounded-carte border border-encre-100 bg-white p-6">
                <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
                  Standard
                </span>
                <div className="mt-2 font-site text-[42px] font-extrabold tracking-tight">
                  {formatXOF(grid.standardPrice)}
                </div>
                <p className="mt-1 text-[13px] text-encre-500">
                  en ligne jusqu'à 3 semaines après l'événement
                </p>
                <Link
                  to="/bienvenue"
                  className="mt-5 flex h-[52px] items-center justify-center rounded-pilule bg-framboise-500 text-[15px] font-extrabold text-white transition hover:bg-framboise-600"
                >
                  Commencer en Standard
                </Link>
                <p className="mt-4 text-[13px] font-bold text-encre-700">Inclus</p>
                <ul className="mt-3 space-y-2.5">
                  {STANDARD_FEATURES.map((f) => (
                    <FeatureRow key={f} label={f} included />
                  ))}
                </ul>
              </div>

              {/* Premium */}
              <div className="rounded-carte border border-champagne-500 bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
                    Premium
                  </span>
                  <span className="rounded-pilule bg-champagne-100 px-2.5 py-1 text-[11px] font-bold text-champagne-800">
                    Recommandé
                  </span>
                </div>
                <div className="mt-2 font-site text-[42px] font-extrabold tracking-tight">
                  {formatXOF(grid.premiumPrice)}
                </div>
                <p className="mt-1 text-[13px] text-encre-500">
                  soit {formatXOF(grid.premiumPrice - grid.standardPrice)} de plus · en ligne 12 mois après la publication
                </p>
                <Link
                  to="/signup"
                  className="mt-5 flex h-[52px] items-center justify-center rounded-pilule bg-encre-900 text-[15px] font-extrabold text-white transition hover:bg-encre-700"
                >
                  Choisir Premium
                </Link>
                <p className="mt-4 text-[13px] font-bold text-encre-700">Tout le Standard, plus</p>
                <ul className="mt-3 space-y-2.5">
                  {PREMIUM_EXTRAS.map((f) => (
                    <FeatureRow key={f} label={f} included />
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="px-4 py-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Combien de temps ma page reste en ligne ?
            </h2>
            <p className="mt-3 text-[15px] text-encre-500">
              Un mariage le 12 décembre 2026, publié le 25 octobre. En Standard, la page reste visible jusqu'au 2 janvier 2027. En Premium, jusqu'en octobre 2027, le temps de partager les photos et de relire le livre d'or.
            </p>
            <div className="mx-auto mt-8 h-3 max-w-lg overflow-hidden rounded-full bg-encre-100">
              <div className="flex h-full">
                <div className="h-full w-[15%] bg-framboise-500" />
                <div className="h-full w-[20%] bg-framboise-500/50" />
                <div className="h-full w-[65%] bg-champagne-500/40" />
              </div>
            </div>
            <div className="mx-auto mt-2 flex max-w-lg justify-between text-[11px] text-encre-500">
              <span>Publication</span>
              <span>Événement</span>
              <span>Fin Standard</span>
              <span>Fin Premium 12 mois</span>
            </div>
          </div>
        </section>

        {/* Comparison table */}
        <section className="px-4 pb-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Comparer les formules
            </h2>
            <p className="mt-2 text-center text-[15px] text-encre-500">
              Ce que vous obtenez, ligne par ligne.
            </p>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full text-left text-[14px]">
                <thead>
                  <tr className="border-b border-encre-100">
                    <th className="pb-3 pr-4 font-bold text-encre-700">Fonction</th>
                    <th className="pb-3 px-4 text-center font-bold text-encre-700">
                      Standard<br /><span className="text-[12px] font-normal text-encre-500">{formatXOF(grid.standardPrice)}</span>
                    </th>
                    <th className="pb-3 pl-4 text-center font-bold text-champagne-800">
                      <span className="inline-block rounded-champ bg-champagne-100 px-3 py-1">
                        Premium<br /><span className="text-[12px] font-normal">{formatXOF(grid.premiumPrice)}</span>
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.label} className="border-b border-encre-100">
                      <td className="py-3 pr-4 text-encre-700">{row.label}</td>
                      <td className="py-3 px-4 text-center">
                        <ComparisonCell value={row.standard} />
                      </td>
                      <td className="py-3 pl-4 text-center">
                        <ComparisonCell value={row.premium} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* How to pay */}
        <section className="px-4 pb-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Payer, simplement
            </h2>
            <p className="mt-2 text-[15px] text-encre-500">
              Pensé pour la façon dont on paie ici.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <PayMethodCard
                icon={Wallet}
                title="Wave, Orange Money ou carte"
                text="Paiement sécurisé par Paystack. Votre page est publiée dès la confirmation."
              />
              <PayMethodCard
                icon={MessageCircle}
                title="Un proche peut payer"
                text="Envoyez-lui le lien de paiement sur WhatsApp. Il règle, vous publiez."
              />
              <PayMethodCard
                icon={Crown}
                title="Premium plus tard"
                text="Publiez en Standard, passez en Premium quand vous voulez — vous payez seulement la différence."
              />
            </div>
          </div>
        </section>

        {/* Pricing FAQ */}
        <section className="px-4 pb-[72px] lg:px-5">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-site text-[28px] font-extrabold tracking-tight sm:text-[34px]">
              Questions fréquentes
            </h2>
            <div className="mt-6 flex flex-col">
              {PRICING_FAQS.map((faq) => (
                <PricingFaqItem key={faq.q} q={faq.q} a={faq.a} />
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
              Créez d'abord, payez à la publication
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] text-white/60">
              Personnalisez votre page sans engagement. Vous choisissez Standard ou Premium au dernier moment.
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

/* ─── Data ─── */

const STANDARD_FEATURES = [
  "15 thèmes de votre événement",
  "Héros, programme, infos pratiques",
  "Répondez des invités",
  "Jusqu'à 100 invités",
  "Lien et aperçu WhatsApp généré",
  "Compteur de réponses",
];

const PREMIUM_EXTRAS = [
  "Les 30 thèmes et toutes les couleurs",
  "Histoires, galerie, dress code, cadeaux",
  "Livre d'or privé",
  "Page d'ouverture et musique",
  "Invités illimités",
  "Import de liste, relances, QR à imprimer",
  "Plan de table et « Trouver ma table »",
  "Statistiques détaillées et export",
  "Sans mention « Créé avec MonInvit »",
];

const COMPARISON_ROWS = [
  { label: "Page publiée et personnalisable", standard: true, premium: true },
  { label: "Thèmes", standard: "15 thèmes", premium: "Les 30 thèmes" },
  { label: "Héros, programme, infos pratiques, réponses", standard: true, premium: true },
  { label: "Histoire, galerie, dress code, cadeaux, compte à rebours", standard: "—", premium: true },
  { label: "Livre d'or privé", standard: "—", premium: true },
  { label: "Page d'ouverture, particules, musique", standard: "—", premium: true },
  { label: "Couleurs et polices", standard: "Accent seul", premium: "Toutes" },
  { label: "Invités", standard: "100", premium: "Illimités" },
  { label: "Import, QR à imprimer, relances", standard: "—", premium: true },
  { label: "Plan de table et « Trouver ma table »", standard: "—", premium: true },
  { label: "Statistiques des réponses", standard: "Compteur", premium: "Détail et export" },
  { label: "Lien et aperçu de partage", standard: "Généré", premium: "À votre choix" },
  { label: "Mention « Créé avec MonInvit »", standard: "Affichée", premium: "Retirée" },
  { label: "Page en ligne", standard: "3 sem. après", premium: "12 mois" },
];

const PRICING_FAQS = [
  {
    q: "Le prix peut-il changer après mon paiement ?",
    a: "Non. Le prix payé est définitivement acquis pour votre événement. Si un tarif change ensuite, cela ne concerne que les brouillons non encore publiés : vous êtes prévenu avant de payer.",
  },
  {
    q: "Puis-je essayer les fonctions Premium avant de payer ?",
    a: "Oui, en partie. Vous pouvez créer et personnaliser votre page gratuitement, et voir un aperçu du rendu Premium. Le paiement n'intervient qu'au moment de publier.",
  },
  {
    q: "Que se passe-t-il au-delà de 100 invités en Standard ?",
    a: "Au-delà de 100 invités, la page continue de fonctionner mais les nouvelles réponses ne sont plus enregistrées. Vous pouvez passer en Premium à tout moment pour débloquer les invités illimités.",
  },
  {
    q: "Que devient ma page à la fin de la période ?",
    a: "Votre page est automatiquement mise hors ligne. Vos données restent accessibles depuis votre tableau de bord pendant 6 mois supplémentaires.",
  },
  {
    q: "Puis-je obtenir une facture ?",
    a: "Oui. Un reçu est envoyé par e-mail après chaque paiement. Vous pouvez aussi le télécharger depuis votre tableau de bord.",
  },
  {
    q: "Proposez-vous des tarifs pour les agences ?",
    a: "Contactez-nous pour discuter d'un partenariat. Nous proposons des conditions adaptées aux agences événementielles et wedding planners.",
  },
];

/* ─── Components ─── */

function FeatureRow({ label, included }: { label: string; included: boolean }) {
  return (
    <li className="flex items-start gap-2.5">
      <Check className="mt-0.5 size-4 shrink-0 text-succes-texte" />
      <span className="text-[14px] leading-snug text-encre-700">{label}</span>
    </li>
  );
}

function ComparisonCell({ value }: { value: boolean | string }) {
  if (value === true) return <Check className="mx-auto size-4 text-succes-texte" />;
  if (value === "—" || value === false) return <span className="text-encre-500">—</span>;
  return <span className="text-[13px] text-encre-700">{value}</span>;
}

function PayMethodCard({ icon: Icon, title, text }: { icon: typeof Wallet; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-carte border border-encre-100 bg-white p-5 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-framboise-100">
        <Icon className="size-5 text-framboise-700" />
      </span>
      <h3 className="text-[15px] font-bold text-encre-900">{title}</h3>
      <p className="text-[13.5px] leading-relaxed text-encre-500">{text}</p>
    </div>
  );
}

function PricingFaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-encre-100">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span className="text-[16px] font-bold leading-snug text-encre-900">{q}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-framboise-100">
          <ChevronDown className={`size-4 text-framboise-700 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      {open && <p className="pb-5 pr-12 text-[15px] leading-relaxed text-encre-500">{a}</p>}
    </div>
  );
}
