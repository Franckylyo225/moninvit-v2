import { useEffect, useRef, useState } from "react";

/**
 * Section « Le problème » : un groupe WhatsApp qui déborde, dans le téléphone
 * graphite coupé par le bas. Les messages arrivent un par un quand la scène
 * entre dans l'écran (tous d'un coup si les animations sont réduites).
 */
const MESSAGES: Array<{ from?: string; color?: string; text: string; time: string }> = [
  {
    from: "Tante Aminata",
    color: "#C2185B",
    text: "C'est où exactement la salle ??",
    time: "09:12",
  },
  { from: "Serge", color: "#1E7B4F", text: "On commence à quelle heure samedi ?", time: "09:14" },
  {
    from: "Cousine Bintou",
    color: "#7B3FA0",
    text: "Je peux venir avec mon mari et les enfants ?",
    time: "09:15",
  },
  { from: "Tante Aminata", color: "#C2185B", text: "Il y a un dress code ?", time: "09:22" },
  { from: "Marc", color: "#B26A00", text: "Attendez, vous avez changé de salle ?!", time: "09:40" },
  { text: "Je vous renvoie tout ce soir", time: "09:41" },
  { from: "Serge", color: "#1E7B4F", text: "Donc c'est 15 h ou 16 h ?", time: "09:43" },
];

function Ticks() {
  return (
    <svg
      width="16"
      height="10"
      viewBox="0 0 16 10"
      fill="none"
      stroke="#53BDEB"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 5.5l2.6 2.6L9 2.5M6.5 8.1L12 2.5M10.2 8.1" />
    </svg>
  );
}

export function WhatsAppPhone() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return setOn(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Comme une vraie conversation : chaque message arrive en bas et pousse les
  // précédents vers le haut. Tout d'un coup si les animations sont réduites.
  useEffect(() => {
    if (!on) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setCount(MESSAGES.length);
      return;
    }
    setCount(1);
    const t = window.setInterval(() => {
      setCount((n) => {
        if (n >= MESSAGES.length) {
          window.clearInterval(t);
          return n;
        }
        return n + 1;
      });
    }, 850);
    return () => window.clearInterval(t);
  }, [on]);
  const typing = on && count < MESSAGES.length;

  return (
    <div
      ref={ref}
      className={`s3wa${typing ? " typing" : ""}`}
      role="img"
      aria-label="Un groupe WhatsApp de 248 invités qui déborde de questions sur la salle, l'heure et le dress code"
    >
      <span className="s3sp s3wa-phone" aria-hidden="true">
        <span className="s3sp-btn s3sp-btn-a" />
        <span className="s3sp-btn s3sp-btn-b" />
        <span className="s3sp-btn s3sp-btn-c" />
        <span className="s3sp-screen s3wa-screen">
          <span className="s3sp-status s3wa-status">
            <b>9:43</b>
            <span className="s3sp-icons">
              <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
                <rect x="0" y="7" width="3" height="4" rx="1" />
                <rect x="4.5" y="5" width="3" height="6" rx="1" />
                <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
                <rect x="13.5" y="0" width="3" height="11" rx="1" />
              </svg>
              <svg width="24" height="11" viewBox="0 0 24 11" fill="none">
                <rect
                  x="0.5"
                  y="0.5"
                  width="20"
                  height="10"
                  rx="3"
                  stroke="currentColor"
                  opacity=".5"
                />
                <rect x="2" y="2" width="9" height="7" rx="1.6" fill="currentColor" />
                <rect
                  x="21.5"
                  y="3.5"
                  width="2"
                  height="4"
                  rx="1"
                  fill="currentColor"
                  opacity=".5"
                />
              </svg>
            </span>
          </span>
          <span className="s3sp-island" />
          <span className="s3wa-head">
            <svg
              width="10"
              height="16"
              viewBox="0 0 10 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M8 2L2 8l6 6" />
            </svg>
            <span className="s3wa-unread">327</span>
            <span className="s3wa-avatar">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="9" cy="14" r="5" />
                <circle cx="15" cy="14" r="5" />
              </svg>
            </span>
            <span className="s3wa-title">
              <b>Mariage Aya &amp; Konan</b>
              <span className="s3wa-sub">
                {typing ? `${MESSAGES[count]?.from ?? "Vous"} écrit…` : "248 participants"}
              </span>
            </span>
          </span>
          <span className="s3wa-chat">
            <span className="s3wa-day">Aujourd'hui</span>
            {MESSAGES.slice(0, count).map((m, i) => (
              <span key={i} className={`s3wa-msg ${m.from ? "in" : "out"}`}>
                {m.from && (
                  <b className="s3wa-from" style={{ color: m.color }}>
                    {m.from}
                  </b>
                )}
                <span className="s3wa-text">
                  {m.text}
                  <span className="s3wa-time">
                    {m.time}
                    {!m.from && <Ticks />}
                  </span>
                </span>
              </span>
            ))}
          </span>
          <span className="s3wa-input">
            <span>Message</span>
          </span>
        </span>
      </span>
    </div>
  );
}
