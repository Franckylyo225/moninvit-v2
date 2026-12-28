import { useEffect, useRef, type ReactNode } from "react";

/**
 * Les décors des thèmes tournent sans fin (soleils, pétales, étoiles). Hors de
 * l'écran, ils continuaient d'être redessinés à chaque image et faisaient
 * saccader le défilement des petits téléphones : ils s'arrêtent quand on ne les
 * voit pas et reprennent où ils en étaient.
 */
function pauseHiddenAnimations(root: HTMLElement | null) {
  if (!root || !("getAnimations" in root) || typeof IntersectionObserver === "undefined") return;
  const groups = new Map<Element, Set<Animation>>();
  const visible = new WeakMap<Element, boolean>();
  const apply = (box: Element) => {
    const on = visible.get(box);
    if (on === undefined) return;
    groups.get(box)?.forEach((a) => {
      if (on && a.playState === "paused") a.play();
      else if (!on && a.playState === "running") a.pause();
    });
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        visible.set(e.target, e.isIntersecting);
        apply(e.target);
      }
    },
    { rootMargin: "200px" },
  );
  const seen = new WeakSet<Animation>();
  const scan = () => {
    // `root` est en display: contents ; ses enfants portent les animations.
    for (const a of root.getAnimations({ subtree: true })) {
      if (seen.has(a) || a.effect?.getTiming().iterations !== Infinity) continue;
      const el = (a.effect as KeyframeEffect).target;
      if (!el || a.playState !== "running") continue;
      seen.add(a);
      // Dans un dessin SVG, c'est le dessin entier qu'on surveille.
      const box = el.closest("svg")?.parentElement ?? el.parentElement ?? el;
      const group = groups.get(box);
      if (group) {
        group.add(a);
        apply(box);
      } else {
        groups.set(box, new Set([a]));
        io.observe(box);
      }
    }
  };
  scan();
  // Certaines animations démarrent après l'ouverture ou avec une section.
  const timer = window.setInterval(scan, 3000);
  return () => {
    window.clearInterval(timer);
    io.disconnect();
  };
}

/**
 * Wraps children and progressively reveals descendant <section> elements
 * (and their direct children, in cascade) with an elegant fade-up animation
 * as they enter the viewport. Respects prefers-reduced-motion.
 *
 * Opt out of an element with `data-no-reveal`.
 */
export function RevealOnScroll({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const sections = Array.from(
      root.querySelectorAll<HTMLElement>("section, [data-reveal]"),
    ).filter((el) => !el.closest("[data-no-reveal]"));

    if (prefersReduced) {
      sections.forEach((el) => el.classList.add("reveal-in"));
      return;
    }

    const isMobile = window.innerWidth < 768;
    const step = isMobile ? 90 : 120;

    const targets: HTMLElement[] = [];

    sections.forEach((section, i) => {
      section.classList.add("reveal-init");
      section.style.setProperty("--reveal-delay", `${Math.min(i * 60, 240)}ms`);
      targets.push(section);

      // Cascade on the section's direct children (max 8 animated at once).
      const kids = Array.from(section.children).filter(
        (c): c is HTMLElement =>
          c instanceof HTMLElement &&
          !c.hasAttribute("data-no-reveal") &&
          !c.matches("script, style, canvas, audio, video"),
      );
      if (kids.length < 2 || kids.length > 8) return;
      kids.forEach((kid, k) => {
        kid.classList.add("reveal-child-init");
        kid.style.setProperty("--reveal-delay", `${k * step}ms`);
        targets.push(kid);
      });
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: isMobile ? 0.08 : 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [children]);

  useEffect(() => pauseHiddenAnimations(rootRef.current), []);

  return (
    <div ref={rootRef} className="contents">
      {children}
    </div>
  );
}
