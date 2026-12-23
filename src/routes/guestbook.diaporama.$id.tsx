import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, Loader2, Maximize, Pause, Play } from "lucide-react";
import { listOwnGuestbook } from "@/lib/guestbook.functions";

/**
 * Diaporama du jour J : les mots publics du livre d'or, l'un après l'autre, en
 * plein écran, à projeter pendant la fête. Réservé à l'organisateur ; les
 * messages privés et masqués n'y passent jamais.
 */
export const Route = createFileRoute("/guestbook/diaporama/$id")({
  head: () => ({
    meta: [{ title: "Livre d'or — Diaporama" }, { name: "robots", content: "noindex" }],
  }),
  component: Diaporama,
});

interface Msg {
  id: string;
  author_name: string;
  author_relation?: string | null;
  message: string;
  is_approved?: boolean;
  is_private?: boolean;
}

const DELAY = 9000;

function Diaporama() {
  const { id } = Route.useParams();
  const listFn = useServerFn(listOwnGuestbook);
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    listFn({ data: { eventId: id } })
      .then((r) =>
        setMsgs(
          (r.messages as Msg[]).filter((m) => m.is_approved !== false && !m.is_private).reverse(),
        ),
      )
      .catch((e) => setError(e instanceof Error ? e.message : "Chargement impossible."));
  }, [id, listFn]);

  const n = msgs?.length ?? 0;
  const go = useCallback((d: number) => n && setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (!playing || n < 2) return;
    const t = setInterval(() => go(1), DELAY);
    return () => clearInterval(t);
  }, [playing, n, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " ") setPlaying((p) => !p);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const m = msgs?.[i];
  const btn =
    "grid size-12 place-items-center rounded-full border border-white/20 text-white/80 hover:bg-white/10";

  return (
    <div
      className="fixed inset-0 flex flex-col bg-[#16110F] text-white"
      style={{ fontFamily: "var(--font-site)" }}
    >
      <div className="flex flex-1 items-center justify-center px-8 py-10">
        {error ? (
          <p className="text-lg text-white/70">{error}</p>
        ) : !msgs ? (
          <Loader2 className="size-6 animate-spin opacity-60" />
        ) : !m ? (
          <p className="text-xl text-white/70">Pas encore de message public dans le livre d'or.</p>
        ) : (
          <figure key={m.id} className="max-w-[1100px] animate-in fade-in duration-700 text-center">
            <blockquote
              className="italic leading-[1.25]"
              style={{
                fontFamily: "var(--font-brand-serif)",
                fontSize:
                  m.message.length > 220 ? "clamp(26px,3.6vw,48px)" : "clamp(32px,5vw,72px)",
              }}
            >
              « {m.message} »
            </blockquote>
            <figcaption className="mt-8 text-[clamp(16px,1.8vw,24px)] font-bold text-white/85">
              {m.author_name}
              {m.author_relation ? (
                <span className="font-medium text-white/55"> · {m.author_relation}</span>
              ) : null}
            </figcaption>
          </figure>
        )}
      </div>
      <div className="flex items-center justify-center gap-3 pb-8 opacity-70 transition hover:opacity-100">
        <button type="button" className={btn} onClick={() => go(-1)} aria-label="Message précédent">
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Mettre en pause" : "Reprendre"}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button type="button" className={btn} onClick={() => go(1)} aria-label="Message suivant">
          <ChevronRight size={20} />
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => void document.documentElement.requestFullscreen?.()}
          aria-label="Plein écran"
        >
          <Maximize size={18} />
        </button>
        {n ? (
          <span className="ml-2 text-sm text-white/50">
            {i + 1} / {n}
          </span>
        ) : null}
      </div>
    </div>
  );
}
