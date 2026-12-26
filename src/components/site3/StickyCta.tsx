import * as React from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { hasStarted, useCreation } from "@/lib/creation-draft";

/**
 * Bouton « Commencer gratuitement » qui suit le défilement, en bas de l'écran
 * (inspiré de la pastille « Rejoignez-nous » de whoop.com).
 *
 * Un seul bouton principal par écran : il se retire, en glissant vers le bas,
 * dès qu'un autre bouton vers la création est visible (en-tête, héros, offres,
 * appel final) ou que le pied de page arrive. Il n'apparaît pas sur les pages
 * légales ni sur la page d'accueil du parcours de création.
 */
const HIDDEN_ON = [
  "/bienvenue",
  "/mentions-legales",
  "/politique-de-confidentialite",
  "/termes-et-conditions",
  "/conditions-generales-de-vente",
];

export function StickyCta() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const ref = React.useRef<HTMLAnchorElement>(null);
  const [show, setShow] = React.useState(false);
  // Une invitation commencée et pas encore enregistrée : on y ramène.
  const draft = useCreation();
  const enabled = !HIDDEN_ON.includes(pathname);

  React.useEffect(() => {
    setShow(false);
    if (!enabled || typeof IntersectionObserver === "undefined") return;
    const self = ref.current;
    const inView = new Set<Element>();
    const update = () => setShow(window.scrollY > 240 && inView.size === 0);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inView.add(e.target);
          else inView.delete(e.target);
        }
        update();
      },
      // Un bouton à moitié sorti par le bas compte encore comme visible.
      { rootMargin: "0px 0px 80px 0px" },
    );
    const watch = () => {
      io.disconnect();
      inView.clear();
      document
        .querySelectorAll('.site3 a.btn[href^="/creer"], .site3 footer')
        .forEach((el) => el !== self && io.observe(el));
    };
    // La page vient d'être rendue : on attend la fin de la mise en page.
    const raf = requestAnimationFrame(watch);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [pathname, enabled]);

  if (!enabled) return null;

  return (
    <Link
      ref={ref}
      to="/creer"
      className={`btn b-acc s3-sticky-cta${show ? " on" : ""}`}
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
    >
      {hasStarted(draft) ? "Reprendre mon invitation" : "Commencer gratuitement"}
    </Link>
  );
}
