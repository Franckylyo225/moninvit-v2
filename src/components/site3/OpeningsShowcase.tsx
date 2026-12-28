import { useCallback, useEffect, useRef, useState } from "react";
import { DcOpening } from "@/components/public/opening/dc/DcOpening";
import type { DcEventData } from "@/components/public/opening/dc/values";

/**
 * Page Modèles : les vraies pages d'ouverture, en couverture dans un téléphone.
 * Un clic rejoue l'ouverture en plein écran. Pas d'ouverture hommage ici.
 */
const PICKS: Array<{
  id: string;
  label: string;
  family: "mariage" | "anniversaire" | "entreprise";
}> = [
  { id: "o07", label: "Cœur doré", family: "mariage" },
  { id: "o05", label: "Enveloppe perle", family: "mariage" },
  { id: "o35", label: "Ruban inaugural", family: "entreprise" },
  {
    id: "o21",
    label: "Tulipes bordeaux",
    family: "anniversaire",
  },
  { id: "o02", label: "Alliances", family: "mariage" },
  { id: "o11", label: "Confettis", family: "anniversaire" },
  { id: "o20", label: "Orientale", family: "mariage" },
  { id: "o37", label: "Aquarelle florale", family: "mariage" },
];

const FAMILY_LABEL = {
  mariage: "Mariage",
  anniversaire: "Anniversaire",
  entreprise: "Entreprise",
} as const;

function demoData(family: string): DcEventData {
  return {
    family,
    p1: family === "mariage" ? "Aïcha" : family === "entreprise" ? "Atlantis Partners" : "Mariam",
    p2: family === "mariage" ? "Loïc" : "",
    whenISO: "2027-02-14T16:00",
    endTime: null,
    venue: "Hôtel Ivoire",
    city: "Abidjan",
    slug: "demo",
    rsvpDeadline: null,
    dressNote: "",
    firstLabel: "",
    quote: "",
  };
}

export function OpeningsShowcase() {
  const [playing, setPlaying] = useState<(typeof PICKS)[number] | null>(null);
  const [run, setRun] = useState(0);
  // Huit vraies ouvertures, avec leurs photos et leurs polices : elles ne se
  // chargent qu'à l'approche de la section.
  const listRef = useRef<HTMLUListElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = listRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { rootMargin: "700px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const close = useCallback(() => setPlaying(null), []);

  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [playing, close]);

  return (
    <>
      <ul ref={listRef} className="s3op-grid" role="list">
        {PICKS.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              className="s3op-card"
              onClick={() => {
                setPlaying(o);
                setRun((n) => n + 1);
              }}
              aria-label={`Voir l'ouverture ${o.label}`}
            >
              <span className="s3op-phone">
                <span className="s3op-screen">
                  <span className="s3op-island" />
                  {near ? (
                    <DcOpening
                      mode="thumb"
                      modelId={o.id}
                      family={o.family}
                      data={demoData(o.family)}
                      photoUrl={null}
                      samplePhotos
                    />
                  ) : null}
                </span>
                <span className="s3op-play" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </span>
              <b>{o.label}</b>
              <span className="s3op-meta">{FAMILY_LABEL[o.family]}</span>
            </button>
          </li>
        ))}
      </ul>

      {playing && (
        <div
          className="s3op-live"
          role="dialog"
          aria-modal="true"
          aria-label={`Ouverture ${playing.label}`}
        >
          <DcOpening
            key={run}
            mode="live"
            modelId={playing.id}
            family={playing.family}
            data={demoData(playing.family)}
            photoUrl={null}
            samplePhotos
            onDone={() => window.setTimeout(close, 400)}
          />
          <button type="button" className="s3op-close" onClick={close} autoFocus>
            Fermer
          </button>
        </div>
      )}
    </>
  );
}
