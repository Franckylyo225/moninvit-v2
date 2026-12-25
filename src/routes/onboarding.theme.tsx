import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { toast } from "sonner";
import { useWedding, type ThemeId } from "@/lib/wedding-store";
import {
  THEMES,
  THEME_FAMILIES,
  THEME_ORDER,
  catalogFamilyOf,
  themeFitsFamily,
  type ThemeFamilyId,
} from "@/lib/wedding-theme";
import { preloadThemeFonts } from "@/hooks/use-wedding-fonts";
import {
  onboardingStepAfter,
  onboardingStepNumber,
  onboardingStepTitle,
  ONBOARDING_STEPS,
} from "@/lib/onboarding-steps";
import {
  InkButton,
  WizardDock,
  WizardTitle,
  WizardTop,
  isWizardFamily,
  wizardQuery,
  type WizardFamily,
} from "@/components/onboarding/wizard-ui";
import { ThemePreviewOverlay, usePreviewCouple } from "@/components/onboarding/theme-preview";
import { ThemeCard } from "@/components/onboarding/theme-card";
import { themeFamiliesFor } from "@/lib/event-family";
import { cn } from "@/lib/utils";

const STEP = "/onboarding/theme";

export const Route = createFileRoute("/onboarding/theme")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Choisissez votre thème") }] }),
  component: StepTheme,
});

/** Choix du thème dans un carrousel, avec les noms saisis (maquette V3.05). */
function StepTheme() {
  const { eventId, account, couple, ceremonies, updateCouple, setOnboardingStep } = useWedding();
  const navigate = useNavigate();
  const wizard = useQuery({ ...wizardQuery(eventId ?? ""), enabled: !!eventId });
  const family: WizardFamily = isWizardFamily(wizard.data?.family) ? wizard.data.family : "mariage";

  // Même règle que l'onglet Thème de l'éditeur : un thème doit être publié en
  // base et convenir à la famille de l'événement.
  const available = useMemo(() => {
    const db = wizard.data?.themes ?? [];
    const byId = new Map(db.map((t) => [t.id, t]));
    const fits = (id: ThemeId) => {
      const fams = byId.get(id)?.families;
      if (fams && fams.length) return themeFamiliesFor(family).some((f) => fams.includes(f));
      return themeFitsFamily(id, family);
    };
    const list = THEME_ORDER.filter(
      (id) => THEMES[id] && (byId.size === 0 || byId.has(id)) && fits(id),
    );
    return { list, tier: (id: ThemeId) => byId.get(id)?.tier ?? "standard" };
  }, [wizard.data?.themes, family]);

  const [cat, setCat] = useState<ThemeFamilyId | "all">("all");
  const cats = THEME_FAMILIES.filter((f) =>
    available.list.some((id) => catalogFamilyOf(id) === f.id),
  );
  const list =
    cat === "all" ? available.list : available.list.filter((id) => catalogFamilyOf(id) === cat);

  const [index, setIndex] = useState(0);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const railRef = useRef<HTMLDivElement | null>(null);

  // À l'arrivée, le carrousel s'ouvre sur le thème déjà choisi s'il est proposé.
  const started = useRef(false);
  useEffect(() => {
    if (started.current || list.length === 0) return;
    started.current = true;
    // Un événement neuf porte le thème par défaut de la base : on ne s'y place
    // que si le thème a déjà été choisi dans ce wizard.
    if ((account.onboardingStep ?? 0) < 4) return;
    const at = list.indexOf(couple.theme as ThemeId);
    if (at > 0) requestAnimationFrame(() => scrollTo(at, "instant"));
  }, [list]);

  useEffect(() => {
    preloadThemeFonts(list);
  }, [list]);

  const current = list[Math.min(index, list.length - 1)];
  const previewCouple = usePreviewCouple(couple, current ?? ("rose-elegance" as ThemeId));

  function scrollTo(i: number, behavior: ScrollBehavior = "smooth") {
    const rail = railRef.current;
    const card = rail?.children[i] as HTMLElement | undefined;
    if (!rail || !card) return;
    rail.scrollTo({ left: card.offsetLeft - (rail.clientWidth - card.clientWidth) / 2, behavior });
  }

  const onScroll = () => {
    const rail = railRef.current;
    if (!rail) return;
    const mid = rail.scrollLeft + rail.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(rail.children).forEach((el, i) => {
      const c = el as HTMLElement;
      const d = Math.abs(c.offsetLeft + c.clientWidth / 2 - mid);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    if (best !== index) setIndex(best);
  };

  const pickCat = (c: ThemeFamilyId | "all") => {
    setCat(c);
    setIndex(0);
    railRef.current?.scrollTo({ left: 0 });
  };

  const confirm = async () => {
    if (saving || !current) return;
    setSaving(true);
    try {
      await updateCouple({ theme: current });
      await setOnboardingStep(onboardingStepAfter(STEP));
      navigate({ to: "/onboarding/pret" });
    } catch {
      setSaving(false);
      toast.error("Le thème n'a pas pu être enregistré. Réessayez dans un instant.");
    }
  };

  const prevIndex = ONBOARDING_STEPS.indexOf(STEP) - 1;
  const def = current ? THEMES[current] : null;
  const premium = current ? available.tier(current) === "premium" : false;
  const tags = def
    ? [cats.find((c) => c.id === catalogFamilyOf(current!))?.label, def.mood].filter(Boolean)
    : [];
  const uniqTags = [...new Set(tags.flatMap((t) => String(t).split(" · ")))]
    .slice(0, 2)
    .join(" · ");

  return (
    <>
      <WizardTop step={onboardingStepNumber(STEP)} back={ONBOARDING_STEPS[prevIndex] ?? null} />
      <WizardTitle title="Choisissez votre thème" lead="Glissez pour comparer, agrandissez pour voir la page avec vos noms." />

      {cats.length > 1 ? (
        <div
          className="-mx-5 mt-3.5 flex gap-2 overflow-x-auto px-5 pb-1"
          role="group"
          aria-label="Catégories"
        >
          {[{ id: "all" as const, label: "Tous" }, ...cats].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={cat === c.id}
              onClick={() => pickCat(c.id)}
              className={cn(
                "flex h-11 shrink-0 items-center rounded-pilule border px-4 text-[14px] font-semibold",
                cat === c.id
                  ? "border-v3-ink bg-v3-ink text-white"
                  : "border-v3-border-soft bg-white",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      ) : null}

      {list.length === 0 ? (
        <div className="mt-6 rounded-[24px] border border-v3-border bg-white px-4 py-10 text-center text-[14px] text-v3-muted">
          {wizard.isPending
            ? "Chargement des thèmes…"
            : "Aucun thème n'est encore disponible pour ce type d'événement."}
        </div>
      ) : (
        <div className="relative -mx-5 mt-4">
          <div
            ref={railRef}
            onScroll={onScroll}
            className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-[calc(50%-140px)] pt-1 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-roledescription="carrousel"
            aria-label="Thèmes"
          >
            {list.map((id, i) => (
              <button
                key={id}
                type="button"
                onClick={() => (i === index ? setPreview(true) : scrollTo(i))}
                aria-label={`Thème ${THEMES[id].name}`}
                aria-pressed={i === index}
                className="w-[280px] shrink-0 snap-center transition-[transform,opacity] duration-300"
                style={{
                  transform: i === index ? "scale(1)" : "scale(.9)",
                  opacity: i === index ? 1 : 0.55,
                }}
              >
                <ThemeCard
                  id={id}
                  family={family}
                  couple={couple}
                  premium={available.tier(id) === "premium"}
                  compact={cats.length > 1}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPreview(true)}
            aria-label="Voir l'aperçu complet du thème"
            className="absolute bottom-10 left-[calc(50%-122px)] z-10 grid size-[54px] place-items-center rounded-full bg-white/90 shadow-[0_10px_30px_rgba(0,0,0,.18)] backdrop-blur"
          >
            <Expand size={20} aria-hidden="true" />
          </button>
        </div>
      )}

      {def ? (
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => scrollTo(index - 1)}
            disabled={index === 0}
            aria-label="Thème précédent"
            className="grid size-11 place-items-center rounded-full border border-v3-border bg-white disabled:opacity-35"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <div className="text-center" aria-live="polite">
            <b className="text-[18px] tracking-[-0.01em]">{def.name}</b>
            <div className="text-[13px] text-v3-muted">{uniqTags}</div>
          </div>
          <button
            type="button"
            onClick={() => scrollTo(index + 1)}
            disabled={index >= list.length - 1}
            aria-label="Thème suivant"
            className="grid size-11 place-items-center rounded-full border border-v3-border bg-white disabled:opacity-35"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {list.length > 1 && list.length <= 12 ? (
        <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
          {list.map((id, i) => (
            <span
              key={id}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: i === index ? 22 : 6,
                background: i === index ? "#16110F" : "#D8D0CA",
              }}
            />
          ))}
        </div>
      ) : list.length > 12 ? (
        <p
          className="mt-2 text-center text-[12.5px] font-semibold text-v3-muted"
          aria-hidden="true"
        >
          {index + 1} / {list.length}
        </p>
      ) : null}

      <WizardDock>
        <InkButton onClick={() => void confirm()} busy={saving} disabled={!current} arrow={false}>
          {def ? `Continuer avec ${def.name}` : "Continuer"}
        </InkButton>
        <p className="mt-2 text-center text-[12.5px] text-v3-muted">
          {premium
            ? "Thème Premium : essayez-le librement, vous choisirez l'offre à la publication"
            : "Inclus dans toutes les offres, modifiable à tout moment"}
        </p>
      </WizardDock>

      {preview && current ? (
        <ThemePreviewOverlay
          themeSlug={current}
          previewCouple={previewCouple}
          ceremonies={ceremonies}
          onClose={() => setPreview(false)}
          onConfirm={() => {
            setPreview(false);
            void confirm();
          }}
        />
      ) : null}
    </>
  );
}
