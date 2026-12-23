import { useEffect, useRef, useState } from "react";
import { Play, Pause, VolumeX } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { MUSIC_TRACKS } from "@/lib/music/tracks";

interface Patch {
  musicSlug: string | null;
  musicEnabled: boolean;
}

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  currentSlug: string | null | undefined;
  enabled: boolean;
  onPatch: (patch: Partial<Patch>) => void;
}

export function MusicSheet({ open, onOpenChange, currentSlug, enabled, onPatch }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!open) {
      audioRef.current?.pause();
      setPlaying(null);
    }
  }, [open]);

  const preview = (slug: string, url: string) => {
    if (playing === slug) {
      audioRef.current?.pause();
      setPlaying(null);
      return;
    }
    audioRef.current?.pause();
    const a = new Audio(url);
    a.volume = 0.6;
    a.play().catch(() => {});
    a.onended = () => setPlaying(null);
    audioRef.current = a;
    setPlaying(slug);
  };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Musique d'ambiance">
      <div className="space-y-5">
        <p className="text-[12px] opacity-70">
          Choisissez une musique qui se lance automatiquement à l'ouverture de votre page. Les
          invités peuvent la couper via le bouton flottant.
        </p>

        <label className="flex items-center justify-between gap-3 rounded-[16px] border border-v3-border-soft bg-white px-4 py-3">
          <div>
            <p className="text-sm font-medium">Activer la musique d'ambiance</p>
            <p className="text-[11px] opacity-60">
              Lecture en boucle, démarre en silence puis s'active à la première interaction.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => onPatch({ musicEnabled: !enabled })}
            className="-my-[7px] grid h-11 w-[54px] shrink-0 place-items-center disabled:opacity-40"
          >
            <span
              className={
                "relative block h-[30px] w-[50px] rounded-pilule transition-colors duration-200 " +
                (enabled ? "bg-v3-ink" : "bg-[#E0D8D2]")
              }
            >
              <span
                className={
                  "absolute top-[3px] left-[3px] size-6 rounded-pilule bg-white shadow-[0_2px_6px_rgba(22,17,15,.18)] transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] " +
                  (enabled ? "translate-x-5" : "")
                }
              />
            </span>
          </button>
        </label>

        <div className={enabled ? "space-y-2" : "pointer-events-none space-y-2 opacity-40"}>
          <p className="text-[13px] font-bold text-[#4A423E]">Bibliothèque</p>
          {MUSIC_TRACKS.map((t) => {
            const active = currentSlug === t.slug;
            const isPlaying = playing === t.slug;
            return (
              <div
                key={t.slug}
                className={
                  "flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition " +
                  (active
                    ? "border-v3-ink bg-v3-ink/5"
                    : "border-v3-border-soft bg-white hover:border-v3-ink/40")
                }
              >
                <button
                  type="button"
                  onClick={() => preview(t.slug, t.url)}
                  aria-label={isPlaying ? "Pause" : `Écouter ${t.name}`}
                  className="grid size-9 place-items-center rounded-full border border-v3-border-soft bg-white"
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button
                  type="button"
                  onClick={() => onPatch({ musicSlug: t.slug, musicEnabled: true })}
                  className="flex-1 text-left"
                >
                  <p className="text-sm font-medium">{t.name}</p>
                  {t.mood && <p className="text-[11px] opacity-60">{t.mood}</p>}
                </button>
                {active && <span className="text-[11px] font-semibold text-v3-muted">Choisie</span>}
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => {
              audioRef.current?.pause();
              setPlaying(null);
              onPatch({ musicSlug: null, musicEnabled: false });
            }}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-[16px] border border-v3-border-soft bg-white px-4 py-3 text-sm hover:border-v3-ink/40"
          >
            <VolumeX size={14} /> Aucune musique
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
