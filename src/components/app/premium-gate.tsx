import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, CalendarClock, Check, LayoutGrid, Wallet } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { offerQuery } from "@/lib/event-queries";
import { formatPrice } from "@/lib/offer.functions";
import { BackLink, type BackTarget } from "@/components/app/back-link";
import { PremiumPill } from "@/components/organisation/ui";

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

function PremiumPresentation({ feature, back }: { feature: PremiumFeature; back: BackTarget }) {
  const { event } = useEditorEvent();
  const id = event.id;
  const from = useRouterState({ select: (s) => s.location.href });
  const offer = useQuery(offerQuery(id));
  const f = FEATURES[feature];
  const Icon = f.icon;

  const price =
    offer.data?.tier === "standard" ? offer.data.upgradePrice : offer.data?.prices.premium;
  const priceLabel = formatPrice(price ?? null);

  return (
    <div className="flex min-h-dvh flex-col px-5 pt-2">
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to={back} />
        <h1 className="flex-1 text-[26px] font-bold tracking-tight">{f.title}</h1>
        <PremiumPill />
      </div>

      <div className="mt-4 rounded-[26px] bg-v3-ink px-5 pt-6 pb-5 text-white">
        <span className="grid size-12 place-items-center rounded-[16px] bg-white/10 text-v3-gold">
          <Icon size={22} strokeWidth={1.8} />
        </span>
        <p className="mt-4 text-[21px] leading-[1.2] font-bold tracking-tight">{f.lead}</p>
        <ul className="mt-5 space-y-3">
          {f.points.map((p) => (
            <li key={p} className="flex items-start gap-2.5 text-[14.5px] leading-snug">
              <Check size={18} strokeWidth={2.2} className="mt-px shrink-0 text-v3-gold" />
              <span className="text-white/90">{p}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-4 text-[14px] leading-relaxed text-v3-muted">
        Premium débloque aussi les thèmes, sections et effets Premium, le budget, le planning et le
        livre d'or, pour cet événement. Paiement unique
        {offer.data?.tier === "standard"
          ? " : vous ne payez que la différence avec Standard."
          : "."}
      </p>

      <div className="mt-auto pt-6 pb-[calc(16px+env(safe-area-inset-bottom))]">
        <Link
          to="/app/e/$id/offre"
          params={{ id }}
          search={{ target: "premium", from }}
          className="flex h-[56px] w-full items-center justify-center rounded-pilule bg-framboise-500 text-[16px] font-bold text-white transition active:scale-[0.98]"
        >
          {priceLabel ? `Débloquer avec Premium · ${priceLabel}` : "Débloquer avec Premium"}
        </Link>
      </div>
    </div>
  );
}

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
