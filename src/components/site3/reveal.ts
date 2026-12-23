/**
 * Révélation au défilement pour le site vitrine.
 *
 * - Le haut de page (première section) a son entrée en CSS pur (site3.css),
 *   jouée dès le premier affichage : rien à faire ici.
 * - Pour le reste, on repère les blocs de contenu (enfants des conteneurs
 *   `.wrap` et des grilles `.g`), on ne garde que les plus hauts dans
 *   l'arbre, et on masque seulement ceux qui sont encore sous l'écran :
 *   jamais de contenu visible qui disparaît puis réapparaît.
 * - Une fois révélé, l'élément perd ses classes pour retrouver ses effets
 *   de survol normaux.
 */
export function setupReveal(root: HTMLElement): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const first = root.firstElementChild;
  const candidates = Array.from(root.querySelectorAll<HTMLElement>(".wrap > *, .g > *")).filter(
    (el) => !el.classList.contains("g") && !(first && first.contains(el)) && !el.closest(".s3mq"),
  );
  const set = new Set(candidates);
  const targets = candidates.filter((el) => {
    for (let p = el.parentElement; p && p !== root; p = p.parentElement)
      if (set.has(p)) return false;
    return true;
  });

  const vh = window.innerHeight;
  const hidden: HTMLElement[] = [];
  for (const el of targets) {
    if (el.getBoundingClientRect().top < vh * 0.92) continue; // déjà à l'écran
    const parent = el.parentElement;
    const inGrid = parent?.classList.contains("g");
    const idx = inGrid ? Array.prototype.indexOf.call(parent!.children, el) : 0;
    el.style.setProperty("--rv-d", `${Math.min(idx, 5) * 80}ms`);
    el.classList.add("s3rv");
    hidden.push(el);
  }
  if (!hidden.length) return () => {};

  const timers = new Set<number>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        io.unobserve(el);
        el.classList.add("s3in");
        const delay = parseFloat(el.style.getPropertyValue("--rv-d")) || 0;
        const t = window.setTimeout(() => {
          el.classList.remove("s3rv", "s3in");
          el.style.removeProperty("--rv-d");
          timers.delete(t);
        }, delay + 950);
        timers.add(t);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  hidden.forEach((el) => io.observe(el));

  return () => {
    io.disconnect();
    timers.forEach((t) => window.clearTimeout(t));
    hidden.forEach((el) => {
      el.classList.remove("s3rv", "s3in");
      el.style.removeProperty("--rv-d");
    });
  };
}
