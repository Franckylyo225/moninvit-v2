import { useEffect, useRef, useState } from "react";
import { ParticleEngine, detectMotionConstraints } from "@/lib/particles/engine";
import type { ParticleConfig, ParticleIntensity } from "@/lib/particles/types";

/** L'éclat suit l'intensité choisie : discret en « Douce », généreux en « Festive ». */
const BURST_SCALE: Record<ParticleIntensity, number> = { soft: 0.8, normal: 1.4, festive: 2.2 };

interface Props {
  config: ParticleConfig;
  /** Éclat au démarrage (nombre de particules). */
  burstOnMount?: number;
  /** Pluie continue. */
  loop?: boolean;
  /**
   * Tant que c'est faux, rien ne démarre : l'éclat attend par exemple que la
   * page d'ouverture se soit effacée, sinon personne ne le voit.
   */
  active?: boolean;
  /** Fige les particules (saisie en cours dans l'éditeur). */
  paused?: boolean;
}

/** Respecte « réduire les animations » : aucune particule dans ce cas. */
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

export function ParticleCanvas({
  config,
  burstOnMount,
  loop,
  active = true,
  paused = false,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ParticleEngine | null>(null);
  const reduced = useReducedMotion();
  const enabled = !!config.slug && !reduced;

  // Un moteur par style ; les autres réglages s'appliquent à chaud.
  useEffect(() => {
    if (!enabled || !active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { lowMem } = detectMotionConstraints();
    const effective = (): ParticleConfig => ({
      ...config,
      intensity: lowMem ? "soft" : config.intensity,
    });
    const engine = new ParticleEngine(canvas, effective(), {
      width: window.innerWidth,
      height: window.innerHeight,
    });
    engineRef.current = engine;
    if (burstOnMount && burstOnMount > 0) {
      engine.burst(Math.round(burstOnMount * (BURST_SCALE[effective().intensity] ?? 1)));
    }
    if (paused) engine.pause();
    if (loop) engine.startLoop();

    // La barre d'adresse mobile change la hauteur en défilant : on suit sans
    // effacer les particules en vol.
    const resize = () => engine.resize(window.innerWidth, window.innerHeight);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, active, config.slug]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const { lowMem } = detectMotionConstraints();
    engine.updateConfig({ ...config, intensity: lowMem ? "soft" : config.intensity });
  }, [config]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (loop) engine.startLoop();
    else engine.stopLoop();
  }, [loop]);

  useEffect(() => {
    if (paused) engineRef.current?.pause();
    else engineRef.current?.resume();
  }, [paused]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 10,
      }}
    />
  );
}

/** Gerbe de cœurs quand un invité confirme ; se retire une fois retombée. */
export function RsvpBurstOverlay({
  accentColor,
  ornamentColor,
  onDone,
}: {
  accentColor: string;
  ornamentColor?: string;
  onDone?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (detectMotionConstraints().reduced) {
      doneRef.current?.();
      return;
    }
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      doneRef.current?.();
    };
    const engine = new ParticleEngine(
      canvas,
      {
        slug: "hearts",
        intensity: "normal",
        speed: 1.3,
        size: "normal",
        colorMode: "auto",
        accentColor,
        ornamentColor,
      },
      { width: window.innerWidth, height: window.innerHeight, onIdle: finish },
    );
    engine.burstRsvp(accentColor, ornamentColor);
    // Filet de sécurité si un onglet en arrière-plan gèle l'animation.
    const t = window.setTimeout(finish, 12000);
    return () => {
      window.clearTimeout(t);
      engine.destroy();
    };
  }, [accentColor, ornamentColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 60 }}
    />
  );
}
