/**
 * Sections communes aux deux familles de thèmes (classiques et V2) : galerie,
 * histoire, dress code, thème du mariage, programme, cadeaux, infos pratiques.
 *
 * Elles portent les classes du kit des thèmes V2 (k-card, k-chips, k-p…) et se
 * règlent par variables CSS (--acc, --on, --ink, --R, --disp, --body). Un thème
 * V2 les définit lui-même ; un thème classique les reçoit de `ClassicBlock`
 * (voir sections.tsx).
 */
import * as React from "react";
import { createPortal } from "react-dom";
import type { GalleryDisplay } from "@/lib/gallery-display";
import { isPreviewPaused } from "@/lib/preview-pause";

export function V2Lightbox({
  images,
  index,
  onClose,
}: {
  images: string[];
  index: number;
  onClose: () => void;
}) {
  const [i, setI] = React.useState(index);
  const step = (dir: -1 | 1) => setI((x) => (x + dir + images.length) % images.length);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createPortal(
    <div
      className="mi-v2-lbx"
      role="dialog"
      aria-modal="true"
      aria-label="Photo en grand"
      onClick={onClose}
    >
      <img src={images[i]} alt="" onClick={(e) => e.stopPropagation()} />
      <button type="button" className="mi-v2-lbx-x" aria-label="Fermer" onClick={onClose}>
        ✕
      </button>
      {images.length > 1 ? (
        <>
          <button
            type="button"
            className="mi-v2-lbx-nav mi-v2-lbx-prev"
            aria-label="Photo précédente"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="mi-v2-lbx-nav mi-v2-lbx-next"
            aria-label="Photo suivante"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
          >
            ›
          </button>
          <span className="mi-v2-lbx-ct">
            {i + 1} / {images.length}
          </span>
        </>
      ) : null}
    </div>,
    document.body,
  );
}

/** Une photo de la galerie : un bouton qui l'ouvre en grand. */
function GalleryPhoto({
  src,
  index,
  onOpen,
  className = "mi-gph",
  eager = false,
}: {
  src: string;
  index: number;
  onOpen: (i: number) => void;
  className?: string;
  eager?: boolean;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => onOpen(index)}
      aria-label={`Voir la photo ${index + 1} en grand`}
    >
      <img src={src} alt="" loading={eager ? "eager" : "lazy"} draggable={false} />
    </button>
  );
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

/** Grande photo : les photos se relaient en fondu, avec des points pour choisir. */
function GalleryFade({ images, onOpen }: { images: string[]; onOpen: (i: number) => void }) {
  const [cur, setCur] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  React.useEffect(() => {
    if (images.length < 2 || paused || prefersReducedMotion()) return;
    const t = window.setTimeout(() => setCur((c) => (c + 1) % images.length), 4500);
    return () => window.clearTimeout(t);
  }, [cur, paused, images.length]);
  return (
    <div className="mi-gal-fade">
      <div
        className="mi-fd-stage"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        {images.map((src, i) => (
          <GalleryPhoto
            key={i}
            src={src}
            index={i}
            onOpen={onOpen}
            eager={i < 2}
            className={`mi-gph mi-fd-img${i === cur ? " on" : ""}`}
          />
        ))}
      </div>
      {images.length > 1 ? (
        <div className="mi-fd-dots" role="group" aria-label="Choisir une photo">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Photo ${i + 1}`}
              aria-current={i === cur || undefined}
              className={i === cur ? "on" : undefined}
              onClick={() => setCur(i)}
            >
              <span />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Mosaïque : par groupes de trois, une grande photo et deux petites empilées,
 * la grande alternant de côté d'un groupe à l'autre. Un reste de deux photos
 * se partage la largeur, une photo seule la prend toute.
 */
function GalleryBento({ images, onOpen }: { images: string[]; onOpen: (i: number) => void }) {
  const groups: number[][] = [];
  for (let i = 0; i < images.length; i += 3) {
    groups.push(images.slice(i, i + 3).map((_, j) => i + j));
  }
  return (
    <div className="mi-gal-bento">
      {groups.map((g, gi) => (
        <div
          key={gi}
          className={`mi-bt mi-bt-${g.length}${g.length === 3 && gi % 2 === 1 ? " mi-bt-rev" : ""}`}
        >
          {g.map((i) => (
            <GalleryPhoto key={i} src={images[i]} index={i} onOpen={onOpen} />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Défilement portrait : une rangée de photos verticales qu'on fait glisser du
 * doigt. Elle avance seule d'une photo toutes les 3,5 s et marque une pause
 * quand l'invité la touche.
 */
function GalleryPortrait({ images, onOpen }: { images: string[]; onOpen: (i: number) => void }) {
  const track = React.useRef<HTMLDivElement>(null);
  const pauseUntil = React.useRef(0);
  React.useEffect(() => {
    if (images.length < 2 || prefersReducedMotion()) return;
    const t = window.setInterval(() => {
      const el = track.current;
      if (!el || isPreviewPaused() || Date.now() < pauseUntil.current) return;
      const card = el.firstElementChild as HTMLElement | null;
      const stepPx = card ? card.offsetWidth + 10 : 160;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + stepPx, behavior: "smooth" });
    }, 3500);
    return () => window.clearInterval(t);
  }, [images.length]);
  const hold = () => {
    pauseUntil.current = Date.now() + 6000;
  };
  return (
    <div ref={track} className="mi-gal-pt" onPointerDown={hold} onWheel={hold} onTouchStart={hold}>
      {images.map((src, i) => (
        <GalleryPhoto key={i} src={src} index={i} onOpen={onOpen} eager={i < 3} />
      ))}
    </div>
  );
}

/** La galerie de photos, dans l'affichage choisi par l'organisateur. */
export function V2Gallery({ images, display }: { images: string[]; display: GalleryDisplay }) {
  const [open, setOpen] = React.useState(-1);
  const body =
    display === "fade" ? (
      <GalleryFade images={images} onOpen={setOpen} />
    ) : display === "portrait" ? (
      <GalleryPortrait images={images} onOpen={setOpen} />
    ) : (
      <GalleryBento images={images} onOpen={setOpen} />
    );
  return (
    <div className="mi-gal" data-display={display} data-n={images.length}>
      {body}
      {open >= 0 ? <V2Lightbox images={images} index={open} onClose={() => setOpen(-1)} /> : null}
    </div>
  );
}

/** Les infos pratiques ou le contact, et de quoi appeler s'il y a un numéro. */
export function V2Infos({
  lines,
  contact,
}: {
  lines: string[];
  contact: { nom: string; tel: string } | null;
}) {
  return (
    <>
      {lines.filter(Boolean).map((t, i) => (
        <p className="k-p" key={i}>
          {t}
        </p>
      ))}
      {contact?.tel ? (
        <a href={`tel:${contact.tel.replace(/[^\d+]/g, "")}`} className="k-btn2">
          {contact.nom ? `Appeler ${contact.nom}` : "Appeler"}
        </a>
      ) : null}
    </>
  );
}

export type ProgItem = { heure: string; titre: string; lieu: string; carte?: string };
export type ProgGroup = { label: string; jour: string; items: ProgItem[] };

/**
 * Programme : un onglet par cérémonie (dot, mairie, église, réception…), et
 * sous l'onglet actif les étapes de cette cérémonie. Avec une seule
 * cérémonie, pas d'onglets. Les classes k-chips, k-card et k-tl sont celles
 * du kit présent dans tous les thèmes V2.
 */
export function V2ProgramTabs({ groups }: { groups: ProgGroup[] }) {
  const [cur, setCur] = React.useState(0);
  const list = groups.filter((g) => g.items.some((x) => x.titre || x.heure));
  const i = Math.min(cur, list.length - 1);
  const g = list[i];
  if (!g) return null;
  return (
    <>
      {list.length > 1 ? (
        <div className="k-chips" role="tablist" aria-label="Étapes du programme">
          {list.map((x, j) => (
            <button
              key={j}
              type="button"
              role="tab"
              aria-selected={j === i}
              className="k-chip"
              onClick={() => setCur(j)}
            >
              {x.label}
            </button>
          ))}
        </div>
      ) : null}
      <ol className="k-card k-tl" role={list.length > 1 ? "tabpanel" : undefined}>
        {g.jour ? <li className="k-day">{g.jour}</li> : null}
        {g.items.map((e, j) => (
          <li className="k-ev" key={j}>
            <time>{e.heure}</time>
            <span className="k-dot" aria-hidden="true"></span>
            <div>
              <b>{e.titre}</b>
              <span>{e.lieu}</span>
              {e.carte ? (
                <a href={e.carte} target="_blank" rel="noopener noreferrer" className="mi-ev-map">
                  Itinéraire
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export type StoryItem = { annee: string; titre: string; texte: string; photo: string };

/** Libellé d'onglet : l'année, sinon le titre, sinon « Étape n ». */
function storyLabel(s: StoryItem, i: number) {
  return s.annee || s.titre || `Étape ${i + 1}`;
}

/**
 * « Notre histoire », affichage « Années » : des onglets d'années et une carte
 * par étape. C'est le bloc des thèmes mariage V2, avec leurs propres styles
 * (k-chips, k-card, k-story), présents dans tous les thèmes.
 */
export function V2StoryTabs({ steps }: { steps: StoryItem[] }) {
  const [cur, setCur] = React.useState(0);
  const i = Math.min(cur, steps.length - 1);
  const s = steps[i];
  if (!s) return null;
  return (
    <>
      {steps.length > 1 ? (
        <div className="k-chips" role="tablist" aria-label="Étapes de notre histoire">
          {steps.map((x, j) => (
            <button
              key={j}
              type="button"
              role="tab"
              aria-selected={j === i}
              className="k-chip"
              onClick={() => setCur(j)}
            >
              {storyLabel(x, j)}
            </button>
          ))}
        </div>
      ) : null}
      <article className="k-card k-story" role="tabpanel">
        {s.photo ? (
          <div
            className="k-img k-img-s"
            role="img"
            aria-label={s.titre || "Photo de cette étape"}
            style={{
              backgroundImage: `url("${s.photo}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        ) : null}
        <div className="k-pad">
          {steps.length === 1 && s.annee ? <span className="mi-sty-an">{s.annee}</span> : null}
          {s.titre ? <h3 className="k-h3">{s.titre}</h3> : null}
          {s.texte ? <p className="k-p">{s.texte}</p> : null}
        </div>
      </article>
    </>
  );
}

const STORY_STEP_MS = 6500;

/**
 * « Notre histoire », affichage « Stories » : un cadre en portrait où les
 * étapes défilent, avec une barre de progression par étape. On touche à
 * droite pour avancer, à gauche pour revenir ; un appui long met en pause.
 */
export function V2StoryStories({ steps }: { steps: StoryItem[] }) {
  const n = steps.length;
  const [cur, setCur] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [still] = React.useState(prefersReducedMotion);
  const box = React.useRef<HTMLDivElement>(null);
  const pressAt = React.useRef(0);

  React.useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.45,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (n === 0) return null;
  const i = Math.min(cur, n - 1);
  const auto = n > 1 && !still && !stopped;
  const running = auto && visible && !held;
  const go = (d: number) => setCur((c) => (c + d + n) % n);
  const press = () => {
    pressAt.current = Date.now();
    setHeld(true);
  };
  const release = () => setHeld(false);
  const tap = (d: number) => {
    // Un appui long sert à mettre en pause : il ne change pas d'étape.
    if (Date.now() - pressAt.current > 350) return;
    go(d);
  };

  return (
    <div
      ref={box}
      className="mi-sts"
      role="group"
      aria-roledescription="diaporama"
      aria-label="Notre histoire"
    >
      {steps.map((s, j) => (
        <div key={j} className={`mi-sts-sl${j === i ? " is-on" : ""}`} aria-hidden={j !== i}>
          {s.photo ? (
            <div
              key={j === i ? `on-${i}` : "off"}
              className="mi-sts-ph"
              style={{ backgroundImage: `url("${s.photo}")` }}
            />
          ) : (
            <div className="mi-sts-ph mi-sts-np" />
          )}
          <div className="mi-sts-cap">
            {s.annee ? <span className="mi-sts-an">{s.annee}</span> : null}
            {s.titre ? <h3 className="mi-sts-h">{s.titre}</h3> : null}
            {s.texte ? <p className="mi-sts-p">{s.texte}</p> : null}
          </div>
        </div>
      ))}

      {n > 1 ? (
        <>
          <div className="mi-sts-bar" aria-hidden="true">
            {steps.map((_, j) => (
              <span key={j}>
                <i
                  key={j === i ? `run-${i}` : "idle"}
                  className={j < i ? "is-done" : j === i ? (auto ? "is-run" : "is-done") : ""}
                  style={
                    j === i && auto
                      ? { animationPlayState: running ? "running" : "paused" }
                      : undefined
                  }
                  onAnimationEnd={j === i ? () => go(1) : undefined}
                />
              </span>
            ))}
          </div>
          <button
            type="button"
            className="mi-sts-tap mi-sts-prev"
            aria-label="Étape précédente"
            onPointerDown={press}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onClick={() => tap(-1)}
          />
          <button
            type="button"
            className="mi-sts-tap mi-sts-next"
            aria-label="Étape suivante"
            onPointerDown={press}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onClick={() => tap(1)}
          />
          {!still ? (
            <button
              type="button"
              className="mi-sts-pp"
              aria-label={stopped ? "Reprendre le défilement" : "Mettre en pause"}
              onClick={() => setStopped((v) => !v)}
            >
              {stopped ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M7 4.5v15l13-7.5z" />
                </svg>
              ) : (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="6" y="4.5" width="4" height="15" rx="1" />
                  <rect x="14" y="4.5" width="4" height="15" rx="1" />
                </svg>
              )}
            </button>
          ) : null}
          <span className="mi-sts-ct" aria-live="polite">
            Étape {i + 1} sur {n}
          </span>
        </>
      ) : null}
    </div>
  );
}

/**
 * Dress code, affichage « Inspirations » : les photos en planche, sur deux
 * colonnes décalées. Une photo s'ouvre en grand au toucher.
 */
export function V2DressBoard({ images }: { images: string[] }) {
  const [open, setOpen] = React.useState(-1);
  if (images.length === 0) return null;
  const cols =
    images.length === 1
      ? [images.map((src, i) => ({ src, i }))]
      : ([[], []] as { src: string; i: number }[][]);
  if (images.length > 1) images.forEach((src, i) => cols[i % 2].push({ src, i }));
  return (
    <div className="mi-drb">
      <span className="mi-drb-eb">Inspirations</span>
      <div className={`mi-drb-grid${images.length === 1 ? " is-one" : ""}`}>
        {cols.map((col, c) => (
          <div key={c} className="mi-drb-col">
            {col.map(({ src, i }) => (
              <GalleryPhoto key={i} src={src} index={i} onOpen={setOpen} className="mi-drb-ph" />
            ))}
          </div>
        ))}
      </div>
      {open >= 0 ? <V2Lightbox images={images} index={open} onClose={() => setOpen(-1)} /> : null}
    </div>
  );
}

/** Dress code : texte et pastilles de couleurs, pour les thèmes sans bloc dédié. */
export function V2Dress({
  texte,
  couleurs,
  board,
}: {
  texte: string;
  couleurs: string[];
  board: string[];
}) {
  return (
    <div className="mi-drs">
      {texte ? <p className="k-p">{texte}</p> : null}
      {couleurs.length > 0 ? (
        <div className="mi-drs-sws" aria-label="Couleurs conseillées">
          {couleurs.map((c, i) => (
            <span key={i} className="mi-drs-sw" style={{ background: c }} />
          ))}
        </div>
      ) : null}
      <V2DressBoard images={board} />
    </div>
  );
}

const same = (a: string, b: string) =>
  a.trim().toLocaleLowerCase("fr") === b.trim().toLocaleLowerCase("fr");

/**
 * « Thème du mariage » : le nom du thème, un texte (verset, phrase) et sa
 * référence. Deux affichages : une citation sur carte, ou un bandeau aux
 * couleurs de l'accent, sur toute la largeur.
 */
export function V2ThemeBlock({
  eyebrow,
  titre,
  texte,
  reference,
  display,
}: {
  eyebrow: string;
  titre: string;
  texte: string;
  reference: string;
  display: "card" | "band";
}) {
  // Un titre laissé à « Thème du mariage » ferait doublon avec le surtitre.
  const t = titre && !same(titre, eyebrow) ? titre : "";
  if (display === "band") {
    return (
      <div className="mi-tb-band">
        <span className="mi-tb-eb">{eyebrow}</span>
        <span className="mi-tb-rule" aria-hidden="true" />
        {t ? <p className="mi-tb-title">{t}</p> : null}
        {texte ? <p className="mi-tb-txt">{texte}</p> : null}
        {reference ? <p className="mi-tb-ref">{reference}</p> : null}
      </div>
    );
  }
  return (
    <>
      <span className="k-eb">{eyebrow}</span>
      <div className="k-card k-pad k-verse mi-tb-card">
        <span className="mi-tb-q" aria-hidden="true">
          “
        </span>
        {t ? <p className="k-vq">{t}</p> : null}
        {texte ? <p className="k-p">{texte}</p> : null}
        {reference ? <p className="mi-tb-ref">{reference}</p> : null}
      </div>
    </>
  );
}

export type RegistryStore = { name: string; url: string };

/** Les boutiques affichables : un nom saisi, et un lien complet s'il y en a un. */
export function registryStores(
  stores: ReadonlyArray<{ name?: string | null; url?: string | null }> | null | undefined,
): RegistryStore[] {
  return (stores ?? [])
    .map((s) => ({ name: (s?.name ?? "").trim(), url: (s?.url ?? "").trim() }))
    .filter((s) => s.name)
    .map((s) => {
      // Hommage : une personne à joindre à la place d'une boutique.
      if (/^tel:/i.test(s.url)) {
        const phone = s.url.slice(4).replace(/[^\d+]/g, "");
        return { name: phone ? `Appeler ${s.name}` : s.name, url: phone ? `tel:${phone}` : "" };
      }
      return {
        name: s.name,
        url: s.url ? (/^https?:\/\//i.test(s.url) ? s.url : `https://${s.url}`) : "",
      };
    });
}

/** Cadeaux : le mot de l'organisateur, puis une ligne par boutique. */
export function V2Registry({ note, stores }: { note: string; stores: RegistryStore[] }) {
  return (
    <>
      {note ? <p className="k-p mi-reg-note">{note}</p> : null}
      {stores.length ? (
        <ul className="mi-reg">
          {stores.map((s, i) => (
            <li key={i}>
              {s.url ? (
                <a
                  href={s.url}
                  className="k-btn2"
                  {...(s.url.startsWith("tel:")
                    ? {}
                    : { target: "_blank", rel: "noopener noreferrer" })}
                >
                  {s.name}
                </a>
              ) : (
                <span className="mi-reg-nom">{s.name}</span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

/** Styles des sections communes (posés une fois par gabarit). */
export const BLOCKS_CSS = `
/* ---- Galerie générique : fondu, mosaïque ou défilement portrait ---- */
.mi-v2 .mi-gal{margin-top:18px;width:100%;--gr:var(--R,16px)}
.mi-v2 .mi-gph{display:block;width:100%;height:100%;padding:0;border:0;background:var(--alt,#EDE9E2);cursor:zoom-in;overflow:hidden;border-radius:var(--gr);-webkit-tap-highlight-color:transparent}
.mi-v2 .mi-gph img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.2,.7,.2,1)}
.mi-v2 .mi-gph:active img{transform:scale(1.03)}
.mi-v2 .mi-gph:focus-visible{outline:2px solid var(--acc,#16110F);outline-offset:2px}
/* fondu */
.mi-v2 .mi-fd-stage{position:relative;aspect-ratio:4/5;border-radius:var(--gr);overflow:hidden;background:var(--alt,#EDE9E2)}
.mi-v2 .mi-fd-img{position:absolute;inset:0;opacity:0;transition:opacity 1.2s ease;pointer-events:none}
.mi-v2 .mi-fd-img.on{opacity:1;pointer-events:auto}
.mi-v2 .mi-fd-img img{transform:scale(1.06);transition:transform 6s ease-out}
.mi-v2 .mi-fd-img.on img{transform:scale(1)}
.mi-v2 .mi-fd-dots{display:flex;justify-content:center;flex-wrap:wrap;margin-top:6px}
.mi-v2 .mi-fd-dots button{width:28px;height:44px;border:0;padding:0;background:none;cursor:pointer;display:grid;place-items:center}
.mi-v2 .mi-fd-dots span{display:block;width:7px;height:7px;border-radius:999px;background:var(--ink,#16110F);opacity:.25;transition:width .3s ease,opacity .3s ease}
.mi-v2 .mi-fd-dots button.on span{width:20px;opacity:.9}
/* mosaïque */
.mi-v2 .mi-gal-bento{display:flex;flex-direction:column;gap:10px}
.mi-v2 .mi-bt{display:grid;gap:10px}
.mi-v2 .mi-bt-3{grid-template-columns:1.25fr 1fr;grid-template-rows:repeat(2,140px)}
.mi-v2 .mi-bt-3>.mi-gph:first-child{grid-row:span 2}
.mi-v2 .mi-bt-3.mi-bt-rev{grid-template-columns:1fr 1.25fr}
.mi-v2 .mi-bt-3.mi-bt-rev>.mi-gph:first-child{grid-column:2;grid-row:1/span 2}
.mi-v2 .mi-bt-3.mi-bt-rev>.mi-gph:nth-child(2){grid-column:1;grid-row:1}
.mi-v2 .mi-bt-3.mi-bt-rev>.mi-gph:nth-child(3){grid-column:1;grid-row:2}
.mi-v2 .mi-bt-2{grid-template-columns:1fr 1fr}
.mi-v2 .mi-bt-2>.mi-gph{aspect-ratio:4/5}
.mi-v2 .mi-bt-1>.mi-gph{aspect-ratio:16/10}
/* défilement portrait */
.mi-v2 .mi-gal-pt{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -24px;padding:0 24px;scroll-padding:0 24px;overscroll-behavior-x:contain}
.mi-v2 .mi-gal-pt::-webkit-scrollbar{display:none}
.mi-v2 .mi-gal-pt>.mi-gph{flex:none;width:58%;aspect-ratio:2/3;height:auto;scroll-snap-align:start}
.mi-v2 .mi-gal[data-n="1"] .mi-gal-pt>.mi-gph{width:100%}
@media (prefers-reduced-motion:reduce){
  .mi-v2 .mi-fd-img,.mi-v2 .mi-fd-img img{transition:none}
}

/* ---- Visionneuse (portail hors du gabarit zoomé) ---- */
.mi-v2-lbx{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(10,8,7,.92);padding:16px}
.mi-v2-lbx img{max-width:100%;max-height:86vh;border-radius:10px;object-fit:contain}
.mi-v2-lbx button{border:0;cursor:pointer;background:rgba(255,255,255,.14);color:#fff;border-radius:999px;display:grid;place-items:center}
.mi-v2-lbx .mi-v2-lbx-x{position:absolute;top:14px;right:14px;width:44px;height:44px;font-size:17px}
.mi-v2-lbx .mi-v2-lbx-nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;font-size:26px;line-height:1}
.mi-v2-lbx .mi-v2-lbx-prev{left:10px}
.mi-v2-lbx .mi-v2-lbx-next{right:10px}
.mi-v2-lbx .mi-v2-lbx-ct{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);color:#fff;font-size:13px;opacity:.8}

/* ---- Notre histoire : années (onglets) et stories ---- */
.mi-v2 .k-chip[aria-selected=true]{background:var(--acc);color:var(--on,#fff);border-color:var(--acc)}
/* Bouton « Ajouter à mon agenda » sans lien (pas de date saisie) : on le retire. */
.mi-v2 a.k-btn2[href="#"]{display:none}
.mi-v2 .k-chip{transition:background .2s,color .2s,border-color .2s}
.mi-v2 .mi-sty-an{display:block;font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.65;margin-bottom:4px}
.mi-v2 .mi-sts{position:relative;width:100%;aspect-ratio:4/5;margin-top:28px;border-radius:var(--R,16px);overflow:hidden;background:#111;color:#fff;text-align:left;isolation:isolate;user-select:none;-webkit-user-select:none;box-shadow:0 18px 40px -22px rgba(0,0,0,.55)}
.mi-v2 .mi-sts-sl{position:absolute;inset:0;opacity:0;transition:opacity .7s ease;pointer-events:none}
.mi-v2 .mi-sts-sl.is-on{opacity:1}
.mi-v2 .mi-sts-ph{position:absolute;inset:0;background-size:cover;background-position:center;transform:scale(1.02)}
.mi-v2 .mi-sts-sl.is-on .mi-sts-ph{animation:mi-sts-kb 9s ease-out both}
.mi-v2 .mi-sts-np{background:radial-gradient(120% 80% at 20% 10%,color-mix(in srgb,var(--acc) 70%,#fff 0%) 0%,var(--acc) 45%,color-mix(in srgb,var(--acc) 55%,#000) 100%)}
.mi-v2 .mi-sts-cap{position:absolute;left:0;right:0;bottom:0;padding:90px 22px 54px;background:linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,.42) 55%,transparent)}
.mi-v2 .mi-sts-np + .mi-sts-cap{background:none;top:0;display:flex;flex-direction:column;justify-content:flex-end}
.mi-v2 .mi-sts-an{display:block;font-family:var(--disp,inherit);font-size:52px;line-height:.95;letter-spacing:-.01em;margin-bottom:8px}
.mi-v2 .mi-sts-h{font-family:var(--disp,inherit);font-size:23px;line-height:1.15;margin:0 0 8px;font-weight:500;color:#fff}
.mi-v2 .mi-sts-p{font-family:var(--body,inherit);font-size:14.5px;line-height:1.5;margin:0;opacity:.92;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.mi-v2 .mi-sts-sl.is-on .mi-sts-cap > *{animation:mi-sts-up .7s cubic-bezier(.2,.7,.2,1) both}
.mi-v2 .mi-sts-sl.is-on .mi-sts-cap > *:nth-child(2){animation-delay:.08s}
.mi-v2 .mi-sts-sl.is-on .mi-sts-cap > *:nth-child(3){animation-delay:.16s}
.mi-v2 .mi-sts::before{content:"";position:absolute;inset:0 0 auto;height:90px;background:linear-gradient(to bottom,rgba(0,0,0,.38),transparent);z-index:1;pointer-events:none}
.mi-v2 .mi-sts-bar{position:absolute;top:12px;left:12px;right:12px;display:flex;gap:4px;z-index:3}
.mi-v2 .mi-sts-bar span{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.35);overflow:hidden}
.mi-v2 .mi-sts-bar i{display:block;height:100%;width:0;background:#fff;border-radius:3px}
.mi-v2 .mi-sts-bar i.is-done{width:100%}
.mi-v2 .mi-sts-bar i.is-run{animation:mi-sts-fill 6.5s linear forwards}
.mi-v2 .mi-sts-tap{position:absolute;top:0;bottom:0;z-index:2;background:transparent;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mi-v2 .mi-sts-prev{left:0;width:34%}
.mi-v2 .mi-sts-next{right:0;width:66%}
.mi-v2 .mi-sts-tap:focus-visible{outline:2px solid #fff;outline-offset:-4px}
.mi-v2 .mi-sts-pp{position:absolute;top:22px;right:10px;z-index:4;width:44px;height:44px;border:0;border-radius:999px;background:transparent;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:.9}
.mi-v2 .mi-sts-pp:focus-visible{outline:2px solid #fff;outline-offset:-6px}
.mi-v2 .mi-sts-ct{position:absolute;left:22px;bottom:20px;z-index:3;font-family:var(--body,inherit);font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;opacity:.75;pointer-events:none}
@keyframes mi-sts-fill{from{width:0}to{width:100%}}
@keyframes mi-sts-kb{from{transform:scale(1.02)}to{transform:scale(1.1)}}
@keyframes mi-sts-up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.mi-v2 .mi-sts-sl,.mi-v2 .mi-sts-sl.is-on .mi-sts-ph,.mi-v2 .mi-sts-sl.is-on .mi-sts-cap > *{animation:none;transition:none}}

/* Pastilles des blocs dress code dédiés : à la ligne au-delà de 5 couleurs. */
.mi-v2 .k-sws{flex-wrap:wrap;justify-content:center}
/* ---- Dress code : planche d'inspirations ---- */
.mi-v2 .mi-drb{width:100%;margin-top:30px}
.mi-v2 .mi-drb-eb{display:block;font-family:var(--body,inherit);font-size:11px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--mu,currentColor);opacity:.85;margin-bottom:12px}
.mi-v2 .mi-drb-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}
.mi-v2 .mi-drb-grid.is-one{grid-template-columns:1fr;max-width:78%;margin:0 auto}
.mi-v2 .mi-drb-col{display:flex;flex-direction:column;gap:10px}
.mi-v2 .mi-drb-col:nth-child(2){padding-top:34px}
.mi-v2 .mi-drb-ph{display:block;width:100%;padding:0;border:0;background:var(--alt,#eee);border-radius:calc(var(--R,16px) * .75);overflow:hidden;cursor:zoom-in;aspect-ratio:3/4}
.mi-v2 .mi-drb-col .mi-drb-ph:nth-child(even){aspect-ratio:4/5}
.mi-v2 .mi-drb-ph img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s ease}
.mi-v2 .mi-drb-ph:hover img{transform:scale(1.04)}

/* ---- Thème du mariage : citation ou bandeau ---- */
.mi-v2 .mi-tb-card{position:relative;margin-top:30px;overflow:visible}
.mi-v2 .mi-tb-q{display:block;font-family:var(--disp,serif);font-size:64px;line-height:.6;height:30px;color:var(--acc);opacity:.85}
.mi-v2 .mi-tb-card .k-p{margin-top:14px}
.mi-v2 .mi-tb-ref{margin:16px 0 0;font-family:var(--body,inherit);font-size:12px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--acc)}
.mi-v2 .mi-tb-band{width:calc(100% + 48px);margin:0 -24px;padding:58px 32px 60px;background:var(--acc);color:var(--on,#fff);text-align:center;display:flex;flex-direction:column;align-items:center}
.mi-v2 .mi-tb-eb{font-family:var(--body,inherit);font-size:11.5px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;opacity:.85}
.mi-v2 .mi-tb-rule{display:block;width:38px;height:1px;background:currentColor;opacity:.5;margin:18px 0 20px}
.mi-v2 .mi-tb-title{margin:0;font-family:var(--disp,serif);font-weight:var(--dw,400);font-size:36px;line-height:1.12;letter-spacing:-.005em}
.mi-v2 .mi-tb-txt{margin:16px 0 0;font-family:var(--body,inherit);font-size:15.5px;line-height:1.6;opacity:.92;max-width:30ch}
.mi-v2 .mi-tb-band .mi-tb-ref{color:inherit;opacity:.8}

/* ---- Dress code générique ---- */
.mi-v2 .mi-drs{margin-top:14px}
.mi-v2 .mi-drs-sws{display:flex;justify-content:center;flex-wrap:wrap;gap:12px;margin-top:16px}
.mi-v2 .mi-drs-sw{width:34px;height:34px;border-radius:999px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}

/* ---- Cadeaux : une ligne par boutique ---- */
.mi-v2 .mi-reg-note{white-space:pre-line}
.mi-v2 .mi-reg{list-style:none;margin:22px 0 0;padding:0;width:100%;display:flex;flex-direction:column;align-items:center;gap:10px}
.mi-v2 .mi-reg li{width:100%}
.mi-v2 .mi-reg .k-btn2{height:auto;min-height:52px;margin-top:0;padding:10px 20px;box-sizing:border-box;white-space:normal;overflow-wrap:anywhere;line-height:1.3;text-align:center}
.mi-v2 .mi-reg-nom{display:block;text-align:center;font-family:var(--body,inherit);font-size:15px;font-weight:600}
.mi-v2 .mi-reg-nom,.mi-v2 .mi-ev-map{color:inherit}
.mi-v2 .mi-ev-map{display:inline-flex;align-items:center;min-height:44px;font-family:var(--body,inherit);font-size:13px;font-weight:600;text-decoration:underline;text-underline-offset:3px}
`;

/**
 * Le même kit pour les thèmes classiques, dont les couleurs viennent du texte
 * et de l'accent du thème : tout se déduit de `currentColor` et de --acc.
 */
export const CLASSIC_KIT_CSS = `
.mi-cl{--ink:currentColor;--mu:currentColor;--R:18px;--dw:400;--disp:var(--wedding-font-heading,var(--font-serif,serif));--body:var(--wedding-font-body,var(--font-sans,sans-serif));--line:color-mix(in srgb,currentColor 14%,transparent);--alt:color-mix(in srgb,currentColor 8%,transparent)}
.mi-cl .k-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:4px}
.mi-cl .k-chip{min-height:44px;padding:0 18px;border-radius:999px;border:1.5px solid var(--line);background:transparent;color:inherit;font-family:var(--body);font-weight:600;font-size:14.5px;cursor:pointer}
.mi-cl .k-card{width:100%;margin-top:22px;background:color-mix(in srgb,currentColor 5%,transparent);border:1px solid var(--line);border-radius:var(--R);text-align:left;overflow:hidden}
.mi-cl .k-img-s{height:220px}
.mi-cl .k-pad{padding:22px 20px}
.mi-cl .k-h3,.mi-cl .mi-tb-title,.mi-cl .mi-sts-h{font-style:italic}
.mi-cl .k-h3{margin:0;font-family:var(--disp);font-weight:400;font-size:24px;line-height:1.2}
.mi-cl .k-p{margin:10px 0 0;font-family:var(--body);font-size:15px;line-height:1.6;white-space:pre-line;opacity:.88}
.mi-cl .k-btn,.mi-cl .k-btn2{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:52px;padding:10px 20px;border-radius:999px;border:1.5px solid transparent;font-family:var(--body);font-weight:600;font-size:15.5px;line-height:1.3;cursor:pointer}
.mi-cl .k-btn{background:var(--acc);color:var(--on)}
.mi-cl .k-btn2{border-color:color-mix(in srgb,currentColor 30%,transparent);background:transparent;color:inherit}
.mi-cl .mi-gal,.mi-cl .mi-sts,.mi-cl .mi-drb{margin-top:0}
.mi-cl .mi-gal-pt{margin:0 -20px;padding:0 20px;scroll-padding:0 20px}
.mi-cl .mi-tb-band{width:100%;margin:0;border-radius:var(--R);padding:46px 26px 48px}
`;
