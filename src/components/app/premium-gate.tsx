import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, CalendarClock, Clock, LayoutGrid, Sparkles, Wallet } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { familyCopy } from "@/lib/family-copy";
import { organisationCopy } from "@/lib/organisation-copy";
import { isOrganised } from "@/lib/event-family";
import { offerQuery } from "@/lib/event-queries";
import { formatPrice } from "@/lib/offer.functions";
import { BackLink, type BackTarget } from "@/components/app/back-link";

export type PremiumFeature = "plan-de-table" | "budget" | "planning" | "livre-or";

const FEATURES: Record<
  PremiumFeature,
  { title: string; lead: string; points: string[]; icon: typeof LayoutGrid }
> = {
  "plan-de-table": {
    title: "Plan de table",
    lead: "Placez vos invités table par table, et laissez chacun retrouver sa place le jour J.",
    points: [
      "Vos tables, et la place de chaque invité",
      "Chacun retrouve sa table en tapant son nom",
      "Accueil des invités à l'entrée, avec pointage",
      "Plans et cartons prêts à imprimer",
    ],
    icon: LayoutGrid,
  },
  budget: {
    title: "Budget",
    lead: "Chaque dépense au même endroit, et ce qu'il reste à payer.",
    points: [
      "Les dépenses rangées par catégorie",
      "Ce qui est payé, ce qui reste à payer",
      "Le total d'un coup d'œil",
    ],
    icon: Wallet,
  },
  planning: {
    title: "Planning",
    lead: "Les tâches à faire, semaine après semaine, jusqu'au jour J.",
    points: [
      "Une liste de départ adaptée à votre événement",
      "Une échéance et une personne par tâche",
      "Ce qui est fait, ce qui reste",
    ],
    icon: CalendarClock,
  },
  "livre-or": {
    title: "Livre d'or",
    lead: "Vos invités vous laissent un mot depuis la page. Vous seuls les lisez.",
    points: [
      "Un bouton discret sur votre page",
      "Vous choisissez les messages visibles",
      "Un souvenir à imprimer après l'événement",
    ],
    icon: BookOpen,
  },
};

/**
 * Fonction Premium sur un événement qui ne l'a pas : on présente la fonction
 * et on propose de la débloquer, au lieu de l'écran de travail.
 *
 * La garde est aussi posée côté serveur ; celle-ci évite seulement d'afficher
 * un écran qui ne pourrait rien charger.
 */
export function PremiumGate({
  feature,
  back,
  children,
}: {
  feature: PremiumFeature;
  back: BackTarget;
  children: ReactNode;
}) {
  const { event } = useEditorEvent();
  if (event.tier === "premium") return <>{children}</>;
  return <PremiumPresentation feature={feature} back={back} />;
}

/** Les avantages Premium, dans l'ordre de la maquette. `feature` : celui qu'on vient de toucher. */
const BENEFITS: Array<{
  id: PremiumFeature | "themes" | "guests" | "online";
  icon: typeof LayoutGrid;
  title: string;
  sub: string;
}> = [
  {
    id: "themes",
    icon: Sparkles,
    title: "Tous les thèmes Premium",
    sub: "Wax Royal, Grâce et les nouveautés",
  },
  {
    id: "livre-or",
    icon: BookOpen,
    title: "Sections Premium",
    sub: "Notre histoire, galerie, dress code, livre d'or",
  },
  {
    id: "plan-de-table",
    icon: LayoutGrid,
    title: "Plan de table",
    sub: "Chacun trouve sa place le jour J",
  },
  {
    id: "budget",
    icon: Wallet,
    title: "Budget et planning",
    sub: "Dépenses et tâches au même endroit",
  },
  { id: "online", icon: Clock, title: "En ligne 12 mois", sub: "Votre page devient un souvenir" },
];

/** Un hommage se dit avec d'autres mots que « le jour J ». */
const SOLEMN_LEADS: Partial<Record<PremiumFeature, string>> = {
  "plan-de-table": "Placez les personnes attendues, et laissez chacune retrouver sa place.",
  planning: "Les tâches à faire, jour après jour, jusqu'à la cérémonie.",
  "livre-or": "Les proches laissent un mot depuis la page. Vous seuls les lisez.",
};

function PremiumPresentation({ feature, back }: { feature: PremiumFeature; back: BackTarget }) {
  const { event } = useEditorEvent();
  const id = event.id;
  const from = useRouterState({ select: (s) => s.location.href });
  const offer = useQuery(offerQuery(id));
  const f = FEATURES[feature];
  // Budget et planning se présentent ensemble.
  const hot: string = feature === "planning" ? "budget" : feature;

  const o = offer.data;
  const standard = o?.tier === "standard";
  const price = standard ? o?.upgradePrice : o?.prices.premium;
  const priceLabel = formatPrice(price ?? null);
  const standardLabel = !o?.tier ? formatPrice(o?.prices.standard ?? null) : null;
  const months = o?.durations.premiumMonthsOnline ?? 12;
  const words = familyCopy(event.kind);
  const solemn = event.kind === "hommage";
  // Un hommage n'a pas de plan de table, sauf si c'est la page qu'on vient d'ouvrir.
  const benefits = BENEFITS.filter(
    (b) => !(solemn && b.id === "plan-de-table" && feature !== "plan-de-table"),
  ).map((b) => {
    if (b.id === "online")
      return {
        ...b,
        title: `En ligne ${months} mois`,
        sub: isOrganised(event.kind) ? "Votre page reste consultable après l'événement" : b.sub,
      };
    if (b.id === "themes" && event.kind !== "mariage")
      return { ...b, sub: "Les modèles créés pour votre type d'événement" };
    if (b.id === "livre-or")
      return {
        ...b,
        sub: [words.storyTitle, "galerie", words.dressTitle, words.guestbookTitle]
          .map((t, i) => (i ? t.charAt(0).toLowerCase() + t.slice(1) : t))
          .join(", "),
      };
    if (b.id === "plan-de-table" && solemn) return { ...b, sub: "Chacun trouve sa place" };
    return b;
  });
  const lead = (solemn && SOLEMN_LEADS[feature]) || f.lead;
  const ordered = [
    ...benefits.filter((b) => b.id === hot),
    ...benefits.filter((b) => b.id !== hot),
  ];

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-v3-ink px-5 pt-2 pb-[calc(24px+env(safe-area-inset-bottom))] text-white lg:mx-auto lg:my-8 lg:min-h-0 lg:max-w-2xl lg:rounded-[30px] lg:px-9 lg:pt-3 lg:pb-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[300px]"
        style={{
          background:
            "radial-gradient(60% 80% at 85% 0%, rgba(232,32,80,.38), rgba(232,32,80,0) 70%), radial-gradient(50% 60% at 5% 30%, rgba(242,196,106,.20), rgba(242,196,106,0) 70%)",
        }}
      />

      <div className="relative flex h-16 items-center">
        <BackLink id={id} to={back} dark />
      </div>

      <div className="relative mt-6">
        <span className="inline-flex h-[26px] items-center gap-1.5 rounded-pilule bg-v3-gold px-2.5 text-[12px] font-bold text-v3-ink">
          <Sparkles size={12} strokeWidth={2.2} aria-hidden="true" />
          Premium
        </span>
        <h1 className="mt-3 text-[28px] leading-[1.1] font-bold tracking-tight">
          {organisationCopy(event.kind).premiumTitle}
        </h1>
        <p className="mt-2 text-[14.5px] leading-snug text-white/70">{lead}</p>
      </div>

      <ul className="relative mt-5 flex flex-col gap-1.5">
        {ordered.map((b) => {
          const on = b.id === hot;
          return (
            <li
              key={b.id}
              className={`flex items-center gap-3 rounded-[16px] px-2.5 py-2 ${on ? "bg-white/10" : ""}`}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-white/[.08] text-v3-gold">
                <b.icon size={18} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block text-[14.5px]">{b.title}</b>
                <span className="text-[12.5px] text-v3-muted-light">{b.sub}</span>
              </span>
              {on && (
                <span className="shrink-0 rounded-pilule bg-white/15 px-2 py-0.5 text-[11px] font-bold">
                  Cette page
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <div className="relative mt-auto pt-8">
        {priceLabel && (
          <div className="mb-3 flex items-baseline gap-2">
            <b className="text-[30px] tracking-tight whitespace-nowrap">{priceLabel}</b>
            <span className="text-[13px] text-v3-muted-light">
              {standard ? "la différence avec Standard" : "paiement unique, à la publication"}
            </span>
          </div>
        )}
        <Link
          to="/app/e/$id/offre"
          params={{ id }}
          search={{ target: "premium", from }}
          className="flex h-[56px] w-full items-center justify-center rounded-pilule bg-framboise-500 text-[16px] font-bold text-white transition active:scale-[0.98]"
        >
          Passer en Premium
        </Link>
        <Link
          to={BACK_PATHS[back]}
          params={{ id }}
          className="mt-1 flex h-11 w-full items-center justify-center text-[14px] font-bold text-white/80"
        >
          {standardLabel ? `Rester en Standard · ${standardLabel}` : "Plus tard"}
        </Link>
      </div>
    </div>
  );
}

const BACK_PATHS = {
  accueil: "/app/e/$id/accueil",
  organisation: "/app/e/$id/organisation",
  "plan-de-table": "/app/e/$id/plan-de-table",
} as const;

/**
 * Pour les `loader` des pages Premium : vrai si l'événement parent a Premium.
 * Sans lui, inutile de précharger des données que le serveur refusera.
 */
export async function parentIsPremium(
  parentMatchPromise: Promise<{ loaderData?: { event?: { tier?: string | null } } | undefined }>,
): Promise<boolean> {
  const parent = await parentMatchPromise;
  return parent.loaderData?.event?.tier === "premium";
}
