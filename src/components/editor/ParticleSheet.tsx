import { useEffect, useRef, useState, type ReactNode } from "react";
import { Play } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { StyleThumbnail } from "@/components/particles/StyleThumbnail";
import { COLOR_MODE_MAP, PARTICLE_STYLE_LIST } from "@/lib/particles/styles";
import { ParticleEngine, detectMotionConstraints } from "@/lib/particles/engine";
import type {
  ParticleColorMode,
  ParticleConfig,
  ParticleIntensity,
  ParticleSize,
  ParticleSlug,
} from "@/lib/particles/types";
import { Chip, Toggle } from "./v3/ui";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  config: ParticleConfig;
  onPatch: (patch: Partial<Patch>) => void;
  triggers: {
    open: boolean;
    loop: boolean;
    rsvp: boolean;
  };
  /** Fond de la page, pour un aperçu fidèle. */
  background?: string;
}

interface Patch {
  particleEffectSlug: ParticleSlug | null;
  particleIntensity: ParticleIntensity;
  particleSpeed: number;
  particleSize: ParticleSize;
  particleColorMode: ParticleColorMode;
  particleTriggerOpen: boolean;
  particleTriggerLoop: boolean;
  particleTriggerRsvp: boolean;
}

const INTENSITY_OPTIONS: Array<{ v: ParticleIntensity; label: string }> = [
  { v: "soft", label: "Douce" },
  { v: "normal", label: "Normale" },
  { v: "festive", label: "Festive" },
];

const SPEED_OPTIONS = [
  { v: 0.5, label: "Lente" },
  { v: 1, label: "Normale" },
  { v: 2, label: "Rapide" },
];

const SIZE_OPTIONS: Array<{ v: ParticleSize; label: string }> = [
  { v: "small", label: "Petite" },
  { v: "normal", label: "Normale" },
  { v: "large", label: "Grande" },
];

const COLOR_OPTIONS: Array<{ v: ParticleColorMode; label: string }> = [
  { v: "auto", label: "Celles de la page" },
  { v: "bordeaux", label: "Bordeaux" },
  { v: "gold", label: "Or" },
  { v: "blush", label: "Rose poudré" },
  { v: "sage", label: "Sauge" },
  { v: "white", label: "Blanc" },
];

export function ParticleSheet({
  open,
  onOpenChange,
  config,
  onPatch,
  triggers,
  background,
}: Props) {
  const bg = background ?? "#F6F3EF";
  const ornament = config.ornamentColor ?? "#C8973A";

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Particules">
      <div className="space-y-6">
        {config.slug && open && (
          // Reste visible pendant qu'on règle : chaque choix s'y voit aussitôt.
          <div className="sticky -top-2 z-10 -mx-5 bg-white px-5 pt-2 pb-3">
            <LivePreview config={config} background={bg} />
          </div>
        )}

        <Section title="Style">
          <div className="grid grid-cols-3 gap-x-2.5 gap-y-3.5">
            {PARTICLE_STYLE_LIST.map((style) => (
              <StyleThumbnail
                key={style.slug}
                style={style}
                isActive={config.slug === style.slug}
                accentColor={config.accentColor}
                ornamentColor={ornament}
                background={bg}
                height={96}
                onClick={() =>
                  onPatch({
                    particleEffectSlug: style.slug,
                    // Sans déclencheur, l'effet choisi ne se verrait jamais.
                    ...(!triggers.loop && !triggers.open ? { particleTriggerLoop: true } : {}),
                  })
                }
              />
            ))}
          </div>
          <div className="mt-3">
            <Chip
              active={config.slug === null}
              onClick={() => onPatch({ particleEffectSlug: null })}
            >
              Aucune particule
            </Chip>
          </div>
        </Section>

        {config.slug && (
          <>
            <Section title="Quantité">
              <ChipRow>
                {INTENSITY_OPTIONS.map((o) => (
                  <Chip
                    key={o.v}
                    active={config.intensity === o.v}
                    onClick={() => onPatch({ particleIntensity: o.v })}
                  >
                    {o.label}
                  </Chip>
                ))}
              </ChipRow>
            </Section>

            <Section title={config.slug === "bubbles" ? "Vitesse de montée" : "Vitesse de chute"}>
              <ChipRow>
                {SPEED_OPTIONS.map((o) => (
                  <Chip
                    key={o.v}
                    active={Math.abs(config.speed - o.v) < 0.05}
                    onClick={() => onPatch({ particleSpeed: o.v })}
                  >
                    {o.label}
                  </Chip>
                ))}
              </ChipRow>
            </Section>

            <Section title="Taille">
              <ChipRow>
                {SIZE_OPTIONS.map((o) => (
                  <Chip
                    key={o.v}
                    active={config.size === o.v}
                    onClick={() => onPatch({ particleSize: o.v })}
                  >
                    {o.label}
                  </Chip>
                ))}
              </ChipRow>
            </Section>

            <Section title="Couleur">
              <div className="flex flex-wrap gap-2.5">
                {COLOR_OPTIONS.map((c) => {
                  const active = config.colorMode === c.v;
                  const fill =
                    c.v === "auto"
                      ? `conic-gradient(${config.accentColor} 0 50%, ${ornament} 50% 100%)`
                      : COLOR_MODE_MAP[c.v];
                  return (
                    <button
                      key={c.v}
                      type="button"
                      onClick={() => onPatch({ particleColorMode: c.v })}
                      aria-label={c.label}
                      aria-pressed={active}
                      title={c.label}
                      className="size-11 shrink-0 rounded-pilule border-[3px] border-white transition active:scale-95"
                      style={{
                        background: fill,
                        boxShadow: active ? "0 0 0 2px #16110F" : "0 0 0 1px #E6DFDA",
                      }}
                    />
                  );
                })}
              </div>
              <p className="mt-2 text-[13px] font-semibold text-v3-muted">
                {COLOR_OPTIONS.find((c) => c.v === config.colorMode)?.label}
                {config.colorMode === "auto" && " : l'accent et le doré de votre thème."}
              </p>
            </Section>
          </>
        )}

        <Section title="Quand les afficher">
          <div className="overflow-hidden rounded-[20px] border border-v3-border bg-white [&>*+*]:border-t [&>*+*]:border-v3-border">
            <TriggerRow
              label="Pendant toute la visite"
              hint="Une pluie légère et continue."
              checked={triggers.loop}
              onChange={(v) => onPatch({ particleTriggerLoop: v })}
              disabled={!config.slug}
            />
            <TriggerRow
              label="À l'ouverture de la page"
              hint="Un éclat de confettis quand l'invitation s'ouvre."
              checked={triggers.open}
              onChange={(v) => onPatch({ particleTriggerOpen: v })}
              disabled={!config.slug}
            />
            <TriggerRow
              label="Quand un invité confirme"
              hint="Une gerbe de cœurs, même sans particules choisies."
              checked={triggers.rsvp}
              onChange={(v) => onPatch({ particleTriggerRsvp: v })}
            />
          </div>
        </Section>
      </div>
    </BottomSheet>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <p className="mb-2.5 text-[11.5px] font-extrabold tracking-[0.08em] text-v3-muted uppercase">
        {title}
      </p>
      {children}
    </section>
  );
}

function ChipRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}

function TriggerRow({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div
      className={
        "flex min-h-[64px] items-center gap-3 py-2.5 pr-3 pl-4 " + (disabled ? "opacity-40" : "")
      }
    >
      <div className="min-w-0 flex-1">
        <b className="block text-[15px] leading-tight">{label}</b>
        <span className="mt-0.5 block text-[13px] font-semibold text-v3-muted">{hint}</span>
      </div>
      <fieldset disabled={disabled} className="contents">
        <Toggle checked={checked} onChange={onChange} label={label} />
      </fieldset>
    </div>
  );
}

/** Aperçu sur le fond de la page ; on peut rejouer l'éclat d'ouverture. */
function LivePreview({ config, background }: { config: ParticleConfig; background: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ParticleEngine | null>(null);
  const [reduced] = useState(() => detectMotionConstraints().reduced);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    if (!canvas || !box || !config.slug) return;
    const engine = new ParticleEngine(canvas, config, {
      contained: true,
      width: box.clientWidth,
      height: box.clientHeight,
    });
    engineRef.current = engine;
    if (reduced) engine.still();
    else engine.startLoop();
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // Le style change le moteur ; les autres réglages s'appliquent à chaud.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.slug, config.size, reduced]);

  useEffect(() => {
    engineRef.current?.updateConfig(config);
  }, [config]);

  return (
    <div
      className="relative h-[170px] overflow-hidden rounded-[20px]"
      style={{ background, boxShadow: "0 0 0 1px #EEE8E3" }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0" />
      {!reduced && (
        <button
          type="button"
          onClick={() => engineRef.current?.burst(28)}
          className="absolute right-3 bottom-3 inline-flex h-10 items-center gap-1.5 rounded-pilule bg-[rgba(22,17,15,.82)] px-3.5 text-[13px] font-bold text-white backdrop-blur transition active:scale-95"
        >
          <Play size={13} strokeWidth={2.4} />
          Rejouer l'éclat
        </button>
      )}
    </div>
  );
}
