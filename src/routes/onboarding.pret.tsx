import { trackEvent } from "@/lib/analytics";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  ListChecks,
  Music,
  PenLine,
  Users,
} from "lucide-react";
import { useEffect, type ComponentType } from "react";
import { useWedding, type ThemeId } from "@/lib/wedding-store";
import { ONBOARDING_STEP_COUNT } from "@/lib/onboarding-steps";
import { WizardDock, wizardQuery, type WizardFamily } from "@/components/onboarding/wizard-ui";
import { ThemeCard } from "@/components/onboarding/theme-card";
import { hasMusic } from "@/lib/event-family";
import { useWizardFamily } from "@/components/onboarding/wizard-family";

export const Route = createFileRoute("/onboarding/pret")({
  head: () => ({ meta: [{ title: "Votre page est prête — MonInvit" }] }),
  component: StepPret,
});

const PROGRAMME_HINT: Record<WizardFamily, string> = {
  mariage: "Dot, mairie, bénédiction, réception",
  anniversaire: "Accueil, dîner, soirée dansante",
  bapteme: "Messe, réception, goûter",
  entreprise: "Accueil, conférences, cocktail",
  autres: "Accueil, dîner, animations",
  hommage: "Veillée, cérémonie, inhumation",
};

/** Fin du wizard : la page existe en brouillon, on propose de la finir (V3.06). */
function StepPret() {
  const { eventId, couple } = useWedding();
  const wizard = useQuery({ ...wizardQuery(eventId ?? ""), enabled: !!eventId });
  const family = useWizardFamily();
  const id = eventId ?? "";
  const known = !!eventId && !wizard.isPending;
  useEffect(() => {
    if (known)
      trackEvent(
        "invitation_generated",
        { flow_version: "account_first", event_type: family },
        eventId,
      );
  }, [known, eventId, family]);

  const tasks: Array<{
    to: string;
    search?: Record<string, unknown>;
    icon: ComponentType<{ size?: number }>;
    title: string;
    sub: string;
  }> = [
    {
      to: "/app/e/$id/page",
      search: { edit: true, sheet: "photos" },
      icon: ImageIcon,
      title: "Ajoutez vos photos",
      sub: "Couverture, galerie, votre histoire",
    },
    {
      to: "/app/e/$id/programme",
      icon: ListChecks,
      title: "Complétez le programme",
      sub: PROGRAMME_HINT[family],
    },
    {
      to: "/app/e/$id/invites",
      icon: Users,
      title: "Ajoutez vos invités",
      sub: "Importez vos contacts en 1 minute",
    },
    ...(hasMusic(family)
      ? [
          {
            to: "/app/e/$id/page",
            search: { edit: true, sheet: "music" },
            icon: Music,
            title: "Choisissez la musique",
            sub: "Elle joue à l'ouverture de la page",
          },
        ]
      : []),
  ];

  return (
    <div className="relative flex flex-1 flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-20px] top-0 h-[420px] bg-[radial-gradient(70%_60%_at_50%_30%,rgba(232,32,80,.13),rgba(232,32,80,0)_70%)]"
      />

      <div className="relative flex h-16 items-center pt-2">
        <Link
          to="/onboarding/theme"
          aria-label="Retour au choix du thème"
          className="grid size-11 place-items-center rounded-full border border-v3-border bg-white"
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </Link>
        <span className="ml-auto inline-flex h-7 items-center gap-1.5 rounded-pilule bg-[#E6F6EC] px-3 text-[12.5px] font-bold text-[#1F8A55]">
          <Check size={13} strokeWidth={3} aria-hidden="true" />
          Brouillon enregistré
        </span>
      </div>

      <div className="relative mt-2 flex items-center gap-4">
        <div
          className="h-[244px] w-[132px] shrink-0 -rotate-4 rounded-[26px] bg-v3-ink p-1.5 shadow-[0_22px_44px_rgba(22,17,15,.22)]"
          aria-hidden="true"
        >
          <div className="h-full overflow-hidden rounded-[21px]">
            <div className="w-[280px] origin-top-left scale-[0.4286]">
              <ThemeCard
                id={couple.theme as ThemeId}
                family={family}
                couple={couple}
                premium={false}
                height={541}
              />
            </div>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[11px] font-bold tracking-[0.08em] text-framboise-500 uppercase">
            Étape {ONBOARDING_STEP_COUNT} sur {ONBOARDING_STEP_COUNT} terminée
          </span>
          <h1 className="mt-1.5 text-[32px] leading-[1.08] font-bold tracking-[-0.025em]">
            Vous y êtes presque
          </h1>
          <p className="mt-2 text-[14.5px] text-v3-muted">
            Votre page existe. Ajoutez votre touche pour qu'elle vous ressemble vraiment.
          </p>
        </div>
      </div>

      <div className="relative mt-[22px] mb-2.5 flex items-center gap-2.5">
        <h2 className="flex-1 text-[17px] font-bold tracking-[-0.015em]">Pour la rendre unique</h2>
        <span className="text-[12.5px] font-semibold text-v3-muted">environ 5 min</span>
      </div>
      <div className="relative mb-4 rounded-[24px] border border-v3-border bg-white px-3.5 py-0.5">
        {tasks.map((t, i) => (
          <Link
            key={t.title}
            to={t.to}
            params={{ id }}
            search={t.search as never}
            className={`flex min-h-[66px] items-center gap-3 py-3 ${i > 0 ? "border-t border-[#F1ECE8]" : ""}`}
          >
            <span className="grid size-[42px] shrink-0 place-items-center rounded-[14px] bg-v3-bg">
              <t.icon size={19} />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-[15px]">{t.title}</b>
              <span className="text-[12.5px] text-v3-muted">{t.sub}</span>
            </span>
            <ChevronRight size={18} className="text-v3-muted-light" aria-hidden="true" />
          </Link>
        ))}
      </div>

      <WizardDock>
        <Link
          to="/app/e/$id/page"
          params={{ id }}
          search={{ edit: true }}
          className="flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule bg-framboise-500 px-5 text-[16px] font-bold text-white"
        >
          <PenLine size={18} aria-hidden="true" />
          Personnaliser ma page
        </Link>
        <Link
          to="/app/e/$id/offre"
          params={{ id }}
          search={{ intent: "publish", from: `/app/e/${id}/page` }}
          className="mt-1.5 flex h-11 items-center justify-center gap-1.5 text-[14.5px] font-bold"
        >
          Publier maintenant
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </WizardDock>
    </div>
  );
}
