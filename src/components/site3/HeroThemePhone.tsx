import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { isLightDevice } from "@/lib/light-device";

/**
 * Téléphone du hero : un vrai thème (Wax Soleils par défaut), avec son cercle de soleil
 * qui tourne, et la photo du visuel du hero. L'image d'attente
 * (public/images/hero-wax-soleils.webp) est une capture de cette même page. La capture s'affiche tout de suite ; la page vivante (iframe de
 * /theme-thumb) se charge une fois l'accueil prêt et prend le relais en fondu.
 */
const DESIGN_WIDTH = 390;

type Props = {
  /** Slug du thème rendu par /theme-thumb. */
  theme?: string;
  /** Nom lisible du thème, pour le titre de l'iframe. */
  themeName?: string;
  /** Capture de la même page, affichée tout de suite. */
  poster?: string;
  /** La photo du grand visuel derrière le téléphone (.ph-mariage). */
  photo?: string;
  /** Écrans posés par-dessus la page vivante (les autres thèmes du hero de l'accueil). */
  children?: ReactNode;
};

export function HeroThemePhone({
  theme = "wax-soleils",
  themeName = "Wax Soleils",
  poster = "/images/hero-wax-soleils.webp",
  photo = "/media/evt-mariage.webp",
  children,
}: Props = {}) {
  const screenRef = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState({ w: 256, h: 546 });
  const [mount, setMount] = useState(false);
  const [live, setLive] = useState(false);

  useLayoutEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const fit = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Après le chargement de la page, pendant un moment calme : le hero reste rapide.
  useEffect(() => {
    // La page vivante est un second site entier : un petit téléphone garde la capture.
    if (isLightDevice()) return;
    let idle = 0;
    let timer = 0;
    const start = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number })
        .requestIdleCallback;
      if (ric) idle = ric(() => setMount(true));
      else timer = window.setTimeout(() => setMount(true), 600);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(timer);
      (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(idle);
    };
  }, []);

  const scale = box.w / DESIGN_WIDTH;

  return (
    <span className="s3hp" aria-hidden="true">
      <span className="s3hp-btn s3hp-btn-a" />
      <span className="s3hp-btn s3hp-btn-b" />
      <span className="s3hp-btn s3hp-btn-c" />
      <span ref={screenRef} className="s3hp-screen">
        <img src={poster} alt="" width={585} height={1266} fetchPriority="high" />
        {mount && (
          <iframe
            title={`Exemple d'invitation, thème ${themeName}`}
            src={`/theme-thumb/${theme}?photo=${encodeURIComponent(photo)}`}
            tabIndex={-1}
            scrolling="no"
            loading="eager"
            onLoad={() => window.setTimeout(() => setLive(true), 700)}
            style={{
              width: DESIGN_WIDTH,
              height: Math.ceil(box.h / scale),
              transform: `scale(${scale})`,
              opacity: live ? 1 : 0,
            }}
          />
        )}
        {children}
        <span className="s3hp-island" />
      </span>
    </span>
  );
}
