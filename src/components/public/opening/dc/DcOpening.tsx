import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { dcEntry, dcVariantFor } from "./families";
import type { DcModel } from "./types";
import { dcValues, type DcEventData } from "./values";

/**
 * Rendu d'une page d'ouverture de maquette (voir scripts/convert-dc-opening.mjs).
 *
 * La couverture est du HTML statique de la maquette : on l'injecte une fois,
 * textes déjà échappés, puis on joue son animation en passant chaque élément
 * marqué data-s de son style « fermé » à son style « ouvert », comme le
 * faisait la maquette. La scène garde la taille dessinée (390 × 844) et est
 * mise à l'échelle de l'écran.
 */

const W = 390;
const H = 844;

const cache = new Map<string, DcModel>();

function useDcModel(id: string | null): DcModel | null {
  const [model, setModel] = useState<DcModel | null>(() => (id ? (cache.get(id) ?? null) : null));
  useEffect(() => {
    if (!id) return;
    const hit = cache.get(id);
    if (hit) {
      setModel(hit);
      return;
    }
    let alive = true;
    void dcEntry(id)
      ?.load()
      .then((m) => {
        cache.set(id, m.default);
        if (alive) setModel(m.default);
      });
    return () => {
      alive = false;
    };
  }, [id]);
  return model && model.id === id ? model : null;
}

/** Polices et styles d'un modèle, ajoutés une seule fois à la page. */
function useModelAssets(model: DcModel | null) {
  useLayoutEffect(() => {
    if (!model || typeof document === "undefined") return;
    const styleId = `dc-op-${model.id}`;
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = model.css;
      document.head.appendChild(style);
    }
    for (const href of model.fonts) {
      if (document.querySelector(`link[data-dc-font="${CSS.escape(href)}"]`)) continue;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.dataset.dcFont = href;
      document.head.appendChild(link);
    }
    if (!document.getElementById("dc-op-thumb")) {
      const style = document.createElement("style");
      style.id = "dc-op-thumb";
      // Vignettes : l'état final des apparitions, sans animation ni transition.
      style.textContent =
        ".dc-op-thumb *{animation-play-state:paused!important;animation-delay:-30s!important;transition:none!important}";
      document.head.appendChild(style);
    }
  }, [model]);
}

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * Chaque texte variable (data-fit) est d'abord mesuré avec la valeur de la
 * maquette, puis rétréci si la vraie valeur prend plus de place : plus de
 * lignes, ou un débordement que la maquette n'avait pas.
 */
function fitTexts(root: HTMLElement, sampleHtml: string, html: string) {
  root.innerHTML = sampleHtml;
  const box = root.getBoundingClientRect();
  const ref = [...root.querySelectorAll<HTMLElement>("[data-fit]")].map((el) => {
    const r = el.getBoundingClientRect();
    return {
      h: r.height,
      left: r.left,
      right: r.right,
      sw: el.scrollWidth - el.clientWidth,
      sh: el.scrollHeight - el.clientHeight,
    };
  });
  root.innerHTML = html;
  root.querySelectorAll<HTMLElement>("[data-fit]").forEach((el, i) => {
    const r0 = ref[i];
    if (!r0 || r0.h === 0 || !el.textContent?.trim()) return;
    const targets = [el, ...el.querySelectorAll<HTMLElement>("*")];
    const sizes = targets.map((t) => parseFloat(getComputedStyle(t).fontSize) || 0);
    const over = () => {
      const r = el.getBoundingClientRect();
      return (
        r.height > Math.max(r0.h * 1.08, r0.h + 3) ||
        el.scrollWidth - el.clientWidth > Math.max(r0.sw, 0) + 1 ||
        el.scrollHeight - el.clientHeight > Math.max(r0.sh, 0) + 1 ||
        r.left < Math.min(box.left, r0.left) - 1 ||
        r.right > Math.max(box.right, r0.right) + 1
      );
    };
    let k = 1;
    for (let n = 0; n < 14 && over(); n++) {
      k *= 0.93;
      targets.forEach((t, j) => {
        if (sizes[j]) t.style.fontSize = `${(sizes[j] * k).toFixed(2)}px`;
      });
    }
  });
}

const cssUrl = (u: string) => `url("${u.replace(/["\\\n]/g, (c) => `\\${c}`)}")`;

interface Props {
  modelId: string;
  family: string;
  data: DcEventData;
  /** Photo de l'événement. */
  photoUrl: string | null;
  /** Aperçus de l'éditeur : photos d'exemple quand l'événement n'en a pas. */
  samplePhotos?: boolean;
  mode: "live" | "thumb";
  onOpenStart?: () => void;
  onDone?: () => void;
  /** Ce qu'on voit tant que le modèle se télécharge. */
  pending?: ReactNode;
}

export function DcOpening({
  modelId,
  family,
  data,
  photoUrl,
  samplePhotos,
  mode,
  onOpenStart,
  onDone,
  pending = <div className="h-full w-full bg-background" />,
}: Props) {
  const model = useDcModel(modelId);
  useModelAssets(model);
  const entry = dcEntry(modelId);
  const variantKey = entry ? dcVariantFor(entry, family) : "_";
  const variant = model?.variants[variantKey] ?? (model ? Object.values(model.variants)[0] : null);

  const [html, sampleHtml] = useMemo(() => {
    if (!model || !variant) return ["", ""];
    const values = dcValues(model.id, variantKey, variant.sample, variant.sampleISO, data);
    const fill = (src: Record<string, string>) =>
      variant.html.replace(/\{\{d\.(\w+)\}\}/g, (_, k: string) => esc(src[k] ?? ""));
    return [fill(values), fill(variant.sample)];
  }, [model, variant, variantKey, data]);

  const photoVars = useMemo(() => {
    const vars: Record<string, string> = {};
    for (const n of [1, 2, 3]) {
      const sample = n === 1 ? variant?.photo : model?.photos[n];
      const url = photoUrl || (samplePhotos ? sample : null);
      vars[`--op-photo${n}`] = url ? cssUrl(url) : "none";
    }
    return vars;
  }, [photoUrl, samplePhotos, variant, model]);

  // Échelle : la scène entière tient dans l'écran (ou dans la vignette).
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(mode === "thumb" ? 0.2 : 1);
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const fit = () => {
      const w = mode === "live" ? window.innerWidth : el.clientWidth;
      const h = mode === "live" ? window.innerHeight : el.clientHeight;
      if (w && h) setScale(Math.min(w / W, h / H));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [mode]);

  // Couverture : injectée à la main (et non par React) pour ajuster les textes
  // puis animer les éléments marqués data-s sans que React les réécrive.
  const stageRef = useRef<HTMLDivElement>(null);
  const bases = useRef(new Map<HTMLElement, string>());
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  openRef.current = open;

  const applyState = useCallback(() => {
    if (!model) return;
    const state = openRef.current ? model.sty.open : model.sty.closed;
    bases.current.forEach((base, el) => {
      const extra = state[el.dataset.s ?? ""] ?? "";
      el.setAttribute("style", [base, extra].filter(Boolean).join(";"));
    });
  }, [model]);

  useLayoutEffect(() => {
    const root = stageRef.current;
    if (!root || !html) return;
    let alive = true;
    const render = () => {
      if (!alive) return;
      fitTexts(root, sampleHtml, html);
      bases.current = new Map();
      root
        .querySelectorAll<HTMLElement>("[data-s]")
        .forEach((el) => bases.current.set(el, el.getAttribute("style") ?? ""));
      applyState();
    };
    render();
    // Les mesures ne valent qu'avec les polices de la maquette : on recommence
    // à chaque police chargée (fonts.ready peut se résoudre avant même que le
    // téléchargement ait commencé).
    const fonts = document.fonts;
    let timer = 0;
    const again = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(render, 30);
    };
    void fonts?.ready.then(again);
    fonts?.addEventListener("loadingdone", again);
    return () => {
      alive = false;
      window.clearTimeout(timer);
      fonts?.removeEventListener("loadingdone", again);
    };
  }, [html, sampleHtml, applyState]);

  useLayoutEffect(applyState, [open, applyState]);

  const openedRef = useRef(false);
  const trigger = useCallback(() => {
    if (mode !== "live" || !model || openedRef.current) return;
    openedRef.current = true;
    setOpen(true);
    onOpenStart?.();
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => onDone?.(), reduced ? 250 : model.openMs);
  }, [mode, model, onOpenStart, onDone]);

  useEffect(() => {
    if (mode !== "live") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        trigger();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, trigger]);

  const stage = model ? (
    <div
      data-op={model.id}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: W,
        height: H,
        transform: `translate(-50%, -50%) scale(${scale})`,
        transformOrigin: "center",
        ...(photoVars as React.CSSProperties),
      }}
    >
      <div ref={stageRef} className={`${model.id}-scr`} />
    </div>
  ) : null;

  if (mode === "thumb") {
    return (
      <div
        ref={frameRef}
        className="dc-op-thumb relative aspect-[9/16] w-full overflow-hidden"
        style={{ background: model?.bg ?? "#EEE8E3" }}
        aria-hidden
      >
        {stage}
      </div>
    );
  }

  return (
    <div
      ref={frameRef}
      role="button"
      tabIndex={0}
      aria-label="Ouvrir l'invitation"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a[href="#"]')) e.preventDefault();
        trigger();
      }}
      className="fixed inset-0 z-[9999] cursor-pointer overflow-hidden [-webkit-tap-highlight-color:transparent]"
      style={{
        height: "100dvh",
        background: open || !model ? "transparent" : model.bg,
        transition: "background-color .5s ease",
        pointerEvents: open ? "none" : "auto",
      }}
    >
      {stage ?? pending}
    </div>
  );
}

export default DcOpening;
