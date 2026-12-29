import { acquisitionSource } from "@/lib/analytics";
import { trackCreation } from "@/lib/creation-analytics";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { MiniInvite } from "@/components/creation/mini-invite";
import { useCreationCatalog } from "@/components/creation/catalog-context";
import {
  InkButton,
  WIZARD_FAMILIES,
  WizardDock,
  type WizardFamily,
} from "@/components/onboarding/wizard-ui";
import { themesForFamily } from "@/components/onboarding/steps/theme-step";
import {
  hasStarted,
  readCreation,
  startCreation,
  updateCreation,
  useCreation,
} from "@/lib/creation-draft";
import { creationSteps, firstMissing } from "@/lib/creation-flow";
import { creationFamily } from "@/lib/creation-fields";
import { eventName } from "@/lib/event-family";
import type { ThemeId } from "@/lib/wedding-store";

/**
 * L'entrée du parcours. `?type=` et `?theme=` viennent des pages du site : ce
 * qui y a été choisi n'est pas redemandé.
 */
export const Route = createFileRoute("/creer/")({
  validateSearch: (s: Record<string, unknown>): { type?: string; theme?: string } => ({
    type: typeof s.type === "string" ? s.type : undefined,
    theme: typeof s.theme === "string" ? s.theme : undefined,
  }),
  component: CreationEntry,
});

function CreationEntry() {
  const { type, theme } = Route.useSearch();
  const { themes } = useCreationCatalog();
  const navigate = useNavigate();
  const draft = useCreation();
  const [asking, setAsking] = useState(false);

  /** Ce que le lien d'entrée a déjà choisi, s'il est valable. */
  const wanted = () => {
    const row = themes.find((t) => t.id === theme);
    const own = row?.families.map(creationFamily).find((f): f is WizardFamily => f !== null);
    const family = creationFamily(type) ?? own;
    const fits =
      !!row && !!family && themesForFamily(themes, family).list.includes(row.id as ThemeId);
    return {
      tier: row?.tier as "standard" | "premium" | undefined,
      family: family ?? null,
      theme: fits ? row.id : "",
      preset: { family: !!family, theme: fits },
    };
  };

  const begin = () => {
    const { tier, ...w } = wanted();
    const d = startCreation({ ...w, source: acquisitionSource() });
    trackCreation("invitation_creation_started", { step: "site" }, { once: true });
    // Choisis en cliquant sur une page du site : le choix a bien eu lieu.
    if (w.preset.family) trackCreation("event_type_selected", { step: "site" });
    if (w.preset.theme) trackCreation("theme_selected", { step: "site", theme_tier: tier });
    void navigate({ to: creationSteps(d)[0], replace: true });
  };

  const entered = useRef(false);
  useEffect(() => {
    if (entered.current) return;
    entered.current = true;
    const d = readCreation();
    if (!hasStarted(d)) {
      begin();
      return;
    }
    // Une invitation est en cours. On ne la remplace jamais sans demander.
    const w = wanted();
    if (w.theme && (!w.family || w.family === d.family)) {
      updateCreation({ theme: w.theme, look: w.theme });
      void navigate({
        to: firstMissing({ ...d, theme: w.theme }) ?? "/creer/apercu",
        replace: true,
      });
      return;
    }
    setAsking(true);
    // Une seule fois, à l'arrivée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Enregistrée depuis un autre onglet pendant que la question était posée.
  const gone = asking && draft === null;
  useEffect(() => {
    if (gone) void navigate({ to: "/app", replace: true });
  }, [gone, navigate]);

  if (!asking || !hasStarted(draft)) return null;

  const name = eventName(draft.family, draft.first, draft.second);
  const asked = creationFamily(type);
  const other = asked && asked !== draft.family ? asked : null;
  const label = WIZARD_FAMILIES.find((f) => f.family === draft.family)?.label;

  return (
    <>
      <div className="flex h-16 items-center pt-2">
        <Link
          to="/"
          aria-label="Retour au site"
          className="grid size-11 place-items-center rounded-full border border-v3-border bg-white"
        >
          <X size={18} aria-hidden="true" />
        </Link>
      </div>
      <div className="mt-6 flex items-center gap-6">
        <MiniInvite draft={draft} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-v3-muted">{label}</p>
          <h1 className="mt-1.5 text-[30px] leading-[1.08] font-bold tracking-[-0.025em]">
            Votre invitation vous attend
          </h1>
          <p className="mt-2 text-[15px] leading-[1.45] break-words text-v3-muted">
            {name}, là où vous l'avez laissée.
          </p>
        </div>
      </div>
      <WizardDock>
        <InkButton onClick={() => void navigate({ to: firstMissing(draft) ?? "/creer/apercu" })}>
          Reprendre
        </InkButton>
        <button
          type="button"
          onClick={begin}
          className="mt-1.5 flex min-h-11 w-full items-center justify-center text-[14.5px] font-bold text-v3-muted"
        >
          {other ? "La remplacer par une nouvelle" : "Recommencer à zéro"}
        </button>
      </WizardDock>
    </>
  );
}
