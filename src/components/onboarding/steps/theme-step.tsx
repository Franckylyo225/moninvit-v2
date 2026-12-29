import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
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
    // Seulement les thèmes en ligne : sans catalogue, mieux vaut n'en proposer aucun
    // que des thèmes retirés.
    (id) => THEMES[id] && byId.has(id) && fits(id),
  );
  return { list, tier: (id: ThemeId) => byId.get(id)?.tier ?? "standard" };
}

const still = () => media("(prefers-reduced-motion: reduce)");
const media = (q: string) => typeof window !== "undefined" && window.matchMedia(q).matches;

/** Amplitude et durée du petit glissement qui montre qu'il y a d'autres thèmes. */
const NUDGE_PX = 64;
const NUDGE_MS = 1500;

/** Sur téléphone, taille des thèmes qui attendent à côté de l'appareil. */
const SIDE_SCALE = 0.84;
/** Du bord de l'écran au thème voisin : le châssis (7 px) et un peu d'air. */
const SIDE_GAP = 19;
/** Part de l'écran du téléphone à parcourir du doigt pour changer de thème. */
const SWIPE_PART = 0.12;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Choix du thème dans un carrousel (maquette V3.05).
 *
 * Sur téléphone, un seul appareil fixe au centre (celui de l'aperçu sur
 * ordinateur) et les thèmes, sans bordure, qui défilent dans son écran chacun
 * à leur tour ; les suivants attendent de chaque côté. Catégories et flèches ne viennent qu'à partir de 1024 px. Partout, le
 * nom du thème n'est écrit que dans le bouton.
 */
export function ThemeStep({
  place,
  family,
  themes,
  loading,
  onRetry,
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
  /** Le catalogue n'a pas pu être lu : relancer. */
  onRetry?: () => void;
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
  const sidesRef = useRef<HTMLDivElement | null>(null);
  const settle = useRef(0);
  useEffect(() => () => window.clearTimeout(settle.current), []);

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
   * Sur ordinateur, les cartes voisines reculent et pâlissent. Sur téléphone,
   * les thèmes se suivent bord à bord dans l'écran, et ceux qui attendent de
   * part et d'autre glissent en même temps derrière l'appareil.
   */
  function paint() {
    const rail = railRef.current;
    if (!rail) return;
    const wide = media("(min-width: 1024px)");
    const shift = nudge.current;
    const mid = rail.scrollLeft + rail.clientWidth / 2;
    if (!wide && sidesRef.current) {
      const w = rail.clientWidth;
      const card = w * SIDE_SCALE;
      const at = (rail.scrollLeft + shift) / w - (list.length > 1 ? 1 : 0);
      for (const el of Array.from(sidesRef.current.children) as HTMLElement[]) {
        const d = Number(el.dataset.i) - at;
        const far = Math.abs(d);
        const first = w / 2 + SIDE_GAP + card / 2;
        const x = far <= 1 ? far * first : first + (far - 1) * (card + 12);
        el.style.transform = `translateX(calc(-50% + ${(Math.sign(d) * x).toFixed(2)}px))`;
      }
    }
    for (const el of Array.from(rail.children) as HTMLElement[]) {
      // On déplace l'image, pas la case : bouger la case ferait recaler le défilement.
      const image = el.firstElementChild as HTMLElement | null;
      if (image) image.style.transform = !wide && shift ? `translateX(${-shift}px)` : "";
      if (!wide) {
        el.style.transform = "";
        el.style.opacity = "";
        continue;
      }
      const d = (el.offsetLeft + el.clientWidth / 2 - mid) / (el.clientWidth + 14);
      const a = Math.min(1, Math.abs(d));
      el.style.transform = `scale(${1 - a * 0.1})`;
      el.style.opacity = String(1 - a * 0.45);
    }
  }

  useIsoLayoutEffect(() => {
    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [list, index]);

  // À l'arrivée sur téléphone, le carrousel s'écarte un instant vers le thème
  // suivant puis revient ; une seconde fois si personne n'a encore glissé.
  const many = list.length > 1;
  useEffect(() => {
    if (!many || media("(min-width: 1024px)") || still()) return;
    let raf = 0;
    const play = () => {
      const rail = railRef.current;
      if (touched.current || !rail) return;
      const t0 = performance.now();
      const tick = (now: number) => {
        if (touched.current) return;
        const t = Math.min(1, (now - t0) / NUDGE_MS);
        nudge.current = NUDGE_PX * Math.sin(Math.PI * t) ** 2;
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
  useIsoLayoutEffect(() => {
    if (started.current || list.length === 0) return;
    started.current = true;
    scrollTo(Math.max(0, startAt ? list.indexOf(startAt) : 0), "instant");
    paint();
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
    const card = rail?.querySelector<HTMLElement>(`[data-i="${i}"]`);
    if (!rail || !card) return;
    rail.scrollTo({ left: card.offsetLeft - (rail.clientWidth - card.clientWidth) / 2, behavior });
  }

  /**
   * Un petit glissement suffit : dès que le doigt a parcouru un peu de chemin,
   * le thème de départ ne retient plus le défilement, et le navigateur finit de
   * lui-même sur le voisin. Revenir en arrière avant de lâcher annule tout.
   */
  const from = useRef<HTMLElement | null>(null);
  const finger = useRef(false);
  const release = useRef(0);
  useEffect(() => () => window.clearTimeout(release.current), []);
  const hold = () => {
    if (from.current) from.current.style.scrollSnapAlign = "";
    from.current = null;
  };
  const grab = () => {
    window.clearTimeout(release.current);
    hold();
    const rail = railRef.current;
    if (!rail || media("(min-width: 1024px)")) return;
    finger.current = true;
    from.current = rail.children[Math.round(rail.scrollLeft / rail.clientWidth)] as HTMLElement;
  };
  const lean = () => {
    const rail = railRef.current;
    const card = from.current;
    if (!rail || !card) return;
    if (finger.current) {
      const part = Math.abs(rail.scrollLeft - card.offsetLeft) / rail.clientWidth;
      card.style.scrollSnapAlign = part > SWIPE_PART ? "none" : "";
      return;
    }
    window.clearTimeout(release.current);
    release.current = window.setTimeout(hold, 110);
  };
  const letGo = () => {
    finger.current = false;
    lean();
  };

  const onScroll = () => {
    const rail = railRef.current;
    if (!rail) return;
    paint();
    lean();
    const mid = rail.scrollLeft + rail.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    for (const c of Array.from(rail.children) as HTMLElement[]) {
      if (!c.clientWidth) continue;
      const d = Math.abs(c.offsetLeft + c.clientWidth / 2 - mid);
      if (d < dist) {
        dist = d;
        best = Number(c.dataset.i);
      }
    }
    window.clearTimeout(settle.current);
    if (best < 0 || best >= list.length) {
      // Sur le double d'un bout de liste : une fois l'image posée, on passe sans
      // que rien ne bouge au vrai thème, à l'autre bout.
      settle.current = window.setTimeout(() => {
        const real = (best + list.length) % list.length;
        flushSync(() => {
          setIndex(real);
          if (touched.current) setHint(false);
        });
        scrollTo(real, "instant");
        paint();
      }, 120);
      return;
    }
    if (best !== index) {
      setIndex(best);
      if (touched.current) setHint(false);
    }
  };

  const go = (i: number) => {
    touch();
    // Sur téléphone la liste tourne en boucle ; sur ordinateur elle a deux bouts.
    const loop = many && !media("(min-width: 1024px)") ? 1 : 0;
    scrollTo(Math.max(-loop, Math.min(list.length - 1 + loop, i)), still() ? "instant" : "smooth");
  };

  /** Le double d'un bout de liste, pour que les thèmes tournent en boucle. */
  const twin = (i: number) => {
    const id = list[(i + list.length) % list.length];
    return (
      <div
        data-i={i}
        aria-hidden="true"
        className="h-[var(--h)] w-[var(--w)] shrink-0 snap-center snap-always lg:hidden"
      >
        <ThemeCard
          id={id}
          family={family}
          couple={couple}
          premium={available.tier(id) === "premium"}
          eager
        />
      </div>
    );
  };

  // Un geste commencé à côté du téléphone change aussi de thème.
  const swipeFrom = useRef<number | null>(null);

  const pickCat = (c: ThemeFamilyId | "all") => {
    setCat(c);
    setIndex(0);
    railRef.current?.scrollTo({ left: 0 });
  };

  const confirm = () => {
    if (!busy && current) onSubmit(current);
  };

  const def = current ? THEMES[current] : null;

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
          {loading ? (
            "Chargement des thèmes…"
          ) : themes.length === 0 && onRetry ? (
            <div role="alert">
              <b className="block text-[16px] text-v3-ink">Les thèmes ne se chargent pas</b>
              <p className="mt-1">Vérifiez votre connexion, puis réessayez.</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex h-11 items-center rounded-pilule bg-v3-ink px-5 text-[14px] font-bold text-white"
              >
                Réessayer
              </button>
            </div>
          ) : (
            "Aucun thème n'est encore disponible pour ce type d'événement."
          )}
        </div>
      ) : (
        <div
          className={cn(
            "relative -mx-5 mt-1 touch-pan-y lg:mt-4 lg:touch-auto",
            // Téléphone : la vignette entière (585 × 1266) sur toute la hauteur libre.
            "[--h:clamp(320px,min(calc(100dvh-282px),140vw),700px)] [--w:calc(var(--h)*0.4621)]",
            // Sous 360 px, le titre passe sur deux lignes.
            "max-[359px]:[--h:clamp(300px,calc(100dvh-316px),600px)]",
            "lg:[--w:280px]",
            cats.length > 1
              ? "lg:[--h:clamp(340px,calc(100dvh-376px),580px)]"
              : "lg:[--h:clamp(380px,calc(100dvh-314px),580px)]",
          )}
          onPointerDown={(e) => {
            const inside = railRef.current?.contains(e.target as Node);
            swipeFrom.current = inside || e.pointerType === "mouse" ? null : e.clientX;
          }}
          onPointerUp={(e) => {
            const start = swipeFrom.current;
            swipeFrom.current = null;
            if (start === null || Math.abs(e.clientX - start) < 18) return;
            go(index + (e.clientX < start ? 1 : -1));
          }}
        >
          {/* Les autres thèmes, sans bordure, de part et d'autre du téléphone. */}
          <div
            ref={sidesRef}
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[calc(var(--h)+50px)] overflow-hidden lg:hidden"
          >
            {(many ? [-3, -2, -1, 0, 1, 2, 3] : []).map((step) => {
              const i = index + step;
              const id = list[((i % list.length) + list.length) % list.length];
              return (
                <div
                  key={i}
                  data-i={i}
                  onClick={() => go(i)}
                  className="absolute left-1/2 rounded-[calc(var(--w)*0.11)] shadow-[0_12px_26px_-6px_rgba(22,17,15,.28)] will-change-transform"
                  style={{
                    top: `calc(18px + var(--h) * ${(1 - SIDE_SCALE) / 2})`,
                    width: `calc(var(--w) * ${SIDE_SCALE})`,
                    height: `calc(var(--h) * ${SIDE_SCALE})`,
                  }}
                >
                  <ThemeCard id={id} family={family} couple={couple} premium={false} eager />
                </div>
              );
            })}
          </div>
          {/* Le téléphone : l'écran éteint derrière les thèmes, le châssis devant. */}
          <span
            aria-hidden="true"
            className="absolute top-[18px] left-1/2 h-[var(--h)] w-[var(--w)] -translate-x-1/2 rounded-[calc(var(--w)*0.14)] bg-[#0E0B0A] shadow-[0_26px_50px_-14px_rgba(22,17,15,.55)] lg:hidden"
          />
          <div
            ref={railRef}
            onScroll={onScroll}
            onPointerDown={touch}
            onTouchStart={grab}
            onTouchEnd={letGo}
            onTouchCancel={letGo}
            onWheel={touch}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              e.preventDefault();
              go(index + (e.key === "ArrowRight" ? 1 : -1));
            }}
            className="relative mx-auto mt-[18px] mb-8 flex h-[var(--h)] w-[var(--w)] snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[calc(var(--w)*0.14)] [scrollbar-width:none] lg:m-0 lg:h-auto lg:w-auto lg:gap-3.5 lg:overscroll-x-auto lg:rounded-none lg:px-[calc(50%-var(--w)/2)] lg:pt-1 lg:pb-6 [&::-webkit-scrollbar]:hidden"
            aria-roledescription="carrousel"
            aria-label="Thèmes"
          >
            {many ? twin(-1) : null}
            {list.map((id, i) => (
              <button
                key={id}
                data-i={i}
                type="button"
                onClick={() => (i === index ? setPreview(true) : go(i))}
                aria-label={`Thème ${THEMES[id].name}`}
                aria-pressed={i === index}
                className="h-[var(--h)] w-[var(--w)] shrink-0 snap-center snap-always will-change-transform lg:snap-normal lg:rounded-[32px] lg:shadow-[0_24px_50px_rgba(22,17,15,.18)]"
              >
                <ThemeCard
                  id={id}
                  family={family}
                  couple={couple}
                  premium={available.tier(id) === "premium"}
                  eager={Math.abs(i - index) <= 3}
                />
              </button>
            ))}
            {many ? twin(list.length) : null}
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[18px] left-1/2 z-[1] h-[var(--h)] w-[var(--w)] -translate-x-1/2 rounded-[calc(var(--w)*0.14)] shadow-[0_0_0_1.5px_#0E0B0A,0_0_0_5.5px_#2E2A28,0_0_0_6.5px_#6B6561,0_0_0_7px_#1F1C1B] lg:hidden"
          >
            <span className="absolute top-[2.2%] left-1/2 h-[calc(var(--w)*0.065)] w-[24%] -translate-x-1/2 rounded-full bg-[#0E0B0A]" />
            <span className="absolute top-[18%] -left-[9px] h-[5%] w-[3px] rounded-sm bg-[#3A3633]" />
            <span className="absolute top-[26%] -left-[9px] h-[9%] w-[3px] rounded-sm bg-[#3A3633]" />
            <span className="absolute top-[24%] -right-[9px] h-[11%] w-[3px] rounded-sm bg-[#3A3633]" />
          </span>
          {many
            ? ([-1, 1] as const).map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => go(index + step)}
                  disabled={step < 0 ? index === 0 : index >= list.length - 1}
                  aria-label={step < 0 ? "Thème précédent" : "Thème suivant"}
                  className={cn(
                    "absolute top-[calc(4px+var(--h)/2-22px)] z-10 hidden size-11 place-items-center rounded-full border border-v3-border bg-white shadow-[0_8px_22px_rgba(22,17,15,.14)] disabled:opacity-35 lg:grid",
                    step < 0 ? "left-5" : "right-5",
                  )}
                >
                  {step < 0 ? (
                    <ChevronLeft size={20} aria-hidden="true" />
                  ) : (
                    <ChevronRight size={20} aria-hidden="true" />
                  )}
                </button>
              ))
            : null}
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

      <WizardDock>
        <InkButton onClick={confirm} busy={busy} disabled={!current} arrow={false}>
          {def ? `Continuer avec ${def.name}` : "Continuer"}
        </InkButton>
        <p className="sr-only" aria-live="polite">
          {def ? `Thème ${def.name}, ${index + 1} sur ${list.length}` : ""}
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
