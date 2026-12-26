import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, Expand } from "lucide-react";
import type { useWedding, ThemeId } from "@/lib/wedding-store";
import {
  THEMES,
  THEME_FAMILIES,
  THEME_ORDER,
  catalogFamilyOf,
  themeFitsFamily,
  type ThemeFamilyId,
} from "@/lib/wedding-theme";
import { preloadThemeFonts } from "@/hooks/use-wedding-fonts";
import type { WizardTheme } from "@/lib/onboarding.functions";
import {
  InkButton,
  WizardDock,
  WizardTitle,
  WizardTop,
  type WizardFamily,
  type WizardPlace,
} from "@/components/onboarding/wizard-ui";
import { ThemePreviewOverlay, usePreviewCouple } from "@/components/onboarding/theme-preview";
import { ThemeCard } from "@/components/onboarding/theme-card";
import { themeFamiliesFor } from "@/lib/event-family";
import { cn } from "@/lib/utils";

/**
 * Les thèmes proposés pour un type d'événement. Même règle que l'onglet Thème
 * de l'éditeur : un thème doit être publié en base et convenir à la famille.
 */
export function themesForFamily(themes: readonly WizardTheme[], family: WizardFamily) {
  const byId = new Map(themes.map((t) => [t.id, t]));
  const fits = (id: ThemeId) => {
    const fams = byId.get(id)?.families;
    if (fams && fams.length) return themeFamiliesFor(family).some((f) => fams.includes(f));
    return themeFitsFamily(id, family);
  };
  const list = THEME_ORDER.filter(
    (id) => THEMES[id] && (byId.size === 0 || byId.has(id)) && fits(id),
  );
  return { list, tier: (id: ThemeId) => byId.get(id)?.tier ?? "standard" };
}

const still = () => media("(prefers-reduced-motion: reduce)");
const media = (q: string) => typeof window !== "undefined" && window.matchMedia(q).matches;

/** Amplitude et durée du petit glissement qui montre qu'il y a d'autres thèmes. */
const NUDGE_PX = 74;
const NUDGE_MS = 1500;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Choix du thème dans un carrousel (maquette V3.05).
 *
 * Sur téléphone, l'écran se réduit à l'essentiel : les thèmes entiers, en
 * portrait, et le bouton qui porte le nom du thème. Catégories, flèches et
 * mentions ne reviennent qu'à partir de 1024 px, où la place ne manque pas.
 */
export function ThemeStep({
  place,
  family,
  themes,
  loading,
  couple,
  ceremonies,
  startAt,
  busy,
  onLook,
  onSubmit,
}: {
  place: WizardPlace;
  family: WizardFamily;
  themes: readonly WizardTheme[];
  loading?: boolean;
  couple: ReturnType<typeof useWedding>["couple"];
  ceremonies: ReturnType<typeof useWedding>["ceremonies"];
  /** Le thème déjà choisi : le carrousel s'ouvre dessus. */
  startAt?: ThemeId | null;
  busy?: boolean;
  /** Le thème au centre du carrousel. */
  onLook?: (theme: ThemeId) => void;
  onSubmit: (theme: ThemeId) => void;
}) {
  // Tant que le catalogue charge, pas de liste provisoire : le carrousel se
  // calerait dessus et n'ouvrirait plus sur le thème déjà choisi.
  const available = useMemo(() => {
    const all = themesForFamily(themes, family);
    return loading ? { ...all, list: [] } : all;
  }, [themes, family, loading]);

  const [cat, setCat] = useState<ThemeFamilyId | "all">("all");
  const cats = THEME_FAMILIES.filter((f) =>
    available.list.some((id) => catalogFamilyOf(id) === f.id),
  );
  const list =
    cat === "all" ? available.list : available.list.filter((id) => catalogFamilyOf(id) === cat);

  const [index, setIndex] = useState(0);
  const [preview, setPreview] = useState(false);
  const railRef = useRef<HTMLDivElement | null>(null);

  // L'invitation à glisser : elle disparaît au premier geste.
  const [hint, setHint] = useState(true);
  const nudge = useRef(0);
  const touched = useRef(false);
  const touch = () => {
    touched.current = true;
    if (nudge.current) {
      nudge.current = 0;
      paint();
    }
  };

  /**
   * La profondeur du carrousel suit le doigt : la carte du centre est droite et
   * nette, ses voisines pivotent et reculent à mesure qu'elles s'éloignent.
   */
  function paint() {
    const rail = railRef.current;
    if (!rail) return;
    const wide = media("(min-width: 1024px)");
    const flat = wide || still();
    const shift = nudge.current;
    const mid = rail.scrollLeft + rail.clientWidth / 2 + shift;
    for (const el of Array.from(rail.children) as HTMLElement[]) {
      const d = (el.offsetLeft + el.clientWidth / 2 - mid) / (el.clientWidth + 14);
      const c = Math.max(-1, Math.min(1, d));
      const a = Math.abs(c);
      const turn = flat ? 0 : -c * 16;
      el.style.transform = `translateX(${-shift - (wide ? 0 : c * 18)}px) perspective(900px) rotateY(${turn}deg) scale(${1 - a * 0.1})`;
      el.style.opacity = String(1 - a * (wide ? 0.45 : 0.25));
    }
  }

  useIsoLayoutEffect(() => {
    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [list]);

  // À l'arrivée sur téléphone, le carrousel s'écarte un instant vers le thème
  // suivant puis revient ; une seconde fois si personne n'a encore glissé.
  const many = list.length > 1;
  useEffect(() => {
    if (!many || media("(min-width: 1024px)") || still()) return;
    let raf = 0;
    const play = () => {
      const rail = railRef.current;
      if (touched.current || !rail) return;
      const atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
      const t0 = performance.now();
      const tick = (now: number) => {
        if (touched.current) return;
        const t = Math.min(1, (now - t0) / NUDGE_MS);
        nudge.current = (atEnd ? -1 : 1) * NUDGE_PX * Math.sin(Math.PI * t) ** 2;
        if (t === 1) nudge.current = 0;
        paint();
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const timers = [window.setTimeout(play, 700), window.setTimeout(play, 5200)];
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      cancelAnimationFrame(raf);
      nudge.current = 0;
    };
  }, [many]);

  // À l'arrivée, le carrousel s'ouvre sur le thème déjà choisi s'il est proposé.
  const started = useRef(false);
  useEffect(() => {
    if (started.current || list.length === 0) return;
    started.current = true;
    const at = startAt ? list.indexOf(startAt) : -1;
    if (at > 0) requestAnimationFrame(() => scrollTo(at, "instant"));
  }, [list]);

  useEffect(() => {
    preloadThemeFonts(list);
  }, [list]);

  const current = list[Math.min(index, list.length - 1)];
  useEffect(() => {
    if (current && started.current) onLook?.(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);
  const previewCouple = usePreviewCouple(couple, current ?? ("rose-elegance" as ThemeId), family);

  function scrollTo(i: number, behavior: ScrollBehavior = "smooth") {
    const rail = railRef.current;
    const card = rail?.children[i] as HTMLElement | undefined;
    if (!rail || !card) return;
    rail.scrollTo({ left: card.offsetLeft - (rail.clientWidth - card.clientWidth) / 2, behavior });
  }

  const onScroll = () => {
    const rail = railRef.current;
    if (!rail) return;
    paint();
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
    if (best !== index) {
      setIndex(best);
      if (touched.current) setHint(false);
    }
  };

  const go = (i: number) => {
    touch();
    scrollTo(Math.max(0, Math.min(list.length - 1, i)), still() ? "instant" : "smooth");
  };

  const pickCat = (c: ThemeFamilyId | "all") => {
    setCat(c);
    setIndex(0);
    railRef.current?.scrollTo({ left: 0 });
  };

  const confirm = () => {
    if (!busy && current) onSubmit(current);
  };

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
      <WizardTop {...place} />
      <WizardTitle
        title="Choisissez votre thème"
        lead={
          <span className="hidden lg:inline">
            Glissez pour comparer, agrandissez pour voir la page avec vos noms.
          </span>
        }
      />

      {cats.length > 1 ? (
        <div
          className="-mx-5 mt-3.5 hidden gap-2 overflow-x-auto px-5 pb-1 lg:flex"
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
          {loading
            ? "Chargement des thèmes…"
            : "Aucun thème n'est encore disponible pour ce type d'événement."}
        </div>
      ) : (
        <div
          className={cn(
            "relative -mx-5 mt-1 lg:mt-4",
            // Téléphone : la vignette entière (585 × 1266) sur toute la hauteur libre.
            "[--h:clamp(320px,min(calc(100dvh-268px),151vw),700px)] [--w:calc(var(--h)*0.4621)]",
            // Sous 360 px, le titre passe sur deux lignes.
            "max-[359px]:[--h:clamp(300px,calc(100dvh-302px),600px)]",
            "lg:[--w:280px]",
            cats.length > 1
              ? "lg:[--h:clamp(340px,calc(100dvh-472px),480px)]"
              : "lg:[--h:clamp(380px,calc(100dvh-410px),480px)]",
          )}
        >
          <div
            ref={railRef}
            onScroll={onScroll}
            onPointerDown={touch}
            onWheel={touch}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              e.preventDefault();
              go(index + (e.key === "ArrowRight" ? 1 : -1));
            }}
            className="relative flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-[calc(50%-var(--w)/2)] pt-3 pb-8 [scrollbar-width:none] lg:pt-1 lg:pb-6 [&::-webkit-scrollbar]:hidden"
            aria-roledescription="carrousel"
            aria-label="Thèmes"
          >
            {list.map((id, i) => (
              <button
                key={id}
                type="button"
                onClick={() => (i === index ? setPreview(true) : go(i))}
                aria-label={`Thème ${THEMES[id].name}`}
                aria-pressed={i === index}
                className="h-[var(--h)] w-[var(--w)] shrink-0 snap-center rounded-[34px] bg-[linear-gradient(150deg,#4A4643_0%,#1F1C1B_42%,#2E2A28_70%,#45413E_100%)] p-[5px] shadow-[0_10px_20px_rgba(22,17,15,.2)] will-change-transform lg:rounded-[32px] lg:bg-none lg:p-0 lg:shadow-[0_24px_50px_rgba(22,17,15,.18)]"
              >
                <span className="block h-full rounded-[29px] lg:rounded-[32px]">
                  <ThemeCard
                    id={id}
                    family={family}
                    couple={couple}
                    premium={available.tier(id) === "premium"}
                    eager={Math.abs(i - index) <= 3}
                  />
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPreview(true)}
            aria-label="Voir l'aperçu complet du thème"
            className={cn(
              "absolute bottom-[46px] left-1/2 z-10 grid size-11 -translate-x-1/2 place-items-center rounded-full bg-white/90 shadow-[0_10px_30px_rgba(0,0,0,.18)] backdrop-blur transition-opacity duration-300",
              "lg:bottom-10 lg:left-[calc(50%-122px)] lg:size-[54px] lg:translate-x-0 lg:opacity-100",
              hint && many ? "opacity-0" : "opacity-100",
            )}
          >
            <Expand size={19} aria-hidden="true" />
          </button>
          {many ? (
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute bottom-[46px] left-1/2 z-10 flex h-11 -translate-x-1/2 items-center gap-1.5 rounded-pilule border border-white/25 bg-v3-ink/75 pr-5 pl-3.5 text-[14px] font-semibold text-white shadow-[0_10px_30px_rgba(0,0,0,.25)] backdrop-blur-md transition-opacity duration-300 lg:hidden",
                hint ? "opacity-100" : "opacity-0",
              )}
            >
              <ChevronsLeft size={18} className="animate-swipe-hint" />
              Glissez
            </span>
          ) : null}
        </div>
      )}

      {def ? (
        <div className="hidden items-center justify-between lg:flex">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label="Thème précédent"
            className="grid size-11 place-items-center rounded-full border border-v3-border bg-white disabled:opacity-35"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <div className="text-center">
            <b className="text-[18px] tracking-[-0.01em]">{def.name}</b>
            <div className="text-[13px] text-v3-muted">{uniqTags}</div>
          </div>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index >= list.length - 1}
            aria-label="Thème suivant"
            className="grid size-11 place-items-center rounded-full border border-v3-border bg-white disabled:opacity-35"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {list.length > 1 && list.length <= 12 ? (
        <div className="mt-3 hidden justify-center gap-1.5 lg:flex" aria-hidden="true">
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
          className="mt-2 hidden text-center text-[12.5px] font-semibold text-v3-muted lg:block"
          aria-hidden="true"
        >
          {index + 1} / {list.length}
        </p>
      ) : null}

      <WizardDock>
        <InkButton onClick={confirm} busy={busy} disabled={!current} arrow={false}>
          {def ? `Continuer avec ${def.name}` : "Continuer"}
        </InkButton>
        <p className="sr-only" aria-live="polite">
          {def ? `Thème ${def.name}, ${index + 1} sur ${list.length}` : ""}
        </p>
        <p className="mt-2 hidden text-center text-[12.5px] text-v3-muted lg:block">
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
            confirm();
          }}
        />
      ) : null}
    </>
  );
}
