import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { eventName } from "@/lib/event-family";
import { captionFor } from "@/lib/family-copy";
import { v2Fonts } from "@/lib/v2-style";
import type { Couple } from "@/lib/wedding-store";
import { formatOpeningDate } from "../types";
import { loadThemedOpening } from "./index";
import { fitTexts, OPENING_CSS } from "./css";
import type { Op, OpeningScene } from "./kit";

/** Ouverture assortie au thème : l'objet du thème, fermé, que l'invité ouvre d'un toucher. */

const cache = new Map<string, OpeningScene>();

function useScene(theme: string, onFail?: () => void): OpeningScene | null {
  const [scene, setScene] = useState(() => cache.get(theme) ?? null);
  const fail = useRef(onFail);
  fail.current = onFail;
  useEffect(() => {
    let alive = true;
    const hit = cache.get(theme);
    setScene(hit ?? null);
    if (!hit)
      loadThemedOpening(theme)
        .then((m) => {
          cache.set(theme, m);
          if (alive) setScene(m);
        })
        .catch(() => {
          // Réseau coupé : l'invité ne reste pas devant une couverture qui ne s'ouvre pas.
          if (alive) fail.current?.();
        });
    return () => {
      alive = false;
    };
  }, [theme]);
  return scene;
}

function useFonts(urls: string[]) {
  const key = urls.join("|");
  useEffect(() => {
    for (const href of key ? key.split("|") : []) {
      if (document.querySelector(`link[data-mi-font="${CSS.escape(href)}"]`)) continue;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.dataset.miFont = href;
      document.head.appendChild(link);
    }
  }, [key]);
}

const first = (s: string) => (s.trim()[0] ?? "").toLocaleUpperCase("fr-FR");

interface Props {
  theme: string;
  couple: Pick<
    Couple,
    | "partner1Name"
    | "partner2Name"
    | "eventDate"
    | "accentColor"
    | "customFontTitle"
    | "customFontBody"
    | "caption"
  >;
  family: string;
  photoUrl: string | null;
  greeting?: string | null;
  mode: "live" | "thumb";
  onOpenStart?: () => void;
  onDone?: () => void;
  /** Ce qu'on voit tant que la scène se télécharge. */
  pending?: ReactNode;
}

export function ThemedOpening({
  theme,
  couple,
  family,
  photoUrl,
  greeting,
  mode,
  onOpenStart,
  onDone,
  pending = <div className="h-full w-full bg-background" />,
}: Props) {
  const live = mode === "live";
  const scene = useScene(theme, live ? onDone : undefined);
  const id = `ot${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const custom = v2Fonts(couple.customFontTitle, couple.customFontBody);
  useFonts([...(scene?.look.fonts ?? []), ...(custom.href ? [custom.href] : [])]);
  const [open, setOpen] = useState(false);

  const op = useMemo<Op | null>(() => {
    if (!scene) return null;
    const a = couple.partner1Name?.trim() ?? "";
    const b = couple.partner2Name?.trim() ?? "";
    const pair = family === "mariage" && !!a && !!b;
    const title = eventName(family, a, b);
    return {
      p: scene.look.palette(couple.accentColor),
      a: pair ? a : title,
      b: pair ? b : "",
      couple: pair,
      initials: (pair ? [first(a), first(b)] : [first(title)]).filter(Boolean).join(" & "),
      hello:
        greeting || captionFor({ caption: couple.caption, eventType: family }, scene.look.caption),
      date: formatOpeningDate(couple.eventDate),
      photo: photoUrl,
      id,
    };
  }, [scene, couple, family, greeting, photoUrl, id]);

  const stageRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let alive = true;
    const fit = () => {
      if (alive) fitTexts(el);
    };
    fit();
    void document.fonts?.ready.then(fit);
    document.fonts?.addEventListener("loadingdone", fit);
    window.addEventListener("resize", fit);
    return () => {
      alive = false;
      document.fonts?.removeEventListener("loadingdone", fit);
      window.removeEventListener("resize", fit);
    };
  }, [op]);

  const done = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  // « Revoir » au milieu d'une ouverture : l'ancienne ne ferme pas la nouvelle.
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const trigger = useCallback(() => {
    if (!live || !scene || done.current) return;
    done.current = true;
    setOpen(true);
    onOpenStart?.();
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => onDone?.(), reduced ? 250 : scene.ms);
  }, [live, scene, onOpenStart, onDone]);

  useEffect(() => {
    if (!live) return;
    const onKey = (e: KeyboardEvent) => {
      if (!["Enter", " ", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      // Un bouton posé par-dessus (l'aperçu de l'éditeur) garde ses touches.
      if ((e.target as HTMLElement | null)?.closest?.("button,a,input,textarea")) return;
      e.preventDefault();
      trigger();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [live, trigger]);

  const stage =
    scene && op ? (
      <div
        className={`ot${open ? " is-open" : ""}${live ? "" : " is-thumb"}`}
        style={
          {
            "--disp": custom.title ?? scene.look.disp,
            "--body": custom.body ?? scene.look.body,
            "--scr": custom.title ?? scene.look.scr,
            "--dw": scene.look.dw,
            "--ms": `${scene.ms}ms`,
          } as CSSProperties
        }
      >
        <style>{OPENING_CSS}</style>
        <div ref={stageRef} className="ot-s">
          {scene.scene(op)}
        </div>
      </div>
    ) : null;

  if (!live)
    return (
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#EEE8E3]" aria-hidden>
        {stage}
      </div>
    );

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Ouvrir l'invitation"
      onClick={trigger}
      className="fixed inset-0 z-[9999] cursor-pointer overflow-hidden outline-none [-webkit-tap-highlight-color:transparent]"
      style={{ height: "100dvh", pointerEvents: open ? "none" : "auto" }}
    >
      {stage ?? pending}
    </div>
  );
}

export default ThemedOpening;
