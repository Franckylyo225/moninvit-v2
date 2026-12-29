import { useEffect, useRef, useState } from "react";
import { Check, Pause, Play, SlidersHorizontal, VolumeX } from "lucide-react";
import { resolveTheme } from "@/lib/wedding-theme";
import { MUSIC_TRACKS } from "@/lib/music/tracks";
import { PARTICLE_STYLE_LIST } from "@/lib/particles/styles";
import type { OpeningModelMeta } from "@/components/public/opening/types";
import { openingGallery, openingPatch, resolveOpening } from "@/components/public/opening/config";
import { useWedding } from "@/lib/wedding-store";
import { OpeningModelThumbnail } from "../OpeningModelThumbnail";
import { cn } from "@/lib/utils";
import { GoldDot } from "@/components/organisation/ui";
import { Chip, GroupLabel, Note, Rail } from "./ui";
import type { EditorApi } from "./types";

import { hasMusic } from "@/lib/event-family";
import { hasOpeningPage } from "@/lib/opening-pages";

export function EffectsTab({ api }: { api: EditorApi }) {
  const { couple, persist, openSheet, isPremium, openings } = api;
  const theme = resolveTheme(couple);
  const opening = resolveOpening(couple, api.family, openings);
  const gallery = openingGallery(couple, api.family, openings);
  const { ceremonies } = useWedding();
  const particle = couple.particleEffectSlug ?? null;
  const musicSlug = couple.musicEnabled ? (couple.musicSlug ?? null) : null;

  // Écoute d'un extrait, sans rien enregistrer.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
    },
    [],
  );
  const togglePlay = (slug: string, url: string) => {
    if (playing === slug) {
      audioRef.current?.pause();
      setPlaying(null);
      return;
    }
    audioRef.current?.pause();
    const a = new Audio(url);
    a.volume = 0.7;
    a.onended = () => setPlaying(null);
    audioRef.current = a;
    void a.play().then(
      () => setPlaying(slug),
      () => setPlaying(null),
    );
  };

  const renderModel = (m: OpeningModelMeta & { premium?: boolean }) => {
    const active = opening.enabled && opening.model === m.id;
    return (
      <button
        key={m.id}
        type="button"
        aria-pressed={active}
        onClick={() => persist(openingPatch(couple, { enabled: true, model: m.id }))}
        className="w-[92px] in-data-panel:w-full shrink-0 text-left transition active:scale-[0.97]"
      >
        <span
          className="relative block w-[92px] in-data-panel:w-full overflow-hidden rounded-[16px] transition-shadow [&_.opening-model-thumbnail]:rounded-none"
          style={{
            boxShadow: active ? "0 0 0 3px #fff, 0 0 0 5px #16110F" : "0 0 0 1px #EEE8E3",
          }}
        >
          <OpeningModelThumbnail
            model={m.id}
            couple={couple}
            theme={theme}
            family={api.family}
            ceremonies={ceremonies}
          />
          {m.premium && (
            <span className="absolute top-1.5 right-1.5">
              <GoldDot size={18} />
              <span className="sr-only">Premium</span>
            </span>
          )}
          {active && (
            <span className="absolute bottom-2 left-2 grid size-6 place-items-center rounded-pilule bg-v3-ink text-white">
              <Check size={14} strokeWidth={3} />
            </span>
          )}
        </span>
        <span className="mt-2 block truncate text-[13px] leading-tight font-bold">{m.label}</span>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {!isPremium && (
        <Note>
          {hasOpeningPage(api.family) && gallery.designed.some((m) => m.premium)
            ? "Les ouvertures à pastille dorée et les particules sont incluses en Premium. Essayez-les dans l'aperçu."
            : "Les particules sont incluses en Premium. Essayez-les dans l'aperçu."}
        </Note>
      )}

      {/* Page d'ouverture */}
      {hasOpeningPage(api.family) && (
        <section>
          <GroupLabel
            aside={
              <button
                type="button"
                onClick={() => openSheet("splash")}
                className="-my-2 inline-flex h-11 items-center gap-1 text-[13px] font-bold text-v3-ink"
              >
                <SlidersHorizontal size={14} strokeWidth={2.2} />
                Réglages
              </button>
            }
          >
            Page d'ouverture · {gallery.designed.length} modèle
            {gallery.designed.length > 1 ? "s" : ""}
          </GroupLabel>
          <Rail className="pt-1.5 in-data-panel:grid in-data-panel:grid-cols-3">
            <button
              type="button"
              aria-pressed={!opening.enabled}
              onClick={() => persist(openingPatch(couple, { enabled: false }))}
              className="w-[92px] in-data-panel:w-full shrink-0 text-left"
            >
              <span
                className="grid h-[164px] w-[92px] in-data-panel:w-full place-items-center rounded-[16px] bg-v3-bg text-center text-[12.5px] font-bold text-v3-muted transition-shadow"
                style={{
                  boxShadow: !opening.enabled
                    ? "0 0 0 3px #fff, 0 0 0 5px #16110F"
                    : "0 0 0 1px #EEE8E3",
                }}
              >
                Sans
                <br />
                ouverture
              </span>
              <span className="mt-2 block truncate text-[13px] font-bold">Aucune</span>
            </button>
            {gallery.designed.map(renderModel)}
            {gallery.legacy.length > 0 && (
              <span className="flex w-[64px] shrink-0 items-center text-center text-[11.5px] leading-tight font-bold text-v3-muted">
                Anciens modèles
              </span>
            )}
            {gallery.legacy.map(renderModel)}
          </Rail>
        </section>
      )}

      {/* Particules */}
      <section>
        <GroupLabel
          aside={
            particle ? (
              <button
                type="button"
                onClick={() => openSheet("particles")}
                className="-my-2 inline-flex h-11 items-center gap-1 text-[13px] font-bold text-v3-ink"
              >
                <SlidersHorizontal size={14} strokeWidth={2.2} />
                Réglages
              </button>
            ) : undefined
          }
        >
          Particules
        </GroupLabel>
        <div className="flex flex-wrap gap-2 px-4">
          <Chip active={!particle} onClick={() => persist({ particleEffectSlug: null })}>
            Aucune
          </Chip>
          {PARTICLE_STYLE_LIST.map((p) => (
            <Chip
              key={p.slug}
              active={particle === p.slug}
              onClick={() =>
                persist({
                  particleEffectSlug: p.slug as NonNullable<typeof couple.particleEffectSlug>,
                  // Sans déclencheur, l'effet choisi ne se verrait jamais.
                  ...(couple.particleTriggerOpen === false && !couple.particleTriggerLoop
                    ? { particleTriggerOpen: true }
                    : {}),
                })
              }
            >
              {p.name}
            </Chip>
          ))}
        </div>
      </section>

      {/* Musique */}
      {hasMusic(api.family) && (
        <section>
          <GroupLabel>Musique d'ambiance · {MUSIC_TRACKS.length} morceaux</GroupLabel>
          <div className="mx-4 overflow-hidden rounded-[20px] border border-v3-border bg-white [&>*+*]:border-t [&>*+*]:border-v3-border">
            {MUSIC_TRACKS.map((t) => {
              const selected = musicSlug === t.slug;
              const isPlaying = playing === t.slug;
              return (
                <div
                  key={t.slug}
                  className={cn(
                    "flex min-h-[60px] items-center gap-3 pr-3 pl-2",
                    selected && "bg-v3-bg",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => togglePlay(t.slug, t.url)}
                    aria-label={
                      isPlaying
                        ? `Arrêter l'extrait de ${t.name}`
                        : `Écouter un extrait de ${t.name}`
                    }
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-pilule transition active:scale-95",
                      isPlaying ? "bg-v3-ink text-white" : "bg-v3-bg text-v3-ink",
                    )}
                  >
                    {isPlaying ? (
                      <Pause size={16} strokeWidth={2.2} />
                    ) : (
                      <Play size={16} strokeWidth={2.2} className="translate-x-px" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => persist({ musicSlug: t.slug, musicEnabled: true })}
                    aria-pressed={selected}
                    className="flex min-h-[52px] min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-[14.5px] leading-tight">{t.name}</b>
                      {t.mood && (
                        <span className="block truncate text-[12.5px] font-semibold text-v3-muted">
                          {t.mood}
                        </span>
                      )}
                    </span>
                    {selected && (
                      <span className="grid size-6 shrink-0 place-items-center rounded-pilule bg-v3-ink text-white">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => {
                audioRef.current?.pause();
                setPlaying(null);
                persist({ musicEnabled: false });
              }}
              aria-pressed={!musicSlug}
              className={cn(
                "flex min-h-[56px] w-full items-center gap-3 pr-3 pl-2 text-left",
                !musicSlug && "bg-v3-bg",
              )}
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-pilule bg-v3-bg text-v3-muted">
                <VolumeX size={16} strokeWidth={2} />
              </span>
              <b className="flex-1 text-[14.5px]">Aucune musique</b>
              {!musicSlug && (
                <span className="grid size-6 shrink-0 place-items-center rounded-pilule bg-v3-ink text-white">
                  <Check size={14} strokeWidth={3} />
                </span>
              )}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
