import * as React from "react";
import { Link } from "@tanstack/react-router";
import { HeroConfetti, useHeroPointer } from "./HeroConfetti";
import { HeroThemePhone } from "./HeroThemePhone";
import { HeroTypes } from "./HeroTypes";
import { SiteIcon, WhatsAppIcon, type SiteIconName } from "./SiteIcon";

/**
 * Hero de l'accueil (maquette W01b) : le mot de la pastille, la photo, le thème
 * dans le téléphone et les cartes changent ensemble, un type d'événement après
 * l'autre. Une seule horloge : l'animation CSS du segment en cours. La mettre en
 * pause met tout en pause, et rien n'avance si l'image suivante n'est pas prête.
 */
type Badge =
  | { initials: string; color: string }
  | { icon: SiteIconName; bg: string; color: string }
  | { whatsapp: true };
type Note = { badge: Badge; title: string; text: string; check?: boolean };

type Scene = {
  word: string;
  /** Teinte du fond de la section pendant la scène. */
  tint: string;
  theme: string;
  photo: string;
  /** Cadrage de la photo. */
  at: string;
  /** Écran du téléphone ; absent pour le premier, rendu en direct. */
  shot?: string;
  top: Note;
  count: { label: string; n: number; total: number };
  bottom: Note;
};

const ROSE = { bg: "#FCE6EC", color: "#C2183F" };
const OR = { bg: "#F6EEDD", color: "#8A5716" };
const BLEU = { bg: "#E9EDFB", color: "#2F55D4" };
const SOBRE = { bg: "#F1ECE8", color: "#4A423E" };

const SCENES: Scene[] = [
  {
    word: "un mariage",
    tint: "#DFE8D3",
    theme: "Wax Soleils",
    photo: "photo-mariage",
    at: "50% 35%",
    top: {
      badge: { initials: "AK", color: "#16110F" },
      title: "Awa a confirmé",
      text: "2 personnes · il y a 2 min",
      check: true,
    },
    count: { label: "Présents confirmés", n: 181, total: 250 },
    bottom: {
      badge: { whatsapp: true },
      title: "Envoyée sur WhatsApp",
      text: "6 groupes · 248 invités",
    },
  },
  {
    word: "un anniversaire",
    tint: "#F9D3DC",
    theme: "L'Affiche",
    photo: "photo-anniversaire",
    at: "50% 40%",
    shot: "anniv-affiche",
    top: {
      badge: { initials: "YK", color: "#C2183F" },
      title: "Yann sera là",
      text: "avec 1 personne · à l'instant",
      check: true,
    },
    count: { label: "Seront là", n: 64, total: 80 },
    bottom: {
      badge: { icon: "calendar", ...ROSE },
      title: "Compte à rebours",
      text: "plus que 12 jours avant la fête",
    },
  },
  {
    word: "un baptême",
    tint: "#D6E3F4",
    theme: "Plein Ciel",
    photo: "photo-bapteme",
    at: "55% 40%",
    shot: "bapteme-plein-ciel",
    top: {
      badge: { initials: "SB", color: "#2A3B6B" },
      title: "Serge, le parrain",
      text: "a confirmé · 3 personnes",
      check: true,
    },
    count: { label: "Présents confirmés", n: 92, total: 110 },
    bottom: {
      badge: { icon: "gift", ...ROSE },
      title: "Liste de cadeaux",
      text: "9 cadeaux déjà réservés",
    },
  },
  {
    word: "un séminaire",
    tint: "#D7E0F4",
    theme: "Bleu Minuit",
    photo: "photo-seminaire",
    at: "50% 40%",
    shot: "entreprise-minuit",
    top: {
      badge: { initials: "MD", color: "#2F55D4" },
      title: "Mme Diallo a confirmé",
      text: "Direction financière · 9 h 12",
      check: true,
    },
    count: { label: "Présences confirmées", n: 142, total: 160 },
    bottom: {
      badge: { icon: "qr", ...BLEU },
      title: "Accueil par QR code",
      text: "les arrivées suivies en direct",
    },
  },
  {
    word: "un gala",
    tint: "#E9D3E5",
    theme: "Heure Bleue",
    photo: "photo-gala",
    at: "50% 35%",
    shot: "gala-heure-bleue",
    top: {
      badge: { icon: "table", ...OR },
      title: "Table 4 · Mécènes",
      text: "10 places · complète",
      check: true,
    },
    count: { label: "Invités confirmés", n: 318, total: 350 },
    bottom: {
      badge: { icon: "shirt", ...OR },
      title: "Dress code : black tie",
      text: "affiché sur l'invitation",
    },
  },
  {
    word: "une inauguration",
    tint: "#F9DDB9",
    theme: "Maison",
    photo: "photo-inauguration",
    at: "50% 35%",
    shot: "entreprise-maison",
    top: {
      badge: { icon: "scissors", ...ROSE },
      title: "Coupure du ruban à 18 h",
      text: "puis cocktail sur la terrasse",
    },
    count: { label: "Invités confirmés", n: 96, total: 120 },
    bottom: {
      badge: { icon: "pin", ...ROSE },
      title: "Plan d'accès partagé",
      text: "Google Maps en un geste",
    },
  },
  {
    word: "un hommage",
    tint: "#E6E1DB",
    theme: "Brume",
    photo: "photo-hommage",
    at: "72% 50%",
    shot: "hommage-brume",
    top: {
      badge: { icon: "book", ...SOBRE },
      title: "86 messages de soutien",
      text: "dans le registre de condoléances",
    },
    count: { label: "Présences annoncées", n: 212, total: 260 },
    bottom: {
      badge: { icon: "calendar", ...SOBRE },
      title: "Programme partagé",
      text: "3 moments, 3 lieux",
    },
  },
];
const WORDS = SCENES.map((s) => s.word);
const N = SCENES.length;

function BadgeView({ badge }: { badge: Badge }) {
  if ("whatsapp" in badge) return <WhatsAppIcon />;
  if ("initials" in badge)
    return (
      <span className="av" style={{ background: badge.color }}>
        {badge.initials}
      </span>
    );
  return (
    <span className="s3hh-ic" style={{ background: badge.bg, color: badge.color }}>
      <SiteIcon name={badge.icon} />
    </span>
  );
}

function NoteCard({ note, className }: { note: Note; className: string }) {
  return (
    <div className={`float ${className}`}>
      <BadgeView badge={note.badge} />
      <div>
        <b>{note.title}</b>
        <div className="mut" style={{ fontSize: "12px" }}>
          {note.text}
        </div>
      </div>
      {note.check && (
        <span className="ck">
          <SiteIcon name="check" size={13} stroke={3} />
        </span>
      )}
    </div>
  );
}

export function HomeHero() {
  const [{ i, prev }, setAt] = React.useState({ i: 0, prev: -1 });
  /** Pause demandée au bouton : elle tient jusqu'au prochain clic. */
  const [stopped, setStopped] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const [onScreen, setOnScreen] = React.useState(true);
  /** Les autres scènes attendent que la page soit chargée. */
  const [warm, setWarm] = React.useState(false);
  const [seen, setSeen] = React.useState<Set<number>>(() => new Set([0]));
  const [loaded, setLoaded] = React.useState<Record<string, true>>({});
  const [ended, setEnded] = React.useState(false);
  const stage = React.useRef<HTMLDivElement>(null);
  const pointer = useHeroPointer();

  React.useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStopped(true);
      return;
    }
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => setWarm(true), 500);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(timer);
    };
  }, []);

  React.useEffect(() => {
    const el = stage.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = React.useCallback((n: number) => {
    setEnded(false);
    setSeen((s) => (s.has(n) ? s : new Set(s).add(n)));
    setAt((s) => (s.i === n ? s : { i: n, prev: s.i }));
  }, []);

  // On ne prépare qu'une scène d'avance : inutile de tout télécharger d'un coup.
  const next = (i + 1) % N;
  const running = warm && !stopped;
  React.useEffect(() => {
    if (running && onScreen) setSeen((s) => (s.has(next) ? s : new Set(s).add(next)));
  }, [running, onScreen, next]);

  const nextReady =
    next === 0 || (!!loaded[SCENES[next].photo] && !!loaded[SCENES[next].shot ?? ""]);
  React.useEffect(() => {
    if (ended && nextReady && running) go(next);
  }, [ended, nextReady, running, next, go]);

  const paused = !running || held || !onScreen;
  const markLoaded = (key: string) => setLoaded((l) => (l[key] ? l : { ...l, [key]: true }));
  const layer = (n: number, base: string) =>
    n === i ? `${base} on` : n === prev ? `${base} was` : base;

  return (
    <section
      className="s3hh"
      {...pointer}
      style={{ "--s3hh-play": paused ? "paused" : "running" } as React.CSSProperties}
    >
      <div className="s3hh-decor" aria-hidden="true">
        {SCENES.map((s, n) => (
          <span
            key={s.word}
            className={n === i ? "s3hh-tint on" : "s3hh-tint"}
            style={{ "--tint": s.tint } as React.CSSProperties}
          />
        ))}
        <span className="s3hh-grain" />
      </div>
      <div className="wrap">
        <div className="g s3hh-grid">
          <div className="mcenter">
            <HeroTypes words={WORDS} index={i} prev={prev} paused={paused} />
            <h1 className="h1" style={{ marginTop: "22px" }}>
              {"Invitez en un lien."}
              <br />
              <span style={{ color: "#E82050" }}>{"Sachez enfin qui vient."}</span>
            </h1>
            <p className="lead" style={{ margin: "22px 0 0", maxWidth: "520px" }}>
              {
                "Une page d'invitation élégante, envoyée sur WhatsApp. Vos invités répondent en un geste, avec leur nom et leur numéro, et vous suivez tout en direct."
              }
            </p>
            <div className="row stack" style={{ marginTop: "32px", gap: "12px" }}>
              <Link to="/creer" className="btn b-acc">
                {"Créer mon invitation gratuitement"}
              </Link>
              <Link to="/modeles" className="btn b-line">
                <SiteIcon name="play" size={16} />
                {"Voir les modèles"}
              </Link>
            </div>
            <div className="s3hh-proof s3d">
              <Proof />
            </div>
          </div>

          <div
            ref={stage}
            className="s3hh-stage"
            onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
            onPointerLeave={() => setHeld(false)}
          >
            <div className="s3hh-photo" aria-hidden="true">
              {SCENES.map(
                (s, n) =>
                  seen.has(n) && (
                    <img
                      key={s.photo}
                      className={layer(n, "s3hh-bg")}
                      src={`/images/hero/${s.photo}.webp`}
                      alt=""
                      decoding="async"
                      fetchPriority={n === 0 ? "high" : "low"}
                      onLoad={() => markLoaded(s.photo)}
                      style={{ objectPosition: s.at }}
                    />
                  ),
              )}
              <span className="s3hh-shade" />
              <span className="s3hh-chip">
                {"Modèle "}
                <b key={i}>{SCENES[i].theme}</b>
              </span>
            </div>

            <div className="s3hh-phone" aria-hidden="true">
              <HeroThemePhone photo="/images/hero/photo-mariage.webp">
                {SCENES.map(
                  (s, n) =>
                    s.shot &&
                    seen.has(n) && (
                      <img
                        key={s.shot}
                        // Retour au premier thème : c'est l'écran d'avant qui s'efface.
                        className={n === prev && i === 0 ? "s3hh-shot" : layer(n, "s3hh-shot")}
                        src={`/images/hero/${s.shot}.webp`}
                        alt=""
                        decoding="async"
                        onLoad={() => markLoaded(s.shot!)}
                      />
                    ),
                )}
              </HeroThemePhone>
            </div>

            <div className="s3hh-notes" aria-hidden="true">
              {SCENES.map(
                (s, n) =>
                  seen.has(n) && (
                    <div key={s.word} className={n === i ? "s3hh-set on" : "s3hh-set"}>
                      <NoteCard note={s.top} className="s3hh-a" />
                      <div className="float s3hh-b">
                        <div>
                          <div className="mut" style={{ fontSize: "12px", fontWeight: 600 }}>
                            {s.count.label}
                          </div>
                          <div style={{ fontSize: "26px", fontWeight: 800, lineHeight: 1.1 }}>
                            {s.count.n}{" "}
                            <span className="mut" style={{ fontSize: "13px", fontWeight: 600 }}>
                              {`/ ${s.count.total}`}
                            </span>
                          </div>
                        </div>
                      </div>
                      <NoteCard note={s.bottom} className="s3hh-c" />
                    </div>
                  ),
              )}
            </div>

            <div className="s3hh-ctl" role="group" aria-label="Exemples par événement">
              {SCENES.map((s, n) => (
                <button
                  key={s.word}
                  type="button"
                  aria-label={`Exemple : ${s.word}`}
                  aria-current={n === i || undefined}
                  className={n === i ? "s3hh-seg on" : n < i ? "s3hh-seg done" : "s3hh-seg"}
                  onClick={() => go(n)}
                >
                  <span>
                    <i onAnimationEnd={() => setEnded(true)} />
                  </span>
                </button>
              ))}
              <button
                type="button"
                className="s3hh-pause"
                aria-label={stopped ? "Lancer le défilement" : "Mettre en pause le défilement"}
                onClick={() => {
                  setWarm(true);
                  setStopped((v) => !v);
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d={stopped ? "M7 4v16l13-8z" : "M6 4h4v16H6zM14 4h4v16h-4z"} />
                </svg>
              </button>
            </div>
          </div>

          <div className="s3hh-proof s3m">
            <Proof />
          </div>
        </div>
      </div>
      <HeroConfetti />
    </section>
  );
}

/** Trois assurances et la preuve sociale : sous les boutons, ou sous le visuel sur mobile. */
function Proof() {
  return (
    <>
      <div className="row s3hh-checks">
        {["Création gratuite", "Paiement unique", "Wave, Orange Money, carte"].map((t) => (
          <span key={t} className="row" style={{ gap: "6px" }}>
            <span className="ck">
              <SiteIcon name="check" size={12} stroke={3} />
            </span>
            {t}
          </span>
        ))}
      </div>
      <div className="row s3hh-people">
        <div className="row" style={{ gap: 0 }} aria-hidden="true">
          {(
            [
              ["A", "#16110F"],
              ["K", "#E82050"],
              ["F", "#8F6A45"],
              ["M", "#4A423E"],
            ] as const
          ).map(([l, c], n) => (
            <div
              key={l}
              className="av"
              style={{ background: c, border: "3px solid #F6F3EF", marginLeft: n ? "-10px" : 0 }}
            >
              {l}
            </div>
          ))}
        </div>
        <div style={{ fontSize: "14px", textAlign: "left" }}>
          <b>{"Plus de 210 organisateurs"}</b>
          <div className="mut" style={{ fontSize: "13px" }}>
            {"ont déjà invité avec MonInvit"}
          </div>
        </div>
      </div>
    </>
  );
}
