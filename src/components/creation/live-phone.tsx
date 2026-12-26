import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

const DESIGN_WIDTH = 390;

/**
 * Le téléphone graphite du site, avec l'invitation en cours dedans. La page
 * vit dans une iframe : elle a la largeur d'un vrai téléphone, on la fait
 * défiler, et elle suit chaque lettre tapée à côté.
 */
export function LivePhone() {
  const screen = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 326, h: 700 });
  const [live, setLive] = useState(false);

  useLayoutEffect(() => {
    const el = screen.current;
    if (!el) return;
    const fit = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    // `onLoad` peut manquer sur une iframe servie depuis le cache.
    const t = window.setTimeout(() => setLive(true), 6000);
    return () => window.clearTimeout(t);
  }, []);

  const scale = box.w / DESIGN_WIDTH;
  return (
    <div className="relative aspect-[340/712] h-[min(712px,calc(100dvh-150px))] rounded-[54px] bg-[linear-gradient(150deg,#4A4643_0%,#1F1C1B_42%,#2E2A28_70%,#45413E_100%)] p-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,.22),inset_0_0_0_2.5px_rgba(0,0,0,.35),0_2px_4px_rgba(22,17,15,.18),0_50px_90px_-36px_rgba(22,17,15,.6)]">
      <span
        aria-hidden="true"
        className="absolute top-[18%] -left-[3px] h-9 w-[3px] rounded-sm bg-[#3A3633]"
      />
      <span
        aria-hidden="true"
        className="absolute top-[26%] -left-[3px] h-16 w-[3px] rounded-sm bg-[#3A3633]"
      />
      <span
        aria-hidden="true"
        className="absolute top-[24%] -right-[3px] h-20 w-[3px] rounded-sm bg-[#3A3633]"
      />
      <div
        ref={screen}
        className="relative size-full overflow-hidden rounded-[46px] bg-white shadow-[0_0_0_1.5px_#0E0B0A]"
      >
        {!live ? (
          <div className="absolute inset-0 grid place-items-center text-v3-muted">
            <Loader2 className="size-6 animate-spin" aria-hidden="true" />
          </div>
        ) : null}
        <iframe
          title="Votre invitation, en direct"
          src="/theme-thumb/brouillon"
          onLoad={() => window.setTimeout(() => setLive(true), 500)}
          className="absolute top-0 left-0 origin-top-left border-0 transition-opacity duration-500"
          style={{
            width: DESIGN_WIDTH,
            height: Math.ceil(box.h / scale),
            transform: `scale(${scale})`,
            opacity: live ? 1 : 0,
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-1/2 h-[21px] w-[78px] -translate-x-1/2 rounded-full bg-[#0E0B0A]"
        />
      </div>
    </div>
  );
}
