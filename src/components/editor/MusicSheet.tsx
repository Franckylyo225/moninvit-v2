import { useEffect, useRef, useState } from "react";
import { Play, Pause, VolumeX } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ShowRow } from "@/components/editor/v3/ui";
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

        <ShowRow
          title="Musique d'ambiance"
          checked={enabled}
          onChange={(v) => onPatch({ musicEnabled: v })}
          hint="En boucle. Elle démarre quand l'invité touche la page."
        />

        <div className={enabled ? "space-y-2" : "pointer-events-none space-y-2 opacity-40"}>
          <p className="text-[13px] font-bold text-[#4A423E]">Bibliothèque</p>
          {MUSIC_TRACKS.map((t) => {
            const active = currentSlug === t.slug;
            const isPlaying = playing === t.slug;
            return (
              <div
                key={t.slug}
                className={
                  "flex items-center gap-3 rounded-[16px] border px-3 py-2 text-left transition " +
                  (active
                    ? "border-v3-ink bg-v3-ink/5"
                    : "border-v3-border-soft bg-white hover:border-v3-ink/40")
                }
              >
                <button
                  type="button"
                  onClick={() => preview(t.slug, t.url)}
                  aria-label={isPlaying ? "Pause" : `Écouter ${t.name}`}
                  className="grid size-11 shrink-0 place-items-center rounded-full border border-v3-border-soft bg-white"
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button
                  type="button"
                  onClick={() => onPatch({ musicSlug: t.slug, musicEnabled: true })}
                  className="min-h-11 min-w-0 flex-1 text-left"
                >
                  <p className="text-sm font-medium">{t.name}</p>
                  {t.mood && <p className="text-[12.5px] font-semibold text-v3-muted">{t.mood}</p>}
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
